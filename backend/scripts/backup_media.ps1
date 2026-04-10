param(
    [string]$ProjectRoot = (Resolve-Path (Join-Path $PSScriptRoot "..")).Path,
    [string]$MediaDir = "media",
    [string]$OutputDir = "backups\\media",
    [string]$Timestamp = (Get-Date -Format "yyyyMMdd-HHmmss")
)

Set-StrictMode -Version Latest
$ErrorActionPreference = "Stop"

Write-Host "PySpeaker media backup"
Write-Host "Project root: $ProjectRoot"

Push-Location $ProjectRoot
try {
    $mediaPath = Join-Path $ProjectRoot $MediaDir
    if (-not (Test-Path $mediaPath)) {
        throw "Media directory not found: $mediaPath"
    }

    if (-not (Test-Path $OutputDir)) {
        New-Item -ItemType Directory -Path $OutputDir | Out-Null
    }

    $archivePath = Join-Path $OutputDir ("media-{0}.zip" -f $Timestamp)
    Write-Host "Archiving $mediaPath to $archivePath"
    Compress-Archive -Path (Join-Path $mediaPath "*") -DestinationPath $archivePath -Force

    Write-Host "Media backup complete."
} finally {
    Pop-Location
}
