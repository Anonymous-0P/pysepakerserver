param(
    [string]$ProjectRoot = (Resolve-Path (Join-Path $PSScriptRoot "..")).Path,
    [string]$OutputDir = "backups\\db",
    [string]$Timestamp = (Get-Date -Format "yyyyMMdd-HHmmss")
)

Set-StrictMode -Version Latest
$ErrorActionPreference = "Stop"

function Import-DotEnv([string]$Path) {
    if (-not (Test-Path $Path)) {
        return
    }
    Get-Content $Path | ForEach-Object {
        $line = $_.Trim()
        if (-not $line) { return }
        if ($line.StartsWith("#")) { return }
        if ($line.StartsWith("export ")) {
            $line = $line.Substring(7).Trim()
        }
        if (-not ($line -like "*=*")) { return }
        $parts = $line.Split("=", 2)
        $key = $parts[0].Trim()
        $value = $parts[1].Trim()
        if ($value.Length -ge 2) {
            $first = $value.Substring(0, 1)
            $last = $value.Substring($value.Length - 1, 1)
            if (($first -eq "'" -and $last -eq "'") -or ($first -eq '"' -and $last -eq '"')) {
                $value = $value.Substring(1, $value.Length - 2)
            }
        }
        if (-not (Test-Path "Env:$key")) {
            Set-Item -Path "Env:$key" -Value $value
        }
    }
}

Write-Host "PySpeaker Postgres backup"
Write-Host "Project root: $ProjectRoot"

Push-Location $ProjectRoot
try {
    Import-DotEnv (Join-Path $ProjectRoot ".env")

    $dbEngine = $env:DB_ENGINE
    if (-not $dbEngine -or $dbEngine -notmatch "postgres") {
        throw "DB_ENGINE is not PostgreSQL. Set DB_ENGINE in backend\\.env."
    }

    $dbName = $env:DB_NAME
    $dbUser = $env:DB_USER
    $dbPassword = $env:DB_PASSWORD
    $dbHost = if ($env:DB_HOST) { $env:DB_HOST } else { "localhost" }
    $dbPort = if ($env:DB_PORT) { $env:DB_PORT } else { "5432" }

    if (-not $dbName -or -not $dbUser) {
        throw "DB_NAME and DB_USER are required. Check backend\\.env."
    }

    if (-not (Test-Path $OutputDir)) {
        New-Item -ItemType Directory -Path $OutputDir | Out-Null
    }

    $backupFile = Join-Path $OutputDir ("pyspeaker-{0}.dump" -f $Timestamp)
    if ($dbPassword) {
        $env:PGPASSWORD = $dbPassword
    }

    $args = @("-Fc", "-f", $backupFile, "-U", $dbUser, "-h", $dbHost, "-p", $dbPort, $dbName)
    Write-Host "Running pg_dump to $backupFile"
    & pg_dump @args

    Write-Host "Backup complete."
} finally {
    Pop-Location
}
