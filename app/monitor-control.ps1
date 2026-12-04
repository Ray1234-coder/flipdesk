param([ValidateSet('start','stop')][string]$Action)
$ErrorActionPreference = 'Stop'
$taskRoot = Split-Path -Parent $PSScriptRoot
$configPath = if($env:FLIP_CONFIG_PATH){$env:FLIP_CONFIG_PATH}else{Join-Path $taskRoot 'config\monitor.toml'}
$pythonPath = if($env:FLIP_PYTHON){$env:FLIP_PYTHON}else{Join-Path $taskRoot '.venv\Scripts\python.exe'}
$statePath = if($env:FLIP_STATE){$env:FLIP_STATE}else{Join-Path $taskRoot 'state'}
$processes = @(Get-CimInstance Win32_Process | Where-Object {
    $_.Name -eq 'python.exe' -and $_.CommandLine -like '*-m ai_marketplace_monitor.cli run*' -and $_.CommandLine.Contains($configPath)
})
if ($Action -eq 'stop') {
    $ids = @($processes | ForEach-Object { $_.ProcessId })
    $roots = @($processes | Where-Object { $_.ParentProcessId -notin $ids })
    foreach ($proc in $roots) {
        & "$env:SystemRoot\System32\taskkill.exe" /PID $proc.ProcessId /T /F | Out-Null
    }
    $remaining = @(Get-CimInstance Win32_Process | Where-Object { $_.Name -eq 'python.exe' -and $_.CommandLine -like '*-m ai_marketplace_monitor.cli run*' -and $_.CommandLine.Contains($configPath) })
    if ($remaining.Count) { throw 'Monitor did not stop. Try again.' }
    Remove-Item -LiteralPath (Join-Path $statePath 'monitor.pid') -ErrorAction SilentlyContinue
    Write-Output 'Monitor stopped. Dashboard stays open.'
    exit 0
}
if ($processes.Count) { Write-Output 'Monitor is already running.'; exit 0 }
New-Item -ItemType Directory -Force $statePath | Out-Null
$env:AIMM_HOME = $statePath
$env:PYTHONUTF8 = '1'
$env:PYTHONIOENCODING = 'utf-8'
$argsForMonitor = @('-m','ai_marketplace_monitor.cli','run','--config',('"' + $configPath + '"'))
$proc = Start-Process -FilePath $pythonPath -ArgumentList $argsForMonitor -WorkingDirectory $taskRoot -WindowStyle Hidden -RedirectStandardOutput (Join-Path $statePath 'monitor.log') -RedirectStandardError (Join-Path $statePath 'monitor-errors.log') -PassThru
$proc.Id | Set-Content (Join-Path $statePath 'monitor.pid')
for ($attempt = 0; $attempt -lt 40; $attempt++) {
    Start-Sleep -Milliseconds 250
    $proc.Refresh()
    if ($proc.HasExited) { throw 'Monitor exited during startup. See the Errors panel.' }
    if (Get-NetTCPConnection -State Listen -LocalPort 8467 -ErrorAction SilentlyContinue) {
        Write-Output 'Monitor started. Checks follow your 7am-11pm Eastern schedule.'
        exit 0
    }
}
throw 'Monitor was launched but is not ready yet. Check activity and errors before retrying.'
