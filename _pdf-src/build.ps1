# Regenerates the site's PDFs from the HTML sources in this folder.
# Edit the .html files (or pdf.css), then run:
#   powershell -ExecutionPolicy Bypass -File _pdf-src\build.ps1
# Requires Microsoft Edge or Google Chrome. Folders starting with "_" are not
# published to the website (they are still visible to anyone who can view the
# GitHub repository). Each document is designed to fit on one page; the build
# warns and exits with an error if one runs over.

$ErrorActionPreference = 'Stop'
$src  = $PSScriptRoot
$root = Split-Path $src -Parent

$browser = @(
    "${env:ProgramFiles(x86)}\Microsoft\Edge\Application\msedge.exe",
    "$env:ProgramFiles\Microsoft\Edge\Application\msedge.exe",
    "$env:ProgramFiles\Google\Chrome\Application\chrome.exe",
    "$env:LOCALAPPDATA\Google\Chrome\Application\chrome.exe"
) | Where-Object { $_ -and (Test-Path $_) } | Select-Object -First 1
if (-not $browser) { throw 'Microsoft Edge or Google Chrome is required to build the PDFs.' }

# Separate browser profile so the build works even while the browser is open.
$userData = Join-Path $env:TEMP 'qc-pdf-build'

# Source page -> published PDF (paths linked from index.html).
$docs = [ordered]@{
    'order-form.html'  = 'order-form.pdf'
    'information.html' = 'information.pdf'
    'resume.html'      = 'ajh-resume-2025b.pdf'
}

$problems = @()
foreach ($page in $docs.Keys) {
    $in  = Join-Path $src $page
    $out = Join-Path $root $docs[$page]
    $url = ([Uri]$in).AbsoluteUri
    $started = Get-Date
    # The browser logs harmless noise to stderr; don't let that stop the build.
    # Piping to Out-Null makes PowerShell wait for the browser to finish.
    $ErrorActionPreference = 'Continue'
    & $browser --headless=new --disable-gpu --no-first-run --no-default-browser-check `
        --no-pdf-header-footer --user-data-dir="$userData" `
        --print-to-pdf="$out" $url 2>&1 | Out-Null
    $ErrorActionPreference = 'Stop'
    if (-not (Test-Path $out) -or (Get-Item $out).LastWriteTime -lt $started.AddSeconds(-2)) {
        throw "Failed to build $($docs[$page])"
    }
    # Count page objects (Latin-1 keeps the PDF's bytes intact as text).
    $pdf   = [IO.File]::ReadAllText($out, [Text.Encoding]::GetEncoding(28591))
    $pages = [regex]::Matches($pdf, '/Type\s*/Page[^s]').Count
    if ($pages -ne 1) { $problems += "$($docs[$page]) has $pages pages; it is designed to fit on 1." }
    Write-Host ("{0,-17} -> {1} ({2} page{3})" -f $page, $docs[$page], $pages, $(if ($pages -eq 1) { '' } else { 's' }))
}
if ($problems) {
    $problems | ForEach-Object { Write-Warning $_ }
    exit 1
}
