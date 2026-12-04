$ErrorActionPreference='Stop'
$root=Split-Path -Parent $PSScriptRoot
Set-Location -LiteralPath $root
if(!(Get-Command node -ErrorAction SilentlyContinue)){throw 'Install Node.js 24 or newer from nodejs.org, reopen your terminal, then run Setup again.'}
$nodeMajor=[int]((& node -p 'process.versions.node').Split('.')[0])
if($nodeMajor -lt 24){throw 'FlipDesk requires Node.js 24 or newer.'}
$python=Join-Path $root '.venv\Scripts\python.exe'
if(!(Test-Path -LiteralPath $python)){
 if(Get-Command py -ErrorAction SilentlyContinue){& py -3.12 -m venv (Join-Path $root '.venv')}
 elseif(Get-Command python -ErrorAction SilentlyContinue){& python -m venv (Join-Path $root '.venv')}
 else{throw 'Install Python 3.12 from python.org with the Python launcher and pip, then run Setup again.'}
 if($LASTEXITCODE -ne 0){throw 'Could not create the Python environment. Install Python 3.12 and retry.'}
}
& $python -m pip install --upgrade pip
if($LASTEXITCODE -ne 0){throw 'pip setup failed.'}
& $python -m pip install -e (Join-Path $root 'monitor') 'pywebview>=5,<7' tzdata
if($LASTEXITCODE -ne 0){throw 'Python dependencies could not be installed.'}
& $python -m playwright install chromium
if($LASTEXITCODE -ne 0){throw 'Chromium could not be installed.'}
$config=Join-Path $root 'config\monitor.toml'
if(!(Test-Path -LiteralPath $config)){Copy-Item -LiteralPath (Join-Path $root 'config\monitor.example.toml') -Destination $config}
New-Item -ItemType Directory -Force (Join-Path $root 'state'),(Join-Path $root 'app\data') | Out-Null
Write-Output 'Setup complete. Edit config\monitor.toml for your location. Sign into your own Codex CLI, then open Open FlipDesk.cmd.'
