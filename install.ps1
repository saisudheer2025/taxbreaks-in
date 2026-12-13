# Zero-network local installer for TaxCode India skills (.agents\skills)
# Usage: powershell -ExecutionPolicy Bypass -File .\install.ps1 [-Project <path>]
param(
  [string]$Project = ""
)

$ErrorActionPreference = "Stop"
$SrcSkills = Join-Path $PSScriptRoot ".agents\skills"

if (-not (Test-Path $SrcSkills)) {
  Write-Error "Skills directory not found at $SrcSkills"
  exit 1
}

function Copy-TaxCodeSkills([string]$Destination) {
  New-Item -ItemType Directory -Force -Path $Destination | Out-Null
  Get-ChildItem -Path $SrcSkills -Directory | ForEach-Object {
    $targetDir = Join-Path $Destination $_.Name
    if (Test-Path $targetDir) {
      Remove-Item -Path $targetDir -Recurse -Force
    }
    Copy-Item -Path $_.FullName -Destination $targetDir -Recurse -Force
  }
  Write-Host "Installed TaxCode India skills -> $Destination"
}

if ($Project -ne "") {
  Copy-TaxCodeSkills (Join-Path $Project ".agents\skills")
  Copy-TaxCodeSkills (Join-Path $Project ".claude\skills")
} else {
  Copy-TaxCodeSkills (Join-Path $HOME ".claude\skills")
  Copy-TaxCodeSkills (Join-Path $HOME ".codex\skills")
  Copy-TaxCodeSkills (Join-Path $HOME ".agents\skills")
}

Write-Host "Done. Run 'npm run tax:cli -- self-test' inside the repo to verify deterministic tax math."
