$ErrorActionPreference = "Stop"
$root = Split-Path -Parent $PSScriptRoot
if (-not (Test-Path "$root\backend\.env")) { throw "Run scripts\setup.ps1 first." }
Start-Process powershell -ArgumentList "-NoExit","-Command","Set-Location '$root\backend'; npm run dev"
Start-Sleep -Seconds 2
Push-Location "$root\frontend"
flutter run -d chrome
Pop-Location
