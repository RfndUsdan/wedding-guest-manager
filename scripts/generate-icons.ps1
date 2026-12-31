# Run from the project root on Windows to regenerate the PWA icons.
Add-Type -AssemblyName System.Drawing
$output = Join-Path $PSScriptRoot '..\public\icons'
New-Item -ItemType Directory -Force -Path $output | Out-Null
foreach ($icon in @(@{Size=192;Name='icon-192.png'},@{Size=512;Name='icon-512.png'},@{Size=512;Name='icon-maskable-512.png'},@{Size=180;Name='apple-touch-icon.png'})) {
  $bitmap = New-Object System.Drawing.Bitmap($icon.Size, $icon.Size)
  $graphics = [System.Drawing.Graphics]::FromImage($bitmap)
  $graphics.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::AntiAlias
  $graphics.Clear([System.Drawing.ColorTranslator]::FromHtml('#285842'))
  $graphics.ScaleTransform($icon.Size / 512.0, $icon.Size / 512.0)
  $path = New-Object System.Drawing.Drawing2D.GraphicsPath
  $path.AddLine(256,358,145,250)
  $path.AddBezier(145,250,72,177,179,94,256,185)
  $path.AddBezier(256,185,333,94,440,177,367,250)
  $path.AddLine(367,250,256,358)
  $path.CloseFigure()
  $brush = New-Object System.Drawing.SolidBrush([System.Drawing.ColorTranslator]::FromHtml('#f5f6f3'))
  $graphics.FillPath($brush,$path)
  $bitmap.Save((Join-Path $output $icon.Name),[System.Drawing.Imaging.ImageFormat]::Png)
  $brush.Dispose()
  $path.Dispose()
  $graphics.Dispose()
  $bitmap.Dispose()
}
