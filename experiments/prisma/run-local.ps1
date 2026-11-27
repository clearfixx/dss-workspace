$ErrorActionPreference = 'Stop'
Set-Location $PSScriptRoot
function Invoke-Step([string]$Name, [scriptblock]$Action) {
    Write-Host "=== $Name ==="
    $previousPreference = $ErrorActionPreference
    try {
        $ErrorActionPreference = 'Continue'
        & $Action 2>&1 | ForEach-Object { Write-Host $_ }
        $exitCode = $LASTEXITCODE
    } finally {
        $ErrorActionPreference = $previousPreference
    }
    if ($exitCode -ne 0) { throw "$Name failed: $exitCode" }
}
Invoke-Step 'Docker engine' { docker info --format '{{.ServerVersion}}' }
Invoke-Step 'Start isolated PostgreSQL' { docker compose -p dss-prisma-exp01 up -d --wait }
$results = @()
foreach ($version in @(7,8)) {
    $dir = Join-Path $PSScriptRoot ".local/v$version"
    New-Item -ItemType Directory -Force $dir | Out-Null
    $log = Join-Path $PSScriptRoot "report-v$version.txt"
    Start-Transcript -Path $log -Force
    $status = 'failed'
    try {
        foreach ($artifact in @("migrations","generated",".prisma")) { $target = Join-Path $dir $artifact; if (Test-Path $target) { Remove-Item $target -Recurse -Force } }
        Copy-Item "$PSScriptRoot/schema.prisma" $dir -Force
        Copy-Item "$PSScriptRoot/v$version.config.ts" "$dir/prisma.config.ts" -Force
        Copy-Item "$PSScriptRoot/smoke-v$version.ts" $dir -Force
        Set-Location $dir
        $env:DATABASE_URL = "postgresql://experiment:experiment@127.0.0.1:55432/experiment_v$version"
        # Recreate only the named disposable database inside our isolated container.
        Invoke-Step 'Reset test database' { docker compose -f "$PSScriptRoot/compose.yaml" -p dss-prisma-exp01 exec -T postgres dropdb -U experiment --if-exists "experiment_v$version" }
        Invoke-Step 'Create test database' { docker compose -f "$PSScriptRoot/compose.yaml" -p dss-prisma-exp01 exec -T postgres createdb -U experiment "experiment_v$version" }
        if (!(Test-Path package.json)) { '{"name":"prisma-experiment","private":true,"type":"module"}' | Set-Content package.json -Encoding ascii }
        # Explicit per-package build policy; never enable arbitrary dependency scripts.
        $policy = if ($version -eq 7) {
            "allowBuilds:`n  '@prisma/engines': true`n  prisma: true`n  esbuild: true"
        } else {
            "allowBuilds:`n  esbuild: true"
        }
        $policy | Set-Content pnpm-workspace.yaml -Encoding ascii
        $env:CI = 'false'
        if ($version -eq 7) {
            Invoke-Step 'Install v7' { pnpm add -E prisma@7.10.1 @prisma/client@7.10.1 @prisma/adapter-pg@7.10.1 pg tsx typescript }
            Invoke-Step 'Migration' { pnpm exec prisma migrate dev --name init }
            Invoke-Step 'Generate' { pnpm exec prisma generate }
        } else {
            Invoke-Step 'Install v8' { pnpm add -E prisma@8.0.0-rc.36 @prisma/orm-postgres@8.0.0-rc.25 pg tsx typescript @types/pg }
            Invoke-Step 'Contract' { pnpm exec prisma contract emit }
            Invoke-Step 'Plan migration' { pnpm exec prisma migration plan --name init }
            Invoke-Step 'Apply migration' { pnpm exec prisma db migrate }
        }
        Invoke-Step 'Smoke test' { pnpm exec tsx "smoke-v$version.ts" }
        $status = 'passed'
    } catch {
        Write-Host $_.Exception.Message
    } finally {
        Set-Location $PSScriptRoot
        Stop-Transcript
        $results += [pscustomobject]@{version=$version;status=$status;log="report-v$version.txt"}
    }
}
$results | ConvertTo-Json | Set-Content report.json
$results | Format-Table
if ($results.status -contains 'failed') { exit 1 }
