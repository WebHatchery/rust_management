//! Macroquad game template wired to macroquad-toolkit.

use macroquad::prelude::*;
use macroquad_toolkit::capture;
use macroquad_toolkit::menu::{self, PauseAction};
use macroquad_toolkit::settings::SettingsFeatures;

mod data;
mod game;
mod state;
mod ui;

use game::Game;

fn window_conf() -> Conf {
    capture::capture_window_conf(
        "GAME_TEMPLATE",
        "Game Template",
        ui::LOGICAL_WIDTH as i32,
        ui::LOGICAL_HEIGHT as i32,
    )
}

#[macroquad::main(window_conf)]
async fn main() {
    // The shared Escape menu: Resume, Settings (volume rows always, plus the
    // features below), the game's own actions, and Exit Game. Call
    // `menu::set_in_game` once the game has a title screen to offer Exit to
    // Menu, and `menu::set_pause_actions` for entries shown only in play.
    menu::install(
        "game_template",
        SettingsFeatures {
            fullscreen: true,
            show_fps: true,
            ..Default::default()
        },
    );
    if capture::capture_requested("GAME_TEMPLATE") {
        set_fullscreen(false);
    }
    menu::set_menu_actions(&[
        PauseAction {
            id: "save",
            label: "Save",
        },
        PauseAction {
            id: "load",
            label: "Load",
        },
    ]);
    let mut game = Game::new().await;

    // Deterministic scenes isolate verification from local saves and preferences.
    if let Some(configs) = capture::CaptureConfig::all_from_env("GAME_TEMPLATE") {
        for config in configs {
            game.begin_capture_scene(&config.scene);
            capture::run_capture_once(&config, |dt| frame(&mut game, dt)).await;
        }
        return;
    }

    loop {
        frame(&mut game, get_frame_time().min(0.1));
        next_frame().await;
    }
}

/// One frame of the game under the shared menu: the game updates and draws
/// only while the menu is closed, then menu events are handed back.
fn frame(game: &mut Game, dt: f32) {
    if menu::begin_frame() {
        game.update(dt);
        game.draw();
        menu::end_frame();
    }
    while let Some(event) = menu::take_event() {
        game.handle_menu(event);
    }
}
