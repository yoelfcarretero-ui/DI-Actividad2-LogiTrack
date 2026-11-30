param(
  [string]$Docx = (Join-Path $PSScriptRoot '..\DI_P1_CarreteroYoel.docx'),
  [string]$Pdf = (Join-Path $PSScriptRoot '..\..\DI_P1_CarreteroYoel.pdf')
)
# Exporta el .docx ya relleno a PDF con Word (SaveAs2, formato 17 = PDF).
$Docx = (Resolve-Path $Docx).Path
$Pdf = [IO.Path]::GetFullPath($Pdf)
$word = New-Object -ComObject Word.Application
$word.Visible = $false
$word.DisplayAlerts = 0
try {
  $doc = $word.Documents.Open($Docx, $false, $true)
  $doc.SaveAs2([ref]$Pdf, [ref]17)
  'pages=' + $doc.ComputeStatistics(2)
  $doc.Close($false)
} finally {
  $word.Quit()
  [void][System.Runtime.InteropServices.Marshal]::ReleaseComObject($word)
}
