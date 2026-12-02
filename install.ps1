# Uddhar Resource Hub: checks tools and creates Desktop + Start Menu shortcuts.
$ErrorActionPreference = "Stop"
$app = Split-Path -Parent $MyInvocation.MyCommand.Path
function Have($c) { [bool](Get-Command $c -ErrorAction SilentlyContinue) }
Write-Host "`nUddhar Resource Hub: setup" -ForegroundColor Cyan
& powershell -NoProfile -ExecutionPolicy Bypass -File (Join-Path $app "Install-Requirements.ps1") -App $app -Kind rh
$env:Path = [Environment]::GetEnvironmentVariable("Path","Machine") + ";" + [Environment]::GetEnvironmentVariable("Path","User")
if (-not (Have "node")) { Write-Host "Node.js still not found: restart the PC/terminal and run setup again." -ForegroundColor Yellow; exit 1 }
$warn = @()
if (-not (Have "python")) { $warn += "Python not found (needed to export PNG/PDF) -> winget install Python.Python.3.12" }
else {
  python -c "import playwright.sync_api" 2>$null
  if ($LASTEXITCODE -ne 0) { Write-Host "Installing Playwright for the exporter..." -ForegroundColor Cyan; python -m pip install --user playwright; python -m playwright install chromium }
}
if (-not (Have "claude")) { $warn += "Claude Code CLI not found. Install it and sign in once; the Builder's Generate step needs it. The Hub gallery works without it." }
if (-not (Have "ffmpeg")) { $warn += "FFmpeg not found (only used for video thumbnails) -> winget install Gyan.FFmpeg" }
$ws = New-Object -ComObject WScript.Shell
foreach ($dir in @([Environment]::GetFolderPath("Desktop"), [Environment]::GetFolderPath("Programs"))) {
  $s = $ws.CreateShortcut((Join-Path $dir "Uddhar Resource Hub.lnk"))
  $s.TargetPath = "wscript.exe"; $s.Arguments = '"' + (Join-Path $app "launch.vbs") + '"'
  $s.WorkingDirectory = $app; $s.IconLocation = (Join-Path $app "icon.ico"); $s.Description = "Uddhar Resource Hub: gallery + builder"; $s.Save()
  Write-Host "Shortcut: $($s.FullName)" -ForegroundColor Green
}
if ($warn.Count) { Write-Host "`nHeads-up:" -ForegroundColor Yellow; $warn | ForEach-Object { Write-Host "  - $_" } }
Write-Host "`nDone. Open 'Uddhar Resource Hub' from the Desktop." -ForegroundColor Green
