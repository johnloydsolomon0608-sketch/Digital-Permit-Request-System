$ErrorActionPreference = "Stop"
$root = Split-Path -Parent $PSScriptRoot
Write-Host "Checking required tools..."
foreach ($tool in @("node","npm","flutter","git")) {
  if (-not (Get-Command $tool -ErrorAction SilentlyContinue)) {
    throw "$tool was not found. Install it and reopen VS Code."
  }
}
if (-not (Test-Path "$root\backend\.env")) {
  Copy-Item "$root\backend\.env.example" "$root\backend\.env"
  Write-Warning "Created backend\.env. Edit JWT_SECRET before starting the API."
}
Push-Location "$root\backend"
npm install
Pop-Location
Push-Location "$root\frontend"
flutter pub get
Pop-Location
Write-Host "Dependencies installed. Review backend\.env, then run scripts\run.ps1."
