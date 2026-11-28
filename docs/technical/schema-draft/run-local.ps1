$ErrorActionPreference = 'Stop'
Set-Location $PSScriptRoot
function Invoke-Checked {
    param([string]$Command, [string[]]$Arguments)
    & $Command @Arguments
    if ($LASTEXITCODE -ne 0) { throw "$Command failed: $LASTEXITCODE" }
}
$env:DATABASE_URL = 'postgresql://schema_test:schema_test_local@127.0.0.1:55433/schema_test'
$env:CI = 'false'
New-Item -ItemType Directory -Force .local | Out-Null
Invoke-Checked 'docker' @('compose','-p','dss-schema-validation','up','-d','--wait')
Invoke-Checked 'pnpm' @('install','--no-frozen-lockfile')
Invoke-Checked 'pnpm' @('exec','prisma','validate')
Invoke-Checked 'pnpm' @('exec','prisma','generate')
# Generate SQL directly to file, avoiding PowerShell encoding conversion.
Invoke-Checked 'pnpm' @('exec','prisma','migrate','diff','--from-empty','--to-schema','schema.prisma','--script','--output','.local/initial.sql')
# Reset only the dedicated disposable database inside the named compose service.
Invoke-Checked 'docker' @('compose','-p','dss-schema-validation','exec','-T','postgres','psql','-U','schema_test','-d','schema_test','-v','ON_ERROR_STOP=1','-c','DROP SCHEMA public CASCADE; CREATE SCHEMA public;')
foreach ($file in @('.local/initial.sql','constraints.sql','smoke.sql')) {
    Get-Content -Raw $file | docker compose -p dss-schema-validation exec -T postgres psql -U schema_test -d schema_test -v ON_ERROR_STOP=1 -1
    if ($LASTEXITCODE -ne 0) { throw "SQL failed: $file" }
}
Write-Host 'PASS: schema validation, client generation, initial DDL and SQL smoke tests.'

Invoke-Checked 'node' @('concurrency.mjs')
