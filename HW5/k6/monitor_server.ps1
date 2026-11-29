# ============================================================================
# SCRIPT GIÁM SÁT CPU & RAM TIẾN TRÌNH ESHOP BACKEND (PORT 3000) - HW05
# Student: TRƯƠNG THÀNH PHÁT - MSSV: 23120319
# Usage:
#   .\monitor_server.ps1              -> Ghi vào results\server_hardware_metrics.csv
#   .\monitor_server.ps1 load         -> Ghi vào results\load_hardware_metrics.csv
#   .\monitor_server.ps1 stress       -> Ghi vào results\stress_hardware_metrics.csv
#   .\monitor_server.ps1 spike        -> Ghi vào results\spike_hardware_metrics.csv
#   .\monitor_server.ps1 endurance    -> Ghi vào results\endurance_hardware_metrics.csv
# ============================================================================

param(
    [string]$Scenario = "server"
)

$conn = Get-NetTCPConnection -LocalPort 3000 -State Listen -ErrorAction SilentlyContinue | Select-Object -First 1
$pid3000 = $null
if ($conn) {
    $pid3000 = $conn.OwningProcess
}

if (-not $pid3000) {
    Write-Host "[ERROR] Khong tim thay server dang chay tai Port 3000! Hay bat 'node server.js' truoc." -ForegroundColor Red
    exit 1
}

$proc = Get-Process -Id $pid3000
$cores = [Environment]::ProcessorCount

$resultsDir = Join-Path $PSScriptRoot "results"
if (-not (Test-Path $resultsDir)) {
    New-Item -ItemType Directory -Path $resultsDir -Force | Out-Null
}

$logFile = Join-Path $resultsDir "$($Scenario.ToLower())_hardware_metrics.csv"

Write-Host "==================================================================" -ForegroundColor Cyan
Write-Host " DANG GIAM SAT ESHOP BACKEND (PID: $pid3000 - $($proc.ProcessName))" -ForegroundColor Green
Write-Host " Kich ban: $($Scenario.ToUpper()) | Logical Cores: $cores" -ForegroundColor Yellow
Write-Host " Du lieu ghi lien tuc vao: $logFile" -ForegroundColor Yellow
Write-Host " Nhan Ctrl + C de dung giam sat." -ForegroundColor Gray
Write-Host "==================================================================" -ForegroundColor Cyan

"Timestamp,PID,ProcessName,CPU_Percent,RAM_MB" | Out-File -FilePath $logFile -Encoding utf8

$prevCpu = $proc.CPU
$prevTime = Get-Date
$peakCpu = 0.0
$peakRam = 0.0

try {
    while ($true) {
        Start-Sleep -Seconds 2
        $proc.Refresh()

        if ($proc.HasExited) {
            $nowStr = Get-Date -Format "HH:mm:ss"
            Write-Host "[$nowStr] [ALERT] Tien trinh Backend (PID $pid3000) da bi tat / crash!" -ForegroundColor Red
            "$nowStr,$pid3000,$($proc.ProcessName),CRASHED,0" | Out-File -FilePath $logFile -Append -Encoding utf8
            break
        }

        $curCpu = $proc.CPU
        $curTime = Get-Date

        $timeDelta = ($curTime - $prevTime).TotalSeconds
        $cpuDelta = $curCpu - $prevCpu

        $cpuUsage = 0
        if ($timeDelta -gt 0) {
            $cpuUsage = [math]::Round(($cpuDelta / ($timeDelta * $cores)) * 100, 2)
        }

        $ramMB = [math]::Round($proc.WorkingSet64 / 1MB, 2)
        if ($cpuUsage -gt $peakCpu) { $peakCpu = $cpuUsage }
        if ($ramMB -gt $peakRam) { $peakRam = $ramMB }

        $nowStr = Get-Date -Format "HH:mm:ss"
        Write-Host "[$nowStr] Backend EShop -> CPU: $cpuUsage% | RAM: $ramMB MB (Peak: $peakCpu% / $peakRam MB)" -ForegroundColor White
        "$nowStr,$pid3000,$($proc.ProcessName),$cpuUsage,$ramMB" | Out-File -FilePath $logFile -Append -Encoding utf8

        $prevCpu = $curCpu
        $prevTime = $curTime
    }
} finally {
    Write-Host "`n==================================================================" -ForegroundColor Cyan
    Write-Host " TONG KET GIAM SAT ($($Scenario.ToUpper()))" -ForegroundColor Green
    Write-Host "   - Peak CPU: $peakCpu% | Memory Ceiling (Peak RAM): $peakRam MB" -ForegroundColor Yellow
    Write-Host "   - File log: $logFile" -ForegroundColor Yellow
    Write-Host "==================================================================" -ForegroundColor Cyan
}

