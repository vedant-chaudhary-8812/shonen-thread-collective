# Copies the Supabase settings from your local .env into the Vercel project
# (Production and Development), then redeploys the live site so they take effect.
# Run from the project folder:  powershell -ExecutionPolicy Bypass -File scripts\set-vercel-env.ps1
$ErrorActionPreference = "Stop"
Set-Location (Split-Path $PSScriptRoot -Parent)

$names = @("VITE_SUPABASE_URL", "VITE_SUPABASE_PUBLISHABLE_KEY", "SUPABASE_URL", "SUPABASE_SECRET_KEY")
$values = @{}
Get-Content .env | ForEach-Object {
  if ($_ -match '^\s*([A-Z0-9_]+)\s*=\s*"?(.*?)"?\s*$') { $values[$Matches[1]] = $Matches[2] }
}
foreach ($n in $names) {
  if (-not $values[$n] -or $values[$n] -match "YOUR-PROJECT-REF|\.\.\.$") { throw "$n is missing in .env" }
}

foreach ($n in $names) {
  foreach ($target in @("production", "development")) {
    npx.cmd --yes vercel@latest env rm $n $target --yes 2>$null | Out-Null
    $values[$n] | npx.cmd --yes vercel@latest env add $n $target | Out-Null
    Write-Host "Set $n ($target)"
  }
}

Write-Host "Redeploying the live site..."
npx.cmd --yes vercel@latest deploy --prod --yes
Write-Host "Done."
