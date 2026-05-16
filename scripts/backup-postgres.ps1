param(
  [string]$OutputDirectory = "backups"
)

$ErrorActionPreference = "Stop"

$envFile = ".env"

if ((-not $env:DATABASE_URL) -and (Test-Path $envFile)) {
  Get-Content $envFile | ForEach-Object {
    if ($_ -match '^\s*DATABASE_URL\s*=\s*"?([^"]+)"?\s*$') {
      $env:DATABASE_URL = $Matches[1]
    }
  }
}

if (-not $env:DATABASE_URL) {
  Write-Error "DATABASE_URL is required before running a backup."
}

New-Item -ItemType Directory -Force -Path $OutputDirectory | Out-Null

$timestamp = Get-Date -Format "yyyyMMdd-HHmmss"
$backupPath = Join-Path $OutputDirectory "school-results-$timestamp.sql"

Write-Host "Creating PostgreSQL backup at $backupPath"

docker compose exec -T postgres pg_dump -U postgres -d school_results | Out-File -FilePath $backupPath -Encoding utf8

Write-Host "Backup complete: $backupPath"
