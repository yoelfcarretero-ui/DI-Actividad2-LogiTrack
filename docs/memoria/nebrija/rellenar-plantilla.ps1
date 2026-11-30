param(
  [string]$Root = (Resolve-Path "$PSScriptRoot\..\..\.."),
  [string]$Tutor = ""
)
# Rellena la plantilla oficial Nebrija con las secciones HTML generadas por build-secciones.mjs,
# crea el índice paginado y exporta docs/DI_P1_CarreteroYoel.pdf (requiere Microsoft Word).
$ErrorActionPreference = 'Stop'
$tpl  = Join-Path $Root 'docs\memoria\nebrija\plantilla-nebrija.docx'
$sec  = Join-Path $Root 'docs\memoria\nebrija\secciones'
$docx = Join-Path $Root 'docs\memoria\DI_P1_CarreteroYoel.docx'
$pdf  = Join-Path $Root 'docs\DI_P1_CarreteroYoel.pdf'
Copy-Item $tpl $docx -Force

$word = New-Object -ComObject Word.Application
$word.Visible = $false
$word.DisplayAlerts = 0
try {
  $doc = $word.Documents.Open($docx, $false, $false)

  # --- utilidades -----------------------------------------------------------
  $sw = [Diagnostics.Stopwatch]::StartNew()
  function Log([string]$m) { Write-Output ('{0,6:N1}s  {1}' -f $sw.Elapsed.TotalSeconds, $m) }
  function Find-Para([string]$startsWith) {
    # Búsqueda nativa de Word (rápida); primera aparición, distinguiendo mayúsculas
    $r = $doc.Content
    $f = $r.Find
    $f.ClearFormatting()
    if ($f.Execute($startsWith, $true, $false, $false, $false, $false, $true, 0)) { return $r.Paragraphs.Item(1) }
    throw "No encontrado: $startsWith"
  }
  function Replace-Text($para, [string]$text) {
    $r = $para.Range
    [void]$r.MoveEnd(1, -1)          # sin la marca de párrafo
    $r.Text = $text
  }
  function Insert-Html($para, [string]$name) {
    $r = $para.Range
    $r.InsertParagraphAfter()
    $np = $r.Paragraphs.Last
    $np.Range.ListFormat.RemoveNumbers()
    $np.Style = $doc.Styles.Item(-1)  # Normal
    $np.Range.Font.Reset()
    $np.Range.ParagraphFormat.Reset()
    $np.PageBreakBefore = $false
    $ins = $np.Range
    $ins.Collapse(1)
    $ins.InsertFile((Join-Path $sec "$name.html"), '', $false, $false, $false)
  }
  function Mark-Heading($para, [int]$level, [bool]$newPage) {
    $para.OutlineLevel = $level
    $para.PageBreakBefore = $newPage
    $para.KeepWithNext = $true
  }

  # --- limpieza de la plantilla ---------------------------------------------
  foreach ($sct in $doc.Sections) { $sct.PageSetup.TopMargin = 96 }   # 96 pt: el contenido empieza bajo el logo
  # Normal sin nivel de esquema (en la plantilla es nivel 1 y rompería el índice)
  $doc.Styles.Item(-1).ParagraphFormat.OutlineLevel = 10
  # Los saltos manuales van al final de cada título: se sustituyen por "salto de página antes"
  $f = $doc.Content.Find
  [void]$f.Execute('^m', $false, $false, $false, $false, $false, $true, 1, $false, '', 2)

  # Apartado 9 (opcional) fuera
  $p9 = Find-Para '9. OTROS PUNTOS'
  $doc.Range($p9.Range.Start, $doc.Content.End).Delete() | Out-Null
  # Notas de ayuda de la plantilla
  (Find-Para '(No son obligatorios').Range.Delete() | Out-Null

  # --- secciones (de abajo arriba para no desplazar posiciones) -------------
  $p = Find-Para '8. ANEXOS';                      Mark-Heading $p 1 $true;  Insert-Html $p 'anexos'
  $p = Find-Para '7. BIBLIOGRAF';                  Mark-Heading $p 1 $true;  Insert-Html $p 'bibliografia'
  $p = Find-Para '6. L';                           Mark-Heading $p 1 $true;  Insert-Html $p 'lineas-futuras'
  $p = Find-Para '5. CONCLUSIONES';                Mark-Heading $p 1 $true;  Insert-Html $p 'conclusiones'
  $p = Find-Para 'Resultados y an';                Replace-Text $p 'Resultados y análisis'; Mark-Heading $p 2 $true;  Insert-Html $p 'resultados'
  $p = Find-Para 'Materiales y m';                 Replace-Text $p 'Materiales y métodos';  Mark-Heading $p 2 $false; Insert-Html $p 'materiales'
  $p = Find-Para 'FUNDAMENTACI';                   Replace-Text $p 'Fundamentación teórica'; Mark-Heading $p 2 $false; Insert-Html $p 'fundamentacion'
  $p = Find-Para '4. DESARROLLO';                  Mark-Heading $p 1 $true
  $p = Find-Para 'OBJETIVOS ESPEC';                Mark-Heading $p 2 $false; Insert-Html $p 'objetivos-especificos'
  $p = Find-Para 'OBJETIVO GENERAL';               Mark-Heading $p 2 $false; Insert-Html $p 'objetivo-general'
  $p = Find-Para 'OBJETIVOS';                      Mark-Heading $p 1 $true
  $p = Find-Para 'INTRODUCCI';                     Mark-Heading $p 1 $true;  Insert-Html $p 'introduccion'
  $p = Find-Para 'JUSTIFICACI';                    Mark-Heading $p 1 $true;  Insert-Html $p 'justificacion'
  Log 'secciones insertadas'

  # --- índice paginado --------------------------------------------------------
  $pi = Find-Para 'ÍNDICE PAGINADO'
  Replace-Text $pi 'ÍNDICE'
  $pi.PageBreakBefore = $true
  $r = $pi.Range; $r.InsertParagraphAfter(); $tp = $r.Paragraphs.Last
  $tp.Style = $doc.Styles.Item(-1); $tp.Range.Font.Reset(); $tp.Range.ParagraphFormat.Reset(); $tp.PageBreakBefore = $false
  $tr = $tp.Range; $tr.Collapse(1)
  # Add(Range, UseHeadingStyles, Upper, Lower, UseFields, TableID, RightAlign, IncludePages, AddedStyles, Hyperlinks, HideInWeb, UseOutlineLevels)
  $toc = $doc.TablesOfContents.Add($tr, $true, 1, 3, $false, '', $true, $true, '', $true, $true, $true)
  foreach ($s in -20, -21, -22) { $st = $doc.Styles.Item($s); $st.Font.Name = 'Calibri'; $st.Font.Size = 11; $st.Font.Bold = ($s -eq -20) }
  Log 'índice creado'

  # --- portada ---------------------------------------------------------------
  Replace-Text (Find-Para 'PORTADA') ' '
  Replace-Text (Find-Para 'TÍTULO DEL PROYECTO') 'LogiTrack Express: interfaces híbridas reactivas y accesibles con Ionic & Angular'
  Replace-Text (Find-Para '(Subtítulo') 'Actividad 2 · Desarrollo de Interfaces (0488) · 2º DAM'
  $pa = Find-Para 'ABSTRACT'
  $r = $pa.Range; $r.InsertParagraphAfter(); $ap = $r.Paragraphs.Last
  $ap.Range.Text = [IO.File]::ReadAllText((Join-Path $sec 'abstract.txt'), [Text.Encoding]::UTF8)
  $ap.Range.Font.Name = 'Calibri'; $ap.Range.Font.Size = 9.5; $ap.Range.Font.Bold = $false
  $ap.Alignment = 3  # justificado
  $ap.SpaceAfter = 6
  # Quitar párrafos vacíos entre el abstract y los datos del alumno (dejar uno)
  $nx = $ap.Next(1); $kept = 0
  while ($nx -ne $null -and $nx.Range.Text.Trim([char]13, ' ', [char]160) -eq '') {
    $after = $nx.Next(1)
    if ($kept -lt 1) { $kept++ } else { $nx.Range.Delete() | Out-Null }
    $nx = $after
  }
  $pn = Find-Para 'Nombre del alumno'; $r = $pn.Range; [void]$r.MoveEnd(1, -1); $r.InsertAfter(' Yoel Carretero')
  $pc = Find-Para 'Curso acad';        $r = $pc.Range; [void]$r.MoveEnd(1, -1); $r.InsertAfter(' 2026/2027 · 2º DAM')
  if ($Tutor) { $pt = Find-Para 'Tutora/Tutor'; $r = $pt.Range; [void]$r.MoveEnd(1, -1); $r.InsertAfter($Tutor) }
  # Si los datos del alumno no caben en la portada, quitar líneas en blanco por encima del título
  $guard = 0
  while ((Find-Para 'Tutora/Tutor').Range.Information(3) -gt 1 -and $guard -lt 15) {
    $prev = (Find-Para 'LogiTrack Express: interfaces').Previous(1)
    if ($prev -eq $null -or $prev.Range.Text.Trim([char]13, ' ', [char]160) -ne '') { break }
    $prev.Range.Delete() | Out-Null
    $guard++
  }
  # Párrafos vacíos entre la portada y el índice (generan una página en blanco)
  $nx = (Find-Para 'Tutora/Tutor').Next(1); $del = 0
  while ($nx -ne $null -and $nx.Range.Text.Trim([char]13, [char]12, ' ', [char]160) -eq '' -and $del -lt 40) {
    $after = $nx.Next(1); $nx.Range.Delete() | Out-Null; $nx = $after; $del++
  }
  Log "portada (líneas en blanco quitadas: $guard arriba, $del abajo)"

  # --- imágenes: incrustar (no enlazar) ---------------------------------------
  # Recorrido por índice: BreakLink sustituye la imagen y un foreach sobre la colección no termina nunca.
  $n = $doc.InlineShapes.Count; $linked = 0
  for ($i = 1; $i -le $n; $i++) {
    $s = $doc.InlineShapes.Item($i)
    if ($s.Type -eq 4) { $s.LinkFormat.SavePictureWithDocument = $true; $s.LinkFormat.BreakLink(); $linked++ }
  }
  Log "imágenes incrustadas: $linked de $n"

  # Las tablas importadas de HTML no se pueden partir entre páginas: un bloque de código más alto que
  # una página deja a Word paginando sin fin. Se permite partir filas y se quita "conservar con el siguiente".
  $nt = $doc.Tables.Count
  for ($i = 1; $i -le $nt; $i++) {
    $t = $doc.Tables.Item($i)
    $t.Rows.AllowBreakAcrossPages = $true
    $t.Range.ParagraphFormat.KeepWithNext = $false
    $t.Range.ParagraphFormat.KeepTogether = $false
    $t.Range.ParagraphFormat.Alignment = 0
  }
  Log "tablas ajustadas: $nt"
  $doc.Repaginate(); Log 'paginado'
  $doc.TablesOfContents.Item(1).Update(); Log 'índice'
  $doc.Save(); Log 'guardado .docx'
  $doc.Close($false)
} catch {
  Write-Output ('ERROR línea ' + $_.InvocationInfo.ScriptLineNumber + ': ' + $_.InvocationInfo.Line.Trim() + ' -> ' + $_)
  throw
} finally {
  $word.Quit()
  [void][System.Runtime.InteropServices.Marshal]::ReleaseComObject($word)
}
# Exportación en una sesión de Word nueva (exportar en la misma sesión se queda colgado)
& (Join-Path $PSScriptRoot 'exportar-pdf.ps1') -Docx $docx -Pdf $pdf
