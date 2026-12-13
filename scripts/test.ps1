$ErrorActionPreference = "Continue"
$root = Split-Path -Parent $PSScriptRoot
Write-Host "=== Backend tests ==="
Push-Location "$root\backend"; npm test; $backendExit=$LASTEXITCODE; Pop-Location
Write-Host "=== Flutter analysis ==="
Push-Location "$root\frontend"; flutter analyze; $analyzeExit=$LASTEXITCODE
Write-Host "=== Flutter tests ==="; flutter test; $flutterExit=$LASTEXITCODE; Pop-Location
if ($backendExit -ne 0 -or $analyzeExit -ne 0 -or $flutterExit -ne 0) {
  throw "One or more checks failed. Review output; do not mark evidence as passed."
}
Write-Host "All invoked checks returned success."
