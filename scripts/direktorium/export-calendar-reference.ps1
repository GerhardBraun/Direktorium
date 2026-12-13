# Referenz für das Tagesgerüst: die VBA-Funktionen lk(), Woche() und Psalt()
# aus Direktorium.xlsm für jeden Tag eines Zeitraums
#
# Öffnet eine KOPIE der Arbeitsmappe in einer unsichtbaren Excel-Instanz, fügt ein
# Hilfsblatt ein, schreibt in Spalte A die Daten und lässt die Funktionen rechnen.
# Das Original wird nicht verändert.
#
# Aufruf (PowerShell):
#   .\scripts\direktorium\export-calendar-reference.ps1                    # 2000-2060
#   .\scripts\direktorium\export-calendar-reference.ps1 -From 1990 -To 2100
#
# Ergebnis: scripts\direktorium\reference\calendar.json
#   { from, to, exported, source, rows: [[Datum (Excel-Seriennummer), lk, Woche, Psalt], ...] }

param(
    [int]$From = 2000,
    [int]$To = 2060,
    [string]$Source = 'C:\Direktorium\Direktorium.xlsm',
    [string]$OutFile = (Join-Path $PSScriptRoot 'reference\calendar.json')
)

$ErrorActionPreference = 'Stop'

$first = [datetime]::new($From, 1, 1)
$last = [datetime]::new($To, 12, 31)
$n = ($last - $first).Days + 1
$serial0 = $first.ToOADate()   # Excel-Seriennummer des ersten Tages

$copy = Join-Path $env:TEMP ("Direktorium_cal_{0}.xlsm" -f (Get-Date -Format 'yyyyMMdd_HHmmss'))
Copy-Item -LiteralPath $Source -Destination $copy

$xl = $null
$wb = $null
try {
    $xl = New-Object -ComObject Excel.Application
    $xl.Visible = $false
    $xl.DisplayAlerts = $false
    $xl.ScreenUpdating = $false
    $xl.EnableEvents = $false
    $xl.AutomationSecurity = 1   # Makros zulassen (lk, Woche, Psalt sind VBA-Funktionen)

    $wb = $xl.Workbooks.Open($copy, 0, $false)
    $xl.Calculation = -4135      # xlCalculationManual: nur das Hilfsblatt rechnen
    $ws = $wb.Worksheets.Add()

    # Spalte A: Datumswerte als Seriennummern
    $dates = New-Object 'object[,]' $n, 1
    for ($i = 0; $i -lt $n; $i++) { $dates[$i, 0] = $serial0 + $i }
    $ws.Range($ws.Cells.Item(1, 1), $ws.Cells.Item($n, 1)).Value2 = $dates

    # Spalten B-D: Formeln (relative Bezüge, Excel passt sie zeilenweise an)
    $ws.Range($ws.Cells.Item(1, 2), $ws.Cells.Item($n, 2)).Formula = '=lk(A1)'
    $ws.Range($ws.Cells.Item(1, 3), $ws.Cells.Item($n, 3)).Formula = '=Woche(A1)'
    $ws.Range($ws.Cells.Item(1, 4), $ws.Cells.Item($n, 4)).Formula = '=Psalt(A1,0)'

    $sw = [Diagnostics.Stopwatch]::StartNew()
    $ws.Calculate()
    Write-Host ("{0} Tage berechnet in {1:N0} s" -f $n, $sw.Elapsed.TotalSeconds)

    $values = $ws.Range($ws.Cells.Item(1, 1), $ws.Cells.Item($n, 4)).Value2
    $rows = New-Object System.Collections.Generic.List[object]
    for ($r = 1; $r -le $n; $r++) {
        $row = New-Object object[] 4
        for ($c = 1; $c -le 4; $c++) {
            $v = $values[$r, $c]
            if ($v -is [int] -and $v -lt -2146820000) { $v = "#ERR:$v" }
            $row[$c - 1] = $v
        }
        $rows.Add($row)
    }

    $doc = [ordered]@{
        from     = $From
        to       = $To
        exported = (Get-Date).ToString('s')
        source   = $Source
        rows     = $rows
    }
    New-Item -ItemType Directory -Force -Path (Split-Path $OutFile) | Out-Null
    $json = ConvertTo-Json -InputObject $doc -Depth 3 -Compress
    [IO.File]::WriteAllText($OutFile, $json, (New-Object System.Text.UTF8Encoding $false))
    Write-Host "Fertig: $OutFile"
}
finally {
    if ($wb) { $wb.Close($false) }
    if ($xl) { $xl.Quit() }
    foreach ($o in @($ws, $wb, $xl)) {
        if ($o) { [void][Runtime.InteropServices.Marshal]::ReleaseComObject($o) }
    }
    [GC]::Collect()
    [GC]::WaitForPendingFinalizers()
    Remove-Item -LiteralPath $copy -ErrorAction SilentlyContinue
}
