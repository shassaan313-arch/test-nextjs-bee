# Downloads the photos listed in scripts/photos.json into public/images,
# one file per width: public/images/{name}-{width}.webp
$ErrorActionPreference = "Stop"
$ProgressPreference = "SilentlyContinue"
$root = Split-Path $PSScriptRoot -Parent
$cfg = Get-Content (Join-Path $PSScriptRoot "photos.json") -Raw | ConvertFrom-Json
$out = Join-Path $root "public\images"
New-Item -ItemType Directory -Force $out | Out-Null
foreach ($p in $cfg.photos.PSObject.Properties) {
  foreach ($w in $cfg.widths) {
    $file = Join-Path $out "$($p.Name)-$w.webp"
    if (Test-Path $file) { continue }
    $url = "https://images.unsplash.com/photo-$($p.Value)?w=$w&q=72&fm=webp"
    Invoke-WebRequest $url -OutFile $file -UseBasicParsing -TimeoutSec 60
  }
  "ok $($p.Name)"
}
