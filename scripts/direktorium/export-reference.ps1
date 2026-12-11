# Referenz-Export aus Direktorium.xlsm (Phase 0 des Direktorium-Generators)
#
# Öffnet eine KOPIE der Arbeitsmappe in einer unsichtbaren Excel-Instanz,
# setzt aktJahr (Ausgabe!A1) nacheinander auf die gewünschten Jahre,
# lässt vollständig neu berechnen und speichert die berechneten Werte
# der Blätter als JSON. Das Original wird nicht verändert.
#
# Aufruf (PowerShell):
#   .\scripts\direktorium\export-reference.ps1                      # Jahre 2025-2030
#   .\scripts\direktorium\export-reference.ps1 -Years 2027,2028
#
# Ergebnis: scripts\direktorium\reference\<Jahr>\<Blatt>.json
#   { sheet, year, exported, source, rows: [[Zelle, Zelle, ...], ...] }
#   Zeile 0 = Kopfzeile. Datumswerte bleiben Excel-Seriennummern (Tage seit 1899-12-30),
#   Fehlerwerte erscheinen als "#ERR:<Code>".

param(
    [int[]]$Years = @(2025, 2026, 2027, 2028, 2029, 2030),
    [string]$Source = 'C:\Direktorium\Direktorium.xlsm',
    [string[]]$Sheets = @('Ausgabe', 'Kombi', 'Kal', 'Kj'),
    [string]$OutDir = (Join-Path $PSScriptRoot 'reference')
)

$ErrorActionPreference = 'Stop'

function Convert-CellValue($v) {
    if ($null -eq $v) { return $null }
    # Excel-Fehlerwerte (#NV, #WERT! ...) kommen über COM als große negative Int32
    if ($v -is [int] -and $v -lt -2146820000) { return "#ERR:$v" }
    return $v
}

function Export-Sheet($ws, [int]$year, [string]$path) {
    $used = $ws.UsedRange
    # immer ab A1 lesen, damit Spaltenindizes den Excel-Spalten entsprechen
    $last = $used.Cells.Item($used.Rows.Count, $used.Columns.Count)
    $range = $ws.Range($ws.Cells.Item(1, 1), $last)
    $values = $range.Value2
    $nRows = $values.GetLength(0)
    $nCols = $values.GetLength(1)

    $rows = New-Object System.Collections.Generic.List[object]
    for ($r = 1; $r -le $nRows; $r++) {
        $row = New-Object object[] $nCols
        for ($c = 1; $c -le $nCols; $c++) {
            $row[$c - 1] = Convert-CellValue $values[$r, $c]
        }
        $rows.Add($row)
    }

    $doc = [ordered]@{
        sheet    = $ws.Name
        year     = $year
        exported = (Get-Date).ToString('s')
        source   = $Source
        rows     = $rows
    }
    $json = ConvertTo-Json -InputObject $doc -Depth 4 -Compress
    [IO.File]::WriteAllText($path, $json, (New-Object System.Text.UTF8Encoding $false))
    Write-Host ("  {0,-8} {1,4} Zeilen x {2,2} Spalten" -f $ws.Name, $nRows, $nCols)
}

$copy = Join-Path $env:TEMP ("Direktorium_ref_{0}.xlsm" -f (Get-Date -Format 'yyyyMMdd_HHmmss'))
Copy-Item -LiteralPath $Source -Destination $copy

$xl = $null
$wb = $null
try {
    $xl = New-Object -ComObject Excel.Application
    $xl.Visible = $false
    $xl.DisplayAlerts = $false
    $xl.ScreenUpdating = $false
    $xl.EnableEvents = $false
    # Makros zulassen: die Formeln benutzen VBA-Funktionen (convDruck, lk, Psalt ...)
    $xl.AutomationSecurity = 1   # msoAutomationSecurityLow

    # UpdateLinks = 0, ReadOnly = $false (Kopie)
    $wb = $xl.Workbooks.Open($copy, 0, $false)
    $ausgabe = $wb.Worksheets.Item('Ausgabe')
    $origYear = $ausgabe.Range('A1').Value2

    foreach ($year in $Years) {
        $sw = [Diagnostics.Stopwatch]::StartNew()
        Write-Host "Jahr ${year}: berechnen ..."
        $ausgabe.Range('A1').Value2 = $year
        $xl.CalculateFull()
        Write-Host ("  berechnet in {0:N0} s" -f $sw.Elapsed.TotalSeconds)

        $dir = Join-Path $OutDir $year
        New-Item -ItemType Directory -Force -Path $dir | Out-Null
        foreach ($name in $Sheets) {
            Export-Sheet $wb.Worksheets.Item($name) $year (Join-Path $dir "$name.json")
        }
    }
    Write-Host "Fertig. (aktJahr der Kopie war $origYear; Original unverändert)"
}
finally {
    if ($wb) { $wb.Close($false) }
    if ($xl) { $xl.Quit() }
    foreach ($o in @($wb, $xl)) {
        if ($o) { [void][Runtime.InteropServices.Marshal]::ReleaseComObject($o) }
    }
    [GC]::Collect()
    [GC]::WaitForPendingFinalizers()
    Remove-Item -LiteralPath $copy -ErrorAction SilentlyContinue
}
