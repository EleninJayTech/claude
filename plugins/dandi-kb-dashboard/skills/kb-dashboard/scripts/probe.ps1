# kb-dashboard probe (read-only). ASCII only. Windows PowerShell 5.1 compatible.
# Called by inventory.mjs with %SystemRoot%\System32\WindowsPowerShell\v1.0\powershell.exe on purpose:
# a check that depends on pwsh dies together with tasks whose pwsh path went missing.
# Output: one line, UTF-8 JSON encoded as Base64 (the console code page cannot break non-ASCII task names).
# Task arguments are never printed - only the script path after -File.
$ErrorActionPreference = 'SilentlyContinue'
$tasks = @(Get-ScheduledTask | Where-Object { $_.TaskPath -notlike '\Microsoft\*' } | ForEach-Object {
  $i = $_ | Get-ScheduledTaskInfo
  $a = $_.Actions | Select-Object -First 1
  $arg0 = "$($a.Arguments)"
  $file = ''
  if ($arg0 -match '-File\s+"([^"]+)"') { $file = $Matches[1] } elseif ($arg0 -match '-File\s+(\S+)') { $file = $Matches[1] }
  $rep = @($_.Triggers | ForEach-Object { "$($_.Repetition.Interval)" } | Where-Object { $_ }) | Select-Object -First 1
  $last = ''
  if ($i.LastRunTime -and $i.LastRunTime.Year -ge 2000) { $last = $i.LastRunTime.ToString('s') }
  $next = ''
  if ($i.NextRunTime) { $next = $i.NextRunTime.ToString('s') }
  [pscustomobject]@{
    path = "$($_.TaskPath)"; name = "$($_.TaskName)"; state = "$($_.State)"; author = "$($_.Author)"
    last = $last; next = $next
    result = [int64]$i.LastTaskResult
    exe = "$($a.Execute)"; file = $file
    triggers = @($_.Triggers | ForEach-Object { "$($_.CimClass.CimClassName)" })
    rep = "$rep"
  }
})
$envNames = @([Environment]::GetEnvironmentVariables('User').Keys | ForEach-Object { "$_" } | Sort-Object)
$run = @((Get-ItemProperty 'HKCU:\Software\Microsoft\Windows\CurrentVersion\Run').PSObject.Properties | Where-Object { $_.Name -notlike 'PS*' } | ForEach-Object { $_.Name })
$startup = @(Get-ChildItem "$env:APPDATA\Microsoft\Windows\Start Menu\Programs\Startup" | ForEach-Object { $_.Name })
$o = [pscustomobject]@{ host = $env:COMPUTERNAME; user = $env:USERNAME; tasks = $tasks; env = $envNames; run = $run; startup = $startup }
[Convert]::ToBase64String([Text.Encoding]::UTF8.GetBytes(($o | ConvertTo-Json -Depth 5 -Compress)))
