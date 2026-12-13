[CmdletBinding()]
param(
  [string]$Owner = '',
  [string]$Repo = 'my-backgrounds'
)
$ErrorActionPreference = 'Stop'

function Read-Default([string]$Label, [string]$Default) {
  $value = Read-Host "$Label [$Default]"
  if ([string]::IsNullOrWhiteSpace($value)) { return $Default }
  return $value.Trim()
}
if (-not (Get-Command git -ErrorAction SilentlyContinue)) { throw 'Git is required. Install Git and try again.' }
$secure = Read-Host 'GitHub PAT (repo + workflow scopes; input hidden)' -AsSecureString
$pointer = [Runtime.InteropServices.Marshal]::SecureStringToBSTR($secure)
$token = [Runtime.InteropServices.Marshal]::PtrToStringBSTR($pointer)
$basic = [Convert]::ToBase64String([Text.Encoding]::ASCII.GetBytes("x-access-token:$token"))
$headers = @{ Authorization = "token $token"; Accept = 'application/vnd.github+json'; 'X-GitHub-Api-Version' = '2022-11-28' }
try {
  $user = Invoke-RestMethod -Headers $headers -Uri 'https://api.github.com/user'
  if ([string]::IsNullOrWhiteSpace($Owner)) { $Owner = Read-Default 'GitHub username or organization' $user.login }
  $Repo = Read-Default 'Repository name' $Repo
  if ($Owner -notmatch '^[A-Za-z0-9_.-]+$' -or $Repo -notmatch '^[A-Za-z0-9_.-]+$') { throw 'Owner and repository names may contain only letters, numbers, dots, underscores, and hyphens.' }

  if (-not (Test-Path .git)) { git init | Out-Host }
  git checkout -B main | Out-Host
  git add -A | Out-Host
  git diff --cached --quiet
  if ($LASTEXITCODE -ne 0) {
    git -c "user.name=$($user.login)" -c "user.email=$($user.login)@users.noreply.github.com" commit -m 'Initial image gallery' | Out-Host
  }

  $body = @{ name = $Repo; private = $false; auto_init = $false } | ConvertTo-Json
  if ($Owner -eq $user.login) {
    Invoke-RestMethod -Method Post -Headers $headers -Uri 'https://api.github.com/user/repos' -ContentType 'application/json' -Body $body | Out-Null
  } else {
    Invoke-RestMethod -Method Post -Headers $headers -Uri "https://api.github.com/orgs/$Owner/repos" -ContentType 'application/json' -Body $body | Out-Null
  }
  git remote remove origin 2>$null
  git remote add origin "https://github.com/$Owner/$Repo.git"
  git -c "http.extraHeader=Authorization: Basic $basic" push -u origin main | Out-Host
  if ($LASTEXITCODE -ne 0) { throw 'The git push failed.' }

  $pagesBody = @{ build_type = 'workflow' } | ConvertTo-Json
  try {
    Invoke-RestMethod -Method Post -Headers $headers -Uri "https://api.github.com/repos/$Owner/$Repo/pages" -ContentType 'application/json' -Body $pagesBody | Out-Null
  } catch {
    Invoke-RestMethod -Method Put -Headers $headers -Uri "https://api.github.com/repos/$Owner/$Repo/pages" -ContentType 'application/json' -Body $pagesBody | Out-Null
  }
  Write-Host ''
  Write-Host "Repository created: https://github.com/$Owner/$Repo"
  Write-Host "Pages is enabled. Your site will be at https://$Owner.github.io/$Repo/ after the Actions deployment."
} finally {
  $token = $null
  $basic = $null
  $headers = $null
  if ($pointer -ne [IntPtr]::Zero) { [Runtime.InteropServices.Marshal]::ZeroFreeBSTR($pointer) }
}
