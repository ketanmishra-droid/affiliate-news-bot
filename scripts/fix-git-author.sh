#!/usr/bin/env bash
# One-shot: rewrite all commits to use a verified GitHub email so Vercel's
# commit-author check passes, then force-push.
#
# Usage: bash scripts/fix-git-author.sh
set -euo pipefail

EMAIL="ketan.mishra@adsparkx.com"
NAME="Ketan Mishra"

echo ">> Setting git identity to: $NAME <$EMAIL>"
git config user.email "$EMAIL"
git config user.name  "$NAME"
git config --global user.email "$EMAIL"
git config --global user.name  "$NAME"

echo
echo ">> Current status:"
git status --short
echo

# If anything's uncommitted, stage + commit it before rebasing
if [[ -n "$(git status --porcelain)" ]]; then
  echo ">> Found uncommitted changes — committing them first"
  git add -A
  git commit -m "wip: pending edits before author rewrite" || true
fi

echo
echo ">> Rewriting all commits with new author..."
git rebase --root --exec "git commit --amend --reset-author --no-edit"

echo
echo ">> Force-pushing rewritten history to origin/main..."
git push --force-with-lease origin main

echo
echo ">> Done. Verify recent commits use the new author:"
git log --format='%h  %ae  %s' -5
