$ErrorActionPreference = "Stop"

$sources = @{
  ptBR = "https://raw.githubusercontent.com/hermitdave/FrequencyWords/master/content/2018/pt/pt_50k.txt"
  enUS = "https://raw.githubusercontent.com/hermitdave/FrequencyWords/master/content/2018/en/en_50k.txt"
  esES = "https://raw.githubusercontent.com/hermitdave/FrequencyWords/master/content/2018/es/es_50k.txt"
}

function Get-CleanWords {
  param(
    [string]$Uri
  )

  $content = (Invoke-WebRequest -UseBasicParsing $Uri).Content
  $rawWords = $content -split "`n"
  $seen = [System.Collections.Generic.HashSet[string]]::new()
  $cleanWords = [System.Collections.Generic.List[string]]::new()

  foreach ($line in $rawWords) {
    $word = ($line.Trim() -split "\s+")[0].ToUpperInvariant()
    if (-not $word) { continue }
    if ($word.Length -lt 4 -or $word.Length -gt 12) { continue }
    if ($word -notmatch '^\p{L}+$') { continue }
    if ($seen.Add($word)) {
      $cleanWords.Add($word)
    }
    if ($cleanWords.Count -ge 3600) {
      break
    }
  }

  if ($cleanWords.Count -lt 3600) {
    throw "Nao foi possivel coletar 3600 palavras para $Uri"
  }

  return $cleanWords
}

$database = [ordered]@{}
foreach ($key in $sources.Keys) {
  $database[$key] = @(Get-CleanWords -Uri $sources[$key])
}

$json = $database | ConvertTo-Json -Depth 3 -Compress
$output = "const WORD_DATABASE = $json;"
Set-Content -Path (Join-Path $PSScriptRoot "words.js") -Value $output -Encoding UTF8
