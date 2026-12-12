// quad-net WASM bridge — the JS half of the `quad-net` crate's HTTP/WebSocket
// support on the web (miniquad target). It registers `http_make_request` /
// `http_try_recv` (and the `ws_*` WebSocket functions) as miniquad env imports,
// so a macroquad game built against `quad-net` can talk to a server from the
// browser. Inert for games that never call it — like the clipboard bridge, it
// only *adds* functions to the import object.
//
// Based on quad-net 0.1.2 (`js/quad-net.js`), with support for all successful
// HTTP statuses and an entropy helper for telemetry IDs. Depends on the
// globals from mq_js_bundle.js (`miniquad_add_plugin`) and sapp_jsutils.js
// (`consume_js_object` / `js_object`), so it must load AFTER both and BEFORE the
// wasm `load()` call (miniquad wires registered plugins into the import object
// at instantiation). Update this file if the crate version bumps.

function on_init() {
}

register_plugin = function (importObject) {
    importObject.env.ws_connect = ws_connect;
    importObject.env.ws_is_connected = ws_is_connected;
    importObject.env.ws_send = ws_send;
    importObject.env.ws_try_recv = ws_try_recv;

    importObject.env.http_make_request = http_make_request;
    importObject.env.http_try_recv = http_try_recv;
    importObject.env.analytics_random_id = analytics_random_id;
    importObject.env.analytics_host_flags = analytics_host_flags;
    importObject.env.analytics_foreground = analytics_foreground;
    importObject.env.audio_mute_when_hidden = audio_mute_when_hidden;
}

miniquad_add_plugin({ register_plugin, on_init, version: 1, name: "quad_net" });

var quad_socket;
var connected = 0;
var received_buffer = [];

function ws_is_connected() {
    return connected;
}

function ws_connect(addr) {
    quad_socket = new WebSocket(consume_js_object(addr));
    quad_socket.binaryType = 'arraybuffer';
    quad_socket.onopen = function() {
        connected = 1;
    };

    quad_socket.onmessage = function(msg) {
        if (typeof msg.data == "string") {
            received_buffer.push({
                "text": 1,
                "data": msg.data
            });
        } else {
            var buffer = new Uint8Array(msg.data);
            received_buffer.push({
                "text": 0,
                "data": buffer
            });
        }

    }
};

function ws_send(data) {
    var array = consume_js_object(data);
    // here should be a nice typecheck on array.is_string or whatever
    if (array.buffer != undefined) {
        quad_socket.send(array.buffer);
    } else {
        quad_socket.send(array);
    }
};

function ws_try_recv() {
    if (received_buffer.length != 0) {
        return js_object(received_buffer.shift())
    }
    return -1;
}


var uid = 0;
var ongoing_requests = {};

function analytics_random_id() {
    const bytes = globalThis.crypto?.getRandomValues(new Uint8Array(16));
    const id = bytes ? Array.from(bytes, byte => byte.toString(16).padStart(2, '0')).join('') : '';
    return js_object(id);
}

function analytics_host_flags() {
    // Bit 0 once asked the game to show an analytics choice screen; there is
    // no such screen now. Bit 1 disables collection, bit 2 tags itch hosting.
    const url = new URL(window.location.href);
    const disabled = url.searchParams.get("analytics") === "off";
    return (Number(disabled) << 1)
        | (Number(document.body.dataset.platform === "itch") << 2);
}

function analytics_foreground() {
    return document.visibilityState === "visible" && document.hasFocus();
}

// A hidden tab runs no game frames, so the page itself has to silence it.
// `audio_context` belongs to Macroquad's bundle and exists once audio starts.
var mute_hidden_audio = false;
var suspended_hidden_audio = false;

function audio_mute_when_hidden(enabled) {
    mute_hidden_audio = !!enabled;
}

document.addEventListener("visibilitychange", function () {
    if (typeof audio_context === "undefined" || audio_context == null) return;
    if (document.visibilityState === "hidden") {
        if (mute_hidden_audio && audio_context.state === "running") {
            suspended_hidden_audio = true;
            audio_context.suspend();
        }
    } else if (suspended_hidden_audio) {
        suspended_hidden_audio = false;
        audio_context.resume();
    }
});

function http_try_recv(cid) {
    if (ongoing_requests[cid] != undefined && ongoing_requests[cid] != null) {
        var data = ongoing_requests[cid];
        delete ongoing_requests[cid];
        return js_object(data);
    }
    return -1;
}

function http_make_request(scheme, url, body, headers) {
    var cid = uid;

    uid += 1;

    var scheme_string;
    if (scheme == 0) {
        scheme_string = 'POST';
    }
    if (scheme == 1) {
        scheme_string = 'PUT';
    }
    if (scheme == 2) {
        scheme_string = 'GET';
    }
    if (scheme == 3) {
        scheme_string = 'DELETE';
    }
    var url_string = consume_js_object(url);
    var body_string = consume_js_object(body);
    var headers_obj = consume_js_object(headers);
    var xhr = new XMLHttpRequest();
    xhr.open(scheme_string, url_string, true);
    xhr.responseType = 'arraybuffer';
    for (const header in headers_obj) {
        xhr.setRequestHeader(header, headers_obj[header]);
    }
    xhr.onload = function (e) {
        if (this.status >= 200 && this.status < 300) {
            var uInt8Array = new Uint8Array(this.response);

            ongoing_requests[cid] = uInt8Array;
        }
    }
    xhr.onerror = function (e) {
        // todo: let rust know and put Error to ongoing requests
        console.error("Failed to make a request");
        console.error(e);
    };

    xhr.send(body_string);

    return cid;
}
