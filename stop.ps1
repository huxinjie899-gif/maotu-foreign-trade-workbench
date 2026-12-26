$ErrorActionPreference = "Stop"
$Root = Split-Path -Parent $MyInvocation.MyCommand.Path
$pidFile = Join-Path $Root "data\server.pid"
if (-not (Test-Path -LiteralPath $pidFile)) {
    Write-Output "未找到后台服务记录。如果贸途仍在运行，请在启动窗口按 Ctrl+C 停止。"
    exit 0
}
$serverPid = 0
$raw = Get-Content -LiteralPath $pidFile -Raw -ErrorAction SilentlyContinue
if (-not ($raw -and [int]::TryParse($raw.Trim(), [ref]$serverPid))) {
    Write-Output "服务记录文件无效，未执行停止操作。"
    exit 1
}
$proc = Get-Process -Id $serverPid -ErrorAction SilentlyContinue
if ($proc -and $proc.ProcessName -like "python*") {
    Stop-Process -Id $serverPid -Force
    Remove-Item -LiteralPath $pidFile -Force -ErrorAction SilentlyContinue
    Write-Output "贸途服务已停止（PID $serverPid）。数据仍保留在 data\tracker.db。"
    exit 0
}
if ($proc) {
    Write-Output "PID $serverPid 不是贸途的 Python 服务进程，未停止任何进程。"
    exit 1
}
Remove-Item -LiteralPath $pidFile -Force -ErrorAction SilentlyContinue
Write-Output "服务未在运行，已清理过期的进程记录。"
