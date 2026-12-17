<#
.SYNOPSIS
    Pushes every git repo in the RustGames workspace to origin/master.

.DESCRIPTION
    Walks the workspace root (games, macroquad-toolkit and rust_management, since
    each is its own repo). Repos without an origin get a private GitHub repo
    (<Owner>/<folder>) created first; if that name is taken by an unrelated repo,
    a _rust suffix is used instead, matching existing names such as
    dragons_den_rust. Only pushes existing commits: uncommitted changes are
    reported, never committed.

.PARAMETER Owner
    GitHub owner for newly created repos (default WebHatchery).

.PARAMETER DryRun
    Report what would be created and pushed without doing it.

.EXAMPLE
    .\push_all.ps1 -DryRun
#>
[CmdletBinding()]
param(
    [string]$Owner = 'WebHatchery',
    [switch]$DryRun
)

$ErrorActionPreference = 'Continue'
$WorkspaceRoot = Split-Path -Parent $PSScriptRoot
$results = @()

foreach ($dir in Get-ChildItem -Path $WorkspaceRoot -Directory | Sort-Object Name) {
    $name = $dir.Name
    $path = $dir.FullName
    if (-not (Test-Path (Join-Path $path '.git'))) {
        # Only report folders that look like projects; skip target/, Release/ etc.
        if (Test-Path (Join-Path $path 'Cargo.toml')) {
            $results += [pscustomobject]@{ Project = $name; Status = 'skipped: not a git repo' }
        }
        continue
    }

    $branch = git -C $path branch --show-current
    if ($branch -ne 'master') {
        $results += [pscustomobject]@{ Project = $name; Status = "skipped: on branch '$branch'" }
        continue
    }

    $dirty = (git -C $path status --porcelain | Measure-Object).Count
    $note = if ($dirty -gt 0) { " ($dirty uncommitted changes not pushed)" } else { '' }

    $origin = git -C $path remote get-url origin 2>$null
    if (-not $origin) {
        $repo = "$Owner/$name"
        gh repo view $repo --json name 2>$null | Out-Null
        if ($LASTEXITCODE -eq 0) {
            # Name taken by an unrelated repo: use a _rust suffix instead of attaching to it.
            $repo = "$Owner/${name}_rust"
            gh repo view $repo --json name 2>$null | Out-Null
            if ($LASTEXITCODE -eq 0) {
                $results += [pscustomobject]@{ Project = $name; Status = "skipped: $Owner/$name and $repo both exist" }
                continue
            }
        }
        Write-Host "[$name] creating private repo $repo"
        if (-not $DryRun) {
            gh repo create $repo --private --source $path --remote origin
            if ($LASTEXITCODE -ne 0) {
                $results += [pscustomobject]@{ Project = $name; Status = 'FAILED: repo create' }
                continue
            }
        }
    }

    Write-Host "[$name] pushing master"
    if ($DryRun) {
        $results += [pscustomobject]@{ Project = $name; Status = "dry run$note" }
        continue
    }
    git -C $path push -u origin master 2>&1 | ForEach-Object { Write-Host "  $_" }
    $status = if ($LASTEXITCODE -eq 0) { "pushed$note" } else { 'FAILED: push' }
    $results += [pscustomobject]@{ Project = $name; Status = $status }
}

$results | Format-Table -AutoSize
