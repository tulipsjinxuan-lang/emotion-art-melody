param(
    [int]$Port = 8765
)

$Root = $PSScriptRoot
$Prefix = "http://localhost:$Port/"
$WallFile = Join-Path $Root "wall-data.json"

if (-not (Test-Path $WallFile)) {
    $DefaultWall = @(
        @{
            id = "demo-joy-1"
            author = "晨曦微风"
            wallGroup = "joy"
            emotion = "joy"
            emotionLabel = "开心"
            accent = "#ffbe55"
            tplName = "落日山谷"
            sentence = "清晨的阳光洒在窗台上，微风轻拂，今天一切都太美好了，忍不住想笑！"
            reason = "完成了期待已久的小项目，窗外正好出了大太阳，奖励自己一杯冰拿铁！"
            likes = 5
            time = "精选示范"
            thumb = ""
        },
        @{
            id = "demo-sad-1"
            author = "林间听雨"
            wallGroup = "other"
            emotion = "sad"
            emotionLabel = "忧伤"
            accent = "#6ca0ff"
            tplName = "雨中街道"
            sentence = "窗外下着细雨，空荡荡的房间里只剩下回忆，心里说不出的失落与孤单……"
            reason = "刚搬到新城市，雨天一个人待在房间里，突然很想念家里的热汤和老朋友。"
            likes = 3
            time = "精选示范"
            thumb = ""
        }
    )
    $DefaultWall | ConvertTo-Json -Depth 5 | Set-Content -Path $WallFile -Encoding UTF8
}

$Listener = New-Object System.Net.HttpListener
$Listener.Prefixes.Add($Prefix)
$Listener.Start()

Write-Host "Server running at $Prefix"
Write-Host "Serving directory: $Root"

$MimeTypes = @{
    ".html" = "text/html; charset=utf-8"
    ".css"  = "text/css; charset=utf-8"
    ".js"   = "application/javascript; charset=utf-8"
    ".json" = "application/json; charset=utf-8"
    ".png"  = "image/png"
    ".jpg"  = "image/jpeg"
    ".svg"  = "image/svg+xml"
    ".ico"  = "image/x-icon"
    ".mp3"  = "audio/mpeg"
    ".m4a"  = "audio/mp4"
    ".wav"  = "audio/wav"
    ".ogg"  = "audio/ogg"
}

function Send-Json($Response, $Obj, [int]$Status = 200) {
    $Json = $Obj | ConvertTo-Json -Depth 6
    if (-not $Json) { $Json = "[]" }
    $Bytes = [System.Text.Encoding]::UTF8.GetBytes($Json)
    $Response.ContentType = "application/json; charset=utf-8"
    $Response.ContentLength64 = $Bytes.Length
    $Response.StatusCode = $Status
    $Response.OutputStream.Write($Bytes, 0, $Bytes.Length)
}

function Read-WallList() {
    try {
        $Raw = Get-Content -Path $WallFile -Raw -Encoding UTF8
        if ([string]::IsNullOrWhiteSpace($Raw)) { return @() }
        $Parsed = $Raw | ConvertFrom-Json
        if ($Parsed -is [System.Array]) { return @($Parsed) }
        return @($Parsed)
    } catch {
        return @()
    }
}

