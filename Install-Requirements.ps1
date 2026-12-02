# Uddhar apps: installs everything the apps need, then fetches the Lemo film styles.
# Safe to re-run. Called by each app's install.ps1; can also be run alone.
param([string]$App = "", [ValidateSet("vm","rh","cs")][string]$Kind = "", [switch]$NoLemo)
$ErrorActionPreference = "Continue"
function Have($c) { [bool](Get-Command $c -ErrorAction SilentlyContinue) }
function Refresh-Path { $env:Path = [Environment]::GetEnvironmentVariable("Path","Machine") + ";" + [Environment]::GetEnvironmentVariable("Path","User") }
function Need($cmd, $id, $label) {
  if (Have $cmd) { Write-Host "  [ok] $label" -ForegroundColor Green; return }
  if (-not (Have "winget")) { Write-Host "  [missing] $label -> install manually (winget not found): $id" -ForegroundColor Yellow; return }
  Write-Host "  [installing] $label ..." -ForegroundColor Cyan
  winget install --id $id -e --silent --accept-package-agreements --accept-source-agreements | Out-Null
  Refresh-Path
  if (Have $cmd) { Write-Host "  [ok] $label" -ForegroundColor Green } else { Write-Host "  [restart needed] $label installed; close this window and run the setup again" -ForegroundColor Yellow }
}
Write-Host "`nChecking requirements" -ForegroundColor Cyan
Need "node"   "OpenJS.NodeJS.LTS" "Node.js LTS (runs the apps)"
Need "git"    "Git.Git"           "Git (includes bash, used by render scripts)"
Need "python" "Python.Python.3.12" "Python 3 (PNG/PDF export, style thumbnails)"
Need "ffmpeg" "Gyan.FFmpeg"       "FFmpeg (posters, video thumbnails, rendering)"
if (-not (Have "claude") -and (Have "npm")) { Write-Host "  [installing] Claude Code CLI ..." -ForegroundColor Cyan; npm install -g "@anthropic-ai/claude-code" | Out-Null; Refresh-Path }
if (Have "claude") { Write-Host "  [ok] Claude Code CLI (run 'claude' once and sign in)" -ForegroundColor Green } else { Write-Host "  [missing] Claude Code CLI -> https://claude.com/claude-code (AI generation needs it)" -ForegroundColor Yellow }
if (Have "python") {
  python -m pip install --user -q pillow playwright 2>$null
  python -m playwright install chromium 2>$null | Out-Null
  Write-Host "  [ok] Python packages: pillow, playwright (+ Chromium)" -ForegroundColor Green
}
if (Have "nvidia-smi") { Write-Host "  [ok] NVIDIA GPU detected (video renders use NVENC)" -ForegroundColor Green } else { Write-Host "  [note] No NVIDIA GPU: video renders still work but use CPU. Set GPU to Auto/CPU in Settings." -ForegroundColor Yellow }
if (-not $NoLemo -and $Kind -and $App -and (Have "python") -and (Have "git")) {
  Write-Host "`nFetching Lemo film styles (github.com/lemomo-ai/lemo-opuscar, non-commercial licence)" -ForegroundColor Cyan
  python (Join-Path $App "lemo_styles.py") --kind $Kind --root $App
  if (Have "claude") { claude plugin marketplace add lemomo-ai/lemo-opuscar 2>$null | Out-Null; claude plugin install lemo-opuscar@lemolab 2>$null | Out-Null; Write-Host "  [ok] Claude Code plugin lemo-opuscar (restart Claude Code once)" -ForegroundColor Green }
}
Write-Host ""
