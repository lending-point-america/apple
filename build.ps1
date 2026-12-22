$ErrorActionPreference = 'Stop'
Set-Location $PSScriptRoot
$html = Get-Content index.html -Raw -Encoding UTF8
if (Test-Path -LiteralPath logo/logo.jpg -PathType Leaf) {
  $data = [Convert]::ToBase64String([IO.File]::ReadAllBytes((Resolve-Path logo/logo.jpg).Path))
  $html = $html.Replace('logo/logo.jpg', 'data:image/jpeg;base64,' + $data)
} else {
  $html = $html -replace '<img src="logo/logo.jpg"[^>]*>', ''
}
$code = Get-Content Code.gs -Raw -Encoding UTF8
$start = $code.IndexOf("`nconst FORM_HTML = ")
if ($start -lt 0) { throw 'Missing FORM_HTML marker' }
Set-Content Code.gs ($code.Substring(0,$start) + "`nconst FORM_HTML = " + (ConvertTo-Json -InputObject $html -Compress) + ';') -Encoding UTF8
