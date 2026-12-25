# WISTARA FINANCE — first-run launcher for Windows PowerShell.
# Run from the repository root: right-click > Run with PowerShell,
# or open PowerShell here and run: .\\start-wistara-windows.ps1
$ErrorActionPreference = 'Stop'

function New-HexSecret([int]$Bytes) {
  $buffer = New-Object byte[] $Bytes
  $rng = [System.Security.Cryptography.RandomNumberGenerator]::Create()
  try { $rng.GetBytes($buffer) } finally { $rng.Dispose() }
  return ([System.BitConverter]::ToString($buffer)).Replace('-', '').ToLowerInvariant()
}

if (-not (Get-Command docker -ErrorAction SilentlyContinue)) {
  Write-Host 'Docker belum ditemukan. Install dan jalankan Docker Desktop dahulu.' -ForegroundColor Red
  exit 1
}
try { docker compose version | Out-Null } catch {
  Write-Host 'Docker Compose belum tersedia. Perbarui Docker Desktop.' -ForegroundColor Red
  exit 1
}

if (-not (Test-Path '.env')) {
  $dbRoot = New-HexSecret 32
  $dbPass = New-HexSecret 32
  $jwt = New-HexSecret 64
  $enc = New-HexSecret 32
  $lines = @(
    '# Generated locally by start-wistara-windows.ps1 — do not share or commit',
    'NODE_ENV=development',
    'APP_URL=http://localhost:8080',
    'CORS_ORIGIN=http://localhost:8080',
    'DB_NAME=coinvane',
    'DB_USER=coinvane',
    "DB_ROOT_PASSWORD=$dbRoot",
    "DB_PASSWORD=$dbPass",
    "JWT_SECRET=$jwt",
    "ENCRYPTION_KEY=$enc",
    'ALLOWED_EMAILS=admin@wistara.local',
    'DEV_LOGIN_EMAIL=admin@wistara.local',
    'GOOGLE_CLIENT_ID=',
    'VITE_GOOGLE_CLIENT_ID=',
    'GOOGLE_SSO_ENABLED=false',
    'MICROSOFT_CLIENT_ID=',
    'VITE_MICROSOFT_CLIENT_ID=',
    'MICROSOFT_SSO_ENABLED=false',
    'MICROSOFT_TENANT=common',
    'MICROSOFT_REDIRECT_URI=',
    'VITE_MICROSOFT_REDIRECT_URI=',
    'PLAID_ENABLED=false',
    'PLAID_CLIENT_ID=',
    'PLAID_SECRET=',
    'PLAID_ENV=sandbox',
    'PLAID_REDIRECT_URI=',
    'PLAID_WEBHOOK_URL=',
    'SYNC_INTERVAL_MINUTES=60',
    'SIGNUP_MODE=allowlist',
    'ONE_TIME_LINK_ENABLED=false',
    'ONE_TIME_LINK_STRICT_IP=true',
    'EMAIL_CONFIG=disabled',
    'SMTP_HOST=',
    'SMTP_PORT=587',
    'SMTP_USER=',
    'SMTP_PASS=',
    'SMTP_FROM=',
    'VAPID_PUBLIC_KEY=',
    'VAPID_PRIVATE_KEY=',
    'VAPID_SUBJECT=mailto:admin@wistara.local'
  )
  [System.IO.File]::WriteAllLines((Join-Path (Get-Location) '.env'), $lines, [System.Text.UTF8Encoding]::new($false))
  Write-Host 'File .env lokal berhasil dibuat dengan secret acak.' -ForegroundColor Green
} else {
  Write-Host '.env sudah ada — tidak ditimpa agar secret lama tetap aman.' -ForegroundColor Yellow
}

Write-Host 'Membangun dan menjalankan WISTARA FINANCE. Proses pertama dapat memakan waktu.' -ForegroundColor Cyan
docker compose up -d --build
if ($LASTEXITCODE -ne 0) { throw 'Docker Compose gagal membangun/menjalankan layanan.' }

Write-Host 'Menunggu API siap...' -ForegroundColor Cyan
$ready = $false
for ($i = 0; $i -lt 60; $i++) {
  try {
    $r = Invoke-RestMethod -Uri 'http://localhost:4000/api/health' -TimeoutSec 2
    if ($r.ok) { $ready = $true; break }
  } catch { Start-Sleep -Seconds 2 }
}
if (-not $ready) {
  Write-Host 'API belum siap. Periksa log dengan: docker compose logs --tail=100 backend' -ForegroundColor Red
  exit 1
}

Write-Host 'Menjalankan migrasi database...' -ForegroundColor Cyan
docker compose exec -T backend npm run migrate
if ($LASTEXITCODE -ne 0) { throw 'Migrasi database gagal. Jangan hapus volume database.' }

Write-Host ''
Write-Host 'WISTARA FINANCE siap dibuka: http://localhost:8080' -ForegroundColor Green
Write-Host 'Login lokal: admin@wistara.local (khusus localhost, bukan untuk server publik).' -ForegroundColor Yellow
Write-Host 'Untuk menghentikan: docker compose down. Jangan gunakan -v karena akan menghapus data database.' -ForegroundColor Yellow
Start-Process 'http://localhost:8080'