try {
    while ($Listener.IsListening) {
        $Context = $Listener.GetContext()
        $Request = $Context.Request
        $Response = $Context.Response

        try {
            $Response.Headers.Add("Access-Control-Allow-Origin", "*")
            $Response.Headers.Add("Access-Control-Allow-Methods", "GET, POST, OPTIONS")
            $Response.Headers.Add("Access-Control-Allow-Headers", "Content-Type, Range")

            if ($Request.HttpMethod -eq "OPTIONS") {
                $Response.StatusCode = 204
                $Response.Close()
                continue
            }

            $Path = $Request.Url.AbsolutePath

            if ($Path -eq "/api/wall" -and $Request.HttpMethod -eq "GET") {
                $List = Read-WallList
                Send-Json $Response @{ items = $List } 200
                $Response.Close()
                continue
            }

            if ($Path -eq "/api/wall" -and $Request.HttpMethod -eq "POST") {
                $Reader = New-Object System.IO.StreamReader($Request.InputStream, [System.Text.Encoding]::UTF8)
                $Body = $Reader.ReadToEnd()
                $Item = $Body | ConvertFrom-Json
                $List = New-Object System.Collections.ArrayList
                [void]$List.Add($Item)
                foreach ($Existing in (Read-WallList)) {
                    if ($List.Count -lt 60) { [void]$List.Add($Existing) }
                }
                ConvertTo-Json -InputObject $List.ToArray() -Depth 6 | Set-Content -Path $WallFile -Encoding UTF8
                Send-Json $Response @{ ok = $true; items = $List.ToArray() } 200
                $Response.Close()
                continue
            }

            if ($Path -eq "/api/wall/like" -and $Request.HttpMethod -eq "POST") {
                $Reader = New-Object System.IO.StreamReader($Request.InputStream, [System.Text.Encoding]::UTF8)
                $Body = $Reader.ReadToEnd()
                $Payload = $Body | ConvertFrom-Json
                $TargetId = $Payload.id
                $Arr = @(Read-WallList)
                foreach ($It in $Arr) {
                    if ($It.id -eq $TargetId) { $It.likes = [int]$It.likes + 1 }
                }
                ConvertTo-Json -InputObject $Arr -Depth 6 | Set-Content -Path $WallFile -Encoding UTF8
                Send-Json $Response @{ ok = $true; items = $Arr } 200
                $Response.Close()
                continue
            }

            # 静态文件服务（完整支持音频 Range 206 分片，且捕获客户端断开异常永不崩溃）
            $RelPath = $Path.TrimStart('/')
            if ([string]::IsNullOrWhiteSpace($RelPath)) { $RelPath = "index.html" }

            $FilePath = Join-Path $Root $RelPath
            if ((Test-Path $FilePath) -and -not (Get-Item $FilePath).PSIsContainer) {
                $Ext = [System.IO.Path]::GetExtension($FilePath).ToLower()
                $ContentType = if ($MimeTypes.ContainsKey($Ext)) { $MimeTypes[$Ext] } else { "application/octet-stream" }
                $FileInfo = Get-Item $FilePath
                $TotalLen = $FileInfo.Length

                $Response.ContentType = $ContentType
                $Response.Headers.Add("Accept-Ranges", "bytes")

                $RangeHeader = $Request.Headers["Range"]
                if ($RangeHeader -and $RangeHeader -match "bytes=(\d*)-(\d*)") {
                    $Start = if ($Matches[1]) { [long]$Matches[1] } else { 0 }
                    $End = if ($Matches[2]) { [long]$Matches[2] } else { $TotalLen - 1 }
                    if ($End -ge $TotalLen) { $End = $TotalLen - 1 }
                    $ChunkLen = $End - $Start + 1

                    $Response.StatusCode = 206
                    $Response.Headers.Add("Content-Range", "bytes $Start-$End/$TotalLen")
                    $Response.ContentLength64 = $ChunkLen

                    $Fs = [System.IO.File]::OpenRead($FilePath)
                    try {
                        $Fs.Seek($Start, [System.IO.SeekOrigin]::Begin) | Out-Null
                        $Buf = New-Object byte[] 65536
                        $Remaining = $ChunkLen
                        while ($Remaining -gt 0) {
                            $ToRead = [int][Math]::Min($Buf.Length, $Remaining)
                            $Read = $Fs.Read($Buf, 0, $ToRead)
                            if ($Read -le 0) { break }
                            $Response.OutputStream.Write($Buf, 0, $Read)
                            $Remaining -= $Read
                        }
                    } finally {
                        $Fs.Close()
                    }
                } else {
                    $Response.StatusCode = 200
                    $Response.ContentLength64 = $TotalLen
                    $Fs = [System.IO.File]::OpenRead($FilePath)
                    try {
                        $Fs.CopyTo($Response.OutputStream)
                    } finally {
                        $Fs.Close()
                    }
                }
            } else {
                $Response.StatusCode = 404
                $Msg = [System.Text.Encoding]::UTF8.GetBytes("404 Not Found")
                $Response.OutputStream.Write($Msg, 0, $Msg.Length)
            }
        } catch {
            # 客户端切歌中断连接时静默忽略，确保服务器永不退出
        } finally {
            try { $Response.Close() } catch {}
        }
    }
} finally {
    $Listener.Stop()
}
