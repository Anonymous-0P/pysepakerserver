param(
    [string]$ProjectRoot = (Resolve-Path (Join-Path $PSScriptRoot "..")).Path,
    [string]$FixturePath = "fixtures\\sqlite_export.json"
)

Set-StrictMode -Version Latest
$ErrorActionPreference = "Stop"

Write-Host "PySpeaker SQLite -> Postgres migration helper"
Write-Host "Project root: $ProjectRoot"

Push-Location $ProjectRoot
try {
    if (-not (Test-Path "fixtures")) {
        New-Item -ItemType Directory -Path "fixtures" | Out-Null
    }

    Write-Host "Step 1: Exporting SQLite data to $FixturePath"
    python manage.py dumpdata `
        --natural-foreign `
        --natural-primary `
        --exclude contenttypes `
        --exclude auth.Permission `
        --exclude admin.LogEntry `
        --exclude sessions `
        --indent 2 `
        | Out-File -Encoding utf8 $FixturePath

    Write-Host "Step 2: Update backend\\.env with Postgres settings."
    Write-Host "  Set DB_ENGINE=django.db.backends.postgresql"
    Write-Host "  Set DB_NAME, DB_USER, DB_PASSWORD, DB_HOST, DB_PORT"

    Write-Host "Step 3: Install dependencies and migrate"
    Write-Host "  pip install -r requirements.txt"
    Write-Host "  python manage.py migrate"

    Write-Host "Step 4: Import data into Postgres"
    Write-Host "  python manage.py loaddata $FixturePath"

    Write-Host "Step 5: Create or verify admin user"
    Write-Host "  python manage.py createsuperuser"
} finally {
    Pop-Location
}
