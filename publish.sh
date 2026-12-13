#!/usr/bin/env bash
set -euo pipefail

command -v git >/dev/null || { echo 'Git is required.' >&2; exit 1; }
command -v curl >/dev/null || { echo 'curl is required.' >&2; exit 1; }
command -v python3 >/dev/null || { echo 'python3 is required for GitHub API responses.' >&2; exit 1; }
read -r -p 'GitHub username or organization (blank for the token owner): ' OWNER
read -r -p 'Repository name [my-backgrounds]: ' REPO
REPO=${REPO:-my-backgrounds}
read -r -s -p 'GitHub PAT (repo + workflow scopes; input hidden): ' TOKEN
printf '\n'
trap 'unset TOKEN AUTH_HEADER' EXIT
if [[ ! "$REPO" =~ ^[A-Za-z0-9_.-]+$ ]] || [[ "$OWNER" =~ [^A-Za-z0-9_.-] ]]; then
  echo 'Invalid owner or repository name.' >&2
  exit 1
fi
AUTH_HEADER=$(printf 'x-access-token:%s' "$TOKEN" | base64 | tr -d '\n')
API_HEADERS=(-H "Authorization: token $TOKEN" -H 'Accept: application/vnd.github+json' -H 'X-GitHub-Api-Version: 2022-11-28')
USER_LOGIN=$(curl -fsS "${API_HEADERS[@]}" https://api.github.com/user | python3 -c 'import json,sys; print(json.load(sys.stdin)["login"])')
OWNER=${OWNER:-$USER_LOGIN}
if [[ ! "$OWNER" =~ ^[A-Za-z0-9_.-]+$ ]]; then echo 'Invalid owner.' >&2; exit 1; fi

if [[ ! -d .git ]]; then git init; fi
git checkout -B main
git add -A
if ! git diff --cached --quiet; then
  git -c "user.name=$USER_LOGIN" -c "user.email=$USER_LOGIN@users.noreply.github.com" commit -m 'Initial image gallery'
fi
if [[ "$OWNER" == "$USER_LOGIN" ]]; then
  ENDPOINT="https://api.github.com/user/repos"
else
  ENDPOINT="https://api.github.com/orgs/$OWNER/repos"
fi
curl -fsS "${API_HEADERS[@]}" -H 'Content-Type: application/json' -X POST "$ENDPOINT" -d "{\"name\":\"$REPO\",\"private\":false,\"auto_init\":false}" >/dev/null
git remote remove origin 2>/dev/null || true
git remote add origin "https://github.com/$OWNER/$REPO.git"
git -c "http.extraHeader=Authorization: Basic $AUTH_HEADER" push -u origin main
if ! curl -fsS "${API_HEADERS[@]}" -H 'Content-Type: application/json' -X POST "https://api.github.com/repos/$OWNER/$REPO/pages" -d '{"build_type":"workflow"}' >/dev/null; then
  curl -fsS "${API_HEADERS[@]}" -H 'Content-Type: application/json' -X PUT "https://api.github.com/repos/$OWNER/$REPO/pages" -d '{"build_type":"workflow"}' >/dev/null
fi
printf '\nRepository created: https://github.com/%s/%s\n' "$OWNER" "$REPO"
printf 'Pages is enabled. Your site will be at https://%s.github.io/%s/ after the Actions deployment.\n' "$OWNER" "$REPO"
