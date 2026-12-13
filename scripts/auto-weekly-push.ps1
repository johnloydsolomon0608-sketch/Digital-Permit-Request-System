$ErrorActionPreference='Stop'
$root=Split-Path -Parent $PSScriptRoot
$weekFile=Join-Path $root 'scripts\current-week.txt'
if (-not (Test-Path $weekFile)) { throw 'Create scripts\current-week.txt with a week number from 13 to 18.' }
$week=[int](Get-Content $weekFile -Raw)
if ($week -lt 13 -or $week -gt 18) { throw 'Current week must be between 13 and 18.' }
& (Join-Path $PSScriptRoot 'github-weekly-push.ps1') -Week $week
if ($LASTEXITCODE -ne 0) { throw "Week $week was not pushed. The week counter was not advanced." }
if ($week -lt 18) { Set-Content -Path $weekFile -Value ($week+1) -NoNewline }
else { Write-Host 'Week 18 is the final configured milestone; scheduled pushes will stop.' }
