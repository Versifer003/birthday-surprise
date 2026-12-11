#!/bin/sh
# Build and publish dist/ to the gh-pages branch (GitHub Pages serves it).
set -e
cd "$(dirname "$0")/.."
npm run build
cd dist
touch .nojekyll
git init -q -b gh-pages
git add -A
git commit -qm "Deploy $(date -u +%Y-%m-%dT%H:%MZ)"
git push -qf https://github.com/Versifer003/birthday-surprise.git gh-pages
rm -rf .git
echo "Deployed: https://versifer003.github.io/birthday-surprise/"
