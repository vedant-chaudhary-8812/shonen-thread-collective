# Copies the Supabase settings from your local .env into the Vercel project
# (Production), then redeploys the live site so they take effect.
# Run from the project folder:  powershell -ExecutionPolicy Bypass -File scripts\set-vercel-env.ps1

Set-Location (Split-Path $PSScriptRoot -Parent)
$env:CI = "1"   # keep the Vercel CLI from asking questions

$names = @("VITE_SUPABASE_URL", "VITE_SUPABASE_PUBLISHABLE_KEY", "SUPABASE_URL", "SUPABASE_SECRET_KEY")
$secret = @("SUPABASE_SECRET_KEY")
$values = @{}
Get-Content .env | ForEach-Object {
  if ($_ -match '^\s*([A-Z0-9_]+)\s*=\s*"?(.*?)"?\s*$') { $values[$Matches[1]] = $Matches[2] }
}
foreach ($n in $names) {
  if (-not $values[$n] -or $values[$n] -match "YOUR-PROJECT-REF|\.\.\.$") {
    Write-Host "$n is missing in .env - fill it in and run again." -ForegroundColor Red
    exit 1
  }
}

$failed = $false
$tmp = Join-Path $env:TEMP ("vercel-env-" + [guid]::NewGuid().ToString("N") + ".txt")
foreach ($n in $names) {
  $type = if ($secret -contains $n) { "--sensitive" } else { "--no-sensitive" }
  # The value goes in through stdin from a temporary file (no BOM, no newline), so it
  # never appears on the command line and PowerShell can't add hidden characters.
  try {
    [IO.File]::WriteAllText($tmp, $values[$n], (New-Object Text.UTF8Encoding $false))
    cmd /c "npx.cmd --yes vercel@latest env add $n --environment production --force --yes $type < `"$tmp`" >nul 2>&1"
  } finally {
    Remove-Item $tmp -ErrorAction SilentlyContinue
  }
  if ($LASTEXITCODE -eq 0) {
    Write-Host "Saved $n" -ForegroundColor Green
  } else {
    Write-Host "Could not save $n (exit code $LASTEXITCODE)" -ForegroundColor Red
    $failed = $true
  }
}
if ($failed) {
  Write-Host "Some settings were not saved. Nothing was redeployed." -ForegroundColor Red
  exit 1
}

Write-Host "Redeploying the live site (takes about a minute)..."
cmd /c "npx.cmd --yes vercel@latest deploy --prod --yes >nul 2>&1"
if ($LASTEXITCODE -eq 0) {
  Write-Host "Done! Open https://shonen-thread-collective.vercel.app/admin" -ForegroundColor Green
} else {
  Write-Host "Redeploy failed (exit code $LASTEXITCODE). Run: npx vercel deploy --prod" -ForegroundColor Red
  exit 1
}
