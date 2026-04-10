# Backup Plan (DB + Uploads)

This plan keeps a simple, reliable backup for the PostgreSQL database and the
user-uploaded media directory.

## What gets backed up
- Database (PostgreSQL)
- Uploads (`backend/media/`)

## Scripts
Run from `backend/`:
- DB backup: `powershell -File scripts/backup_postgres.ps1`
- Media backup: `powershell -File scripts/backup_media.ps1`

Backups are stored under `backend/backups/` by default:
- `backups/db/pyspeaker-YYYYMMDD-HHMMSS.dump`
- `backups/media/media-YYYYMMDD-HHMMSS.zip`

## Restore notes (high level)
- DB: `pg_restore -Fc -U <user> -h <host> -p <port> -d <dbname> <dumpfile>`
- Media: unzip to `backend/media/`

## Recommended cadence
- Daily backups (at minimum).
- Keep the last 7-14 days of dumps.

## Requirements
- `pg_dump` and `pg_restore` must be available in PATH.
- DB credentials are read from `backend/.env`.
