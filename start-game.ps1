# 小焰龙与充电伙伴 —— 局域网服务启动器
# 作用：在这台电脑上开一个静态服务，让 iPad / 手机在同一个 WiFi 下打开游戏。
# 用法：双击同目录的「启动游戏服务.bat」，按提示在 iPad 上输入地址即可。

$ErrorActionPreference = 'Continue'
Set-Location -LiteralPath $PSScriptRoot
$port = 8080

# ---- 找出这台电脑在局域网里的地址 ----
$ip = $null
try {
    $cfg = Get-NetIPConfiguration -ErrorAction Stop |
        Where-Object { $_.IPv4DefaultGateway -and $_.NetAdapter.Status -eq 'Up' } |
        Select-Object -First 1
    if ($cfg) { $ip = $cfg.IPv4Address.IPAddress }
} catch { }
if (-not $ip) {
    $ip = (Get-NetIPAddress -AddressFamily IPv4 -ErrorAction SilentlyContinue |
        Where-Object { $_.IPAddress -like '192.168.*' -or $_.IPAddress -like '10.*' } |
        Select-Object -First 1).IPAddress
}

Write-Host ''
Write-Host '=========================================================' -ForegroundColor Green
Write-Host '   小焰龙与充电伙伴  ·  局域网服务' -ForegroundColor Green
Write-Host ''
if ($ip) {
    Write-Host "   iPad / 手机（连同一个 WiFi）打开：" -ForegroundColor White
    Write-Host "        http://${ip}:${port}/index.html" -ForegroundColor Yellow
} else {
    Write-Host '   没自动找到本机地址，请在命令行执行 ipconfig 看「IPv4 地址」' -ForegroundColor Yellow
}
Write-Host ''
Write-Host "   这台电脑自己测试：http://localhost:${port}/index.html" -ForegroundColor DarkGray
Write-Host ''
Write-Host '   提示：iPad 里打开后点「分享 → 添加到主屏幕」，就像一个 App。'
Write-Host '   这个黑窗口关掉，服务就停止（游戏也就打不开了）。'
Write-Host '=========================================================' -ForegroundColor Green
Write-Host ''

# ---- 端口已占用说明已经开过了 ----
$busy = Get-NetTCPConnection -State Listen -LocalPort $port -ErrorAction SilentlyContinue
if ($busy) {
    Write-Host "端口 $port 已经在监听：服务可能已经开着了，直接用上面的地址打开即可。" -ForegroundColor Cyan
} else {
    Write-Host '正在启动服务，按 Ctrl+C 或关掉窗口即可停止……' -ForegroundColor DarkGray
    py -m http.server $port --bind 0.0.0.0
    Write-Host ''
    Write-Host '服务已停止。' -ForegroundColor Yellow
}

Read-Host '按回车键关闭窗口'
