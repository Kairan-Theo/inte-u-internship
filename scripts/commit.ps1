param(
  [Parameter(Mandatory=$false)] [string] $Message,
  [Parameter(Mandatory=$false)] [string] $StagePath = ".",
  [switch] $Push,
  [string] $Remote = "origin",
  [string] $Branch
)

function Fail($msg, $code) {
  Write-Error $msg
  exit $code
}

# Ensure we're in a git repo
if (!(Test-Path ".git")) {
  Fail "Not a git repository. Run this from the project root." 1
}

if ([string]::IsNullOrWhiteSpace($Message)) {
  Write-Host "Usage: .\\scripts\\commit.ps1 \"Your commit message\" [-StagePath path] [-Push] [-Remote origin] [-Branch branch]"
  exit 1
}

# Stage changes (PowerShell 5-safe; no &&)
git add $StagePath
if ($LASTEXITCODE -ne 0) { Fail "git add failed with exit code $LASTEXITCODE" $LASTEXITCODE }

# Commit changes
git commit -m $Message
$commitExit = $LASTEXITCODE
if ($commitExit -ne 0) {
  Write-Warning "git commit returned $commitExit (possibly no changes to commit)."
  # If push was requested, continue to push even if there was nothing to commit
  if (-not $Push) {
    exit $commitExit
  }
}

# Optionally push
if ($Push) {
  if ([string]::IsNullOrWhiteSpace($Branch)) {
    $Branch = (git rev-parse --abbrev-ref HEAD).Trim()
    if ($LASTEXITCODE -ne 0 -or [string]::IsNullOrWhiteSpace($Branch)) {
      $Branch = "main"
    }
  }

  git push $Remote $Branch
  if ($LASTEXITCODE -ne 0) { Fail "git push failed with exit code $LASTEXITCODE" $LASTEXITCODE }
}

Write-Host "Commit complete." -ForegroundColor Green
if ($Push) { Write-Host "Pushed to '$Remote/$Branch'." -ForegroundColor Green }