$ErrorActionPreference = "Stop"

$Root = Split-Path -Parent $MyInvocation.MyCommand.Path
$EnvPath = Join-Path $Root ".env.local"

Write-Host ""
Write-Host "Cactus AI Supabase setup" -ForegroundColor Green
Write-Host "Paste values from Supabase Project Settings -> API."
Write-Host ""

$DefaultSupabaseUrl = "https://wcqvcohpochwxbruqfhp.supabase.co"
$SupabaseUrl = Read-Host "NEXT_PUBLIC_SUPABASE_URL [$DefaultSupabaseUrl]"
if ([string]::IsNullOrWhiteSpace($SupabaseUrl)) {
  $SupabaseUrl = $DefaultSupabaseUrl
}
$AnonKey = Read-Host "NEXT_PUBLIC_SUPABASE_ANON_KEY"

if ([string]::IsNullOrWhiteSpace($SupabaseUrl) -or [string]::IsNullOrWhiteSpace($AnonKey)) {
  Write-Host "Both values are required. No file was written." -ForegroundColor Red
  Read-Host "Press Enter to close"
  exit 1
}

if (-not ($SupabaseUrl.StartsWith("https://"))) {
  Write-Host "The Supabase URL should start with https://. No file was written." -ForegroundColor Red
  Read-Host "Press Enter to close"
  exit 1
}

@"
NEXT_PUBLIC_SUPABASE_URL=$SupabaseUrl
NEXT_PUBLIC_SUPABASE_ANON_KEY=$AnonKey
"@ | Set-Content -LiteralPath $EnvPath -Encoding UTF8

Write-Host ""
Write-Host ".env.local updated." -ForegroundColor Green

$projectPath = (Resolve-Path $Root).Path
$projectNodes = Get-CimInstance Win32_Process |
  Where-Object {
    $_.Name -eq "node.exe" -and
    $_.CommandLine -like "*$projectPath*" -and
    $_.CommandLine -like "*next*"
  }

foreach ($process in $projectNodes) {
  Stop-Process -Id $process.ProcessId -Force -ErrorAction SilentlyContinue
}

Write-Host "Restarting Cactus AI..."
& (Join-Path $Root "start-web-app.ps1")

Write-Host ""
Write-Host "Done. Open http://127.0.0.1:3000/login" -ForegroundColor Green
Read-Host "Press Enter to close"
