[CmdletBinding()]
param(
    [int]$Port = 8787,
    [switch]$Background,
    [switch]$NoBrowser
)

$ErrorActionPreference = "Stop"
$Root = Split-Path -Parent $MyInvocation.MyCommand.Path
Set-Location -LiteralPath $Root
$Server = Join-Path $Root "server.py"
$HealthUrl = "http://127.0.0.1:$Port/api/health"
$AppUrl = "http://127.0.0.1:$Port"

function Resolve-PythonRuntime {
    $candidates = @()
    if ($env:TRADE_PYTHON) {
        $candidates += @{ File = $env:TRADE_PYTHON; Prefix = @() }
    }
    $bundled = Join-Path $env:USERPROFILE ".dsh\dsh-runtimes\dsh-primary-runtime\dependencies\python\python.exe"
    if (Test-Path -LiteralPath $bundled) {
        $candidates += @{ File = $bundled; Prefix = @() }
    }
    $pyLauncher = Get-Command "py" -ErrorAction SilentlyContinue
    if ($pyLauncher) {
        $candidates += @{ File = $pyLauncher.Source; Prefix = @("-3") }
    }
    foreach ($name in @("python", "python3")) {
        $found = Get-Command $name -ErrorAction SilentlyContinue
        if ($found) {
            $candidates += @{ File = $found.Source; Prefix = @() }
        }
    }
    foreach ($candidate in $candidates) {
        try {
            & $candidate.File @($candidate.Prefix + @("-c", "import sys, sqlite3; raise SystemExit(0 if sys.version_info >= (3, 11) else 1)")) 2>$null | Out-Null
            if ($LASTEXITCODE -eq 0) {
                return $candidate
            }
        } catch { }
    }
    throw "未找到 Python 3.11 或更高版本。请安装 Python，或设置环境变量 TRADE_PYTHON 指向 python.exe。"
}

$runtime = Resolve-PythonRuntime
$python = $runtime.File
$prefix = @($runtime.Prefix)

if ($Background) {
    $dataDir = Join-Path $Root "data"
    New-Item -ItemType Directory -Force -Path $dataDir | Out-Null
    $pidFile = Join-Path $dataDir "server.pid"
    $outLog = Join-Path $dataDir "server.log"
    $errLog = Join-Path $dataDir "server.err.log"

    # Already running? Open the workspace instead of starting a duplicate process.
    try {
        $existingHealth = Invoke-RestMethod -Uri $HealthUrl -TimeoutSec 1
        if ($existingHealth.ok) {
            Write-Output "贸途已在运行：$AppUrl"
            if (-not $NoBrowser) { Start-Process $AppUrl }
            exit 0
        }
    } catch { }

    if (Test-Path -LiteralPath $pidFile) {
        $existingText = (Get-Content -LiteralPath $pidFile -Raw -ErrorAction SilentlyContinue)
        $existingId = 0
        if ($existingText -and [int]::TryParse($existingText.Trim(), [ref]$existingId)) {
            $existingProc = Get-Process -Id $existingId -ErrorAction SilentlyContinue
            if ($existingProc -and $existingProc.ProcessName -like "python*") {
                Write-Output "贸途已在运行：$AppUrl（PID $existingId）"
                if (-not $NoBrowser) { Start-Process $AppUrl }
                exit 0
            }
        }
    }

    $arguments = @()
    foreach ($part in @($prefix + @($Server, "--port", "$Port"))) {
        if ($part -match "\s") { $arguments += '"' + $part + '"' } else { $arguments += $part }
    }
    $proc = Start-Process -FilePath $python -ArgumentList $arguments -WorkingDirectory $Root -WindowStyle Hidden `
        -RedirectStandardOutput $outLog -RedirectStandardError $errLog -PassThru
    Set-Content -LiteralPath $pidFile -Value $proc.Id -Encoding ascii
    $ready = $false
    for ($i = 0; $i -lt 60; $i++) {
        if ($proc.HasExited) { break }
        try {
            $health = Invoke-RestMethod -Uri $HealthUrl -TimeoutSec 1
            if ($health.ok) { $ready = $true; break }
        } catch { }
        Start-Sleep -Milliseconds 200
    }
    if (-not $ready) {
        if (-not $proc.HasExited) { Stop-Process -Id $proc.Id -Force -ErrorAction SilentlyContinue }
        Remove-Item -LiteralPath $pidFile -Force -ErrorAction SilentlyContinue
        if (Test-Path -LiteralPath $errLog) { Get-Content -LiteralPath $errLog -Tail 20 | Write-Output }
        throw "服务启动失败，可能是端口 $Port 已被占用。可尝试：start.bat -Port 8788"
    }
    Write-Output "贸途已启动：$AppUrl（PID $($proc.Id)）"
    if (-not $NoBrowser) { Start-Process $AppUrl }
    exit 0
}

$browserJob = $null
if (-not $NoBrowser) {
    $browserJob = Start-Job -ScriptBlock {
        param($BaseUrl)
        for ($i = 0; $i -lt 80; $i++) {
            try {
                $response = Invoke-WebRequest -UseBasicParsing -Uri "$BaseUrl/api/health" -TimeoutSec 1
                if ($response.StatusCode -eq 200) {
                    Start-Process $BaseUrl
                    break
                }
            } catch { }
            Start-Sleep -Milliseconds 250
        }
    } -ArgumentList $AppUrl
}

try {
    Write-Output "正在启动贸途 · 外贸跟单工作台：$AppUrl"
    Write-Output "数据保存在本机 SQLite（data\tracker.db）。按 Ctrl+C 停止服务。"
    & $python @($prefix + @($Server, "--port", "$Port"))
} finally {
    if ($browserJob) {
        Stop-Job -Job $browserJob -ErrorAction SilentlyContinue
        Remove-Job -Job $browserJob -Force -ErrorAction SilentlyContinue
    }
}
