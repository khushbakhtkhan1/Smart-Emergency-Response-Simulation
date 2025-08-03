$urls = @{
    "ambulance.jpg" = "https://images.unsplash.com/photo-1587745416684-47953f16f02f"
    "police.jpg" = "https://images.unsplash.com/photo-1566024286948-f19967f4c29e"
    "fire.jpg" = "https://images.unsplash.com/photo-1599171571332-f99900800491"
    "city.jpg" = "https://images.unsplash.com/photo-1477959858617-67f85cf4f1df"
    "control-room.jpg" = "https://images.unsplash.com/photo-1542744173-8e7e53415bb0"
}

$outputDir = "public\images"
if (-not (Test-Path $outputDir)) {
    New-Item -ItemType Directory -Path $outputDir
}

foreach ($file in $urls.Keys) {
    $url = $urls[$file]
    $outputPath = Join-Path $outputDir $file
    Write-Host "Downloading $file..."
    Invoke-WebRequest -Uri "$url`?w=1200&q=80" -OutFile $outputPath
}
