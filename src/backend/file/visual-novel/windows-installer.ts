// Static script. All bundle paths and hashes are read as data from the manifest.
export const windowsInstaller = String.raw`[CmdletBinding(SupportsShouldProcess)]
param([Parameter(Mandatory)][string]$Game, [switch]$Restore)
$ErrorActionPreference = "Stop"
Set-StrictMode -Version Latest
$root = (Get-Item -LiteralPath $Game).FullName
function Get-VerifiedPath([string]$Base, [string]$Name) {
    if ($Name -notmatch '\.(int|arc|pfs(\.\d{3})?|xp3|pck|ttf|otf)$') { throw "Unsupported target $Name" }
    foreach ($part in $Name.Split('/')) {
        if (!$part -or $part -match '[\\:*?"<>|]|[. ]$') { throw "Invalid path $Name" }
        $Base = [IO.Path]::Combine($Base, $part)
        if ([IO.File]::GetAttributes($Base) -band [IO.FileAttributes]::ReparsePoint) { throw "Linked path $Base" }
    }
    return $Base
}
function Assert-Checksum([string]$File, [string]$Expected) {
    if ($Expected -notmatch '^[a-f0-9]{64}$' -or
        ([IO.File]::GetAttributes($File) -band [IO.FileAttributes]::ReparsePoint) -or
        (Get-FileHash -LiteralPath $File -Algorithm SHA256).Hash -ne $Expected) {
        throw "Checksum mismatch or linked file $File"
    }
}
function Restore-Original($Entry) {
    Assert-Checksum $Entry.Target $Entry.Hash
    Assert-Checksum $Entry.Backup $Entry.Original
    if (([IO.File]::GetAttributes($Entry.Record) -band [IO.FileAttributes]::ReparsePoint) -or
        [IO.File]::ReadAllText($Entry.Record) -cne $Entry.Receipt) { throw "Invalid installation record" }
    $saved = $Entry.Target + "." + [guid]::NewGuid().ToString("N") + ".tmp"
    [IO.File]::Replace($Entry.Backup, $Entry.Target, $saved)
    Assert-Checksum $Entry.Target $Entry.Original
    Assert-Checksum $saved $Entry.Hash
    Remove-Item -LiteralPath $saved
    Remove-Item -LiteralPath $Entry.Record
}
$seen = @{}
$rows = ConvertFrom-Json -InputObject ([IO.File]::ReadAllText([IO.Path]::Combine($PSScriptRoot,"lg-patch.json")))
$plan = @(foreach ($row in $rows) {
    $target = Get-VerifiedPath $root $row.file
    if ($seen.ContainsKey($target)) { throw "Duplicate target $target" }
    $seen[$target] = $true
    $entry = [pscustomobject]@{
        Target=$target; Backup="$target.lg-backup"; Record="$target.lg-installed"
        Original=$row.original; Hash=$row.hash; Receipt=($row.original + " " + $row.hash)
        Patch=(Get-VerifiedPath $PSScriptRoot $row.file)
    }
    if ($Restore) {
        Assert-Checksum $target $entry.Hash
        Assert-Checksum $entry.Backup $entry.Original
        if (([IO.File]::GetAttributes($entry.Record) -band [IO.FileAttributes]::ReparsePoint) -or
            [IO.File]::ReadAllText($entry.Record) -cne $entry.Receipt) { throw "Invalid installation record" }
    } else {
        Assert-Checksum $target $entry.Original
        Assert-Checksum $entry.Patch $entry.Hash
        if ((Test-Path -LiteralPath $entry.Backup) -or (Test-Path -LiteralPath $entry.Record)) { throw "Existing backup for $target" }
    }
    $entry
})
if (!$plan.Count) { return }
$action = if ($Restore) { "Restore" } else { "Install" }
if (!$PSCmdlet.ShouldProcess($root, "$action $($plan.Count) files")) { return }
$done = [Collections.Stack]::new()
try {
    foreach ($entry in $plan) {
        if ($Restore) { Restore-Original $entry; continue }
        $temp = $entry.Target + "." + [guid]::NewGuid().ToString("N") + ".tmp"
        [IO.File]::Copy($entry.Patch, $temp, $false)
        try {
            Assert-Checksum $temp $entry.Hash
            Assert-Checksum $entry.Target $entry.Original
            $stream = [IO.File]::Open($entry.Record, [IO.FileMode]::CreateNew)
            try {
                $bytes = [Text.Encoding]::ASCII.GetBytes($entry.Receipt)
                $stream.Write($bytes,0,$bytes.Length)
            } finally { $stream.Dispose() }
            try {
                [IO.File]::Copy($entry.Target, $entry.Backup, $false)
                try {
                    Assert-Checksum $entry.Backup $entry.Original
                    Assert-Checksum $entry.Target $entry.Original
                    $discard = $temp + ".old"
                    [IO.File]::Replace($temp, $entry.Target, $discard)
                } catch {
                    Assert-Checksum $entry.Backup $entry.Original
                    Remove-Item -LiteralPath $entry.Backup
                    throw
                }
            } catch {
                Remove-Item -LiteralPath $entry.Record
                throw
            }
            $done.Push($entry)
            Assert-Checksum $discard $entry.Original
            Remove-Item -LiteralPath $discard
            Assert-Checksum $entry.Target $entry.Hash
        } finally {
            if (Test-Path -LiteralPath $temp) { Remove-Item -LiteralPath $temp }
        }
    }
} catch {
    while ($done.Count) {
        try { Restore-Original ($done.Pop()) } catch { Write-Warning $_.Exception.Message }
    }
    throw
}
Write-Output "$action completed ($($plan.Count) files)"
`;
