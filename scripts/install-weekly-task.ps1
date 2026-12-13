param(
  [ValidateSet('Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday')]
  [string]$Day='Friday',
  [string]$Time='18:00'
)
$ErrorActionPreference='Stop'
$root=Split-Path -Parent $PSScriptRoot
$script=Join-Path $root 'scripts\auto-weekly-push.ps1'
$action=New-ScheduledTaskAction -Execute 'powershell.exe' -Argument "-NoProfile -ExecutionPolicy Bypass -File `"$script`""
$trigger=New-ScheduledTaskTrigger -Weekly -DaysOfWeek $Day -At $Time
Register-ScheduledTask -TaskName 'DigitalPermitRequestSystemWeeklyPush' -Action $action -Trigger $trigger -Description 'Pushes local project changes to the configured GitHub repository after checking GitHub CLI authentication.' -Force | Out-Null
Write-Host "Scheduled weekly push on $Day at $Time."
Write-Warning "This runs only while this computer is available and gh authentication remains valid. Review commits and evidence before enabling automatic pushes."
