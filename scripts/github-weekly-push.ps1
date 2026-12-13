param(
  [Parameter(Mandatory=$true)]
  [ValidateSet(13,14,15,16,17,18)]
  [int]$Week
)
$ErrorActionPreference="Stop"
$root=Split-Path -Parent $PSScriptRoot
$repo="Digital_Permit_Request_System"
$owner="johnloydsolomon0608-sketch"
$remote="https://github.com/$owner/$repo.git"
if (-not (Get-Command git -ErrorAction SilentlyContinue)) { throw "Git is required." }
if (-not (Get-Command gh -ErrorAction SilentlyContinue)) { throw "Install GitHub CLI (gh) first." }
gh auth status
if ($LASTEXITCODE -ne 0) { throw "Authenticate with: gh auth login" }
Push-Location $root
try {
  if (-not (Test-Path ".git")) { git init -b main }
  git branch -M main
  $existing = gh repo view "$owner/$repo" --json name -q .name 2>$null
  if ($LASTEXITCODE -ne 0) {
    gh repo create "$owner/$repo" --public --source . --remote origin --description "Digital Permit Request System - John Loyd A. Solomon"
    if ($LASTEXITCODE -ne 0) { throw "Repository creation failed." }
  } else {
    $origin = git remote get-url origin 2>$null
    if (-not $origin) { git remote add origin $remote }
    elseif ($origin -ne $remote) { throw "Existing origin points to a different repository: $origin" }
  }
  git add .
  $message="Week $Week - Digital Permit Request System"
  git commit -m $message
  if ($LASTEXITCODE -ne 0) {
    Write-Warning "No new changes to commit, or commit failed. Check git status."
    exit 1
  }
  git push -u origin main
  if ($LASTEXITCODE -ne 0) { throw "Push failed. Check repository access and network." }
  Write-Host "Pushed Week $Week commit to $remote"
  git --no-pager log -6 --oneline
} finally { Pop-Location }
