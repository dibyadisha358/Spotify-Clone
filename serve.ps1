$root = $PSScriptRoot
$port = 8766
$http = New-Object System.Net.HttpListener
$http.Prefixes.Add("http://127.0.0.1:$port/")
$http.Start()

$mimeTypes = @{
    ".html" = "text/html; charset=utf-8"
    ".css"  = "text/css; charset=utf-8"
    ".js"   = "application/javascript; charset=utf-8"
    ".mp3"  = "audio/mpeg"
    ".jpg"  = "image/jpeg"
    ".png"  = "image/png"
    ".gif"  = "image/gif"
}

Write-Host "Spotify Clone running at http://127.0.0.1:$port/"

while ($http.IsListening) {
    $context = $http.GetContext()
    try {
        $path = $context.Request.Url.LocalPath
        if ($path -eq "/") { $path = "/index.html" }

        $relativePath = $path.TrimStart("/").Replace("/", [IO.Path]::DirectorySeparatorChar)
        $file = Join-Path $root $relativePath

        if (Test-Path $file -PathType Leaf) {
            $bytes = [System.IO.File]::ReadAllBytes($file)
            $ext = [System.IO.Path]::GetExtension($file).ToLower()
            $context.Response.ContentType = $mimeTypes[$ext]
            if (-not $context.Response.ContentType) {
                $context.Response.ContentType = "application/octet-stream"
            }
            $context.Response.ContentLength64 = $bytes.Length
            $context.Response.OutputStream.Write($bytes, 0, $bytes.Length)
        } else {
            $context.Response.StatusCode = 404
        }
    } catch {
        Write-Host "Request error: $_"
    } finally {
        try { $context.Response.Close() } catch {}
    }
}
