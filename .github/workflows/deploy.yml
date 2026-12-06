name: Deploy to GitHub Pages

on:
  push:
    branches: [main, master]
  workflow_dispatch:

permissions:
  contents: read
  pages: write
  id-token: write

concurrency:
  group: pages
  cancel-in-progress: true

jobs:
  build:
    runs-on: ubuntu-latest
    defaults:
      run:
        working-directory: frontend
    steps:
      - uses: actions/checkout@v4

      - uses: actions/setup-node@v4
        with:
          node-version: 20
          cache: yarn
          cache-dependency-path: frontend/yarn.lock

      # --ignore-scripts skips the Emergent "cmd-guard" preinstall hook, which only matters inside their editor
      - name: Install dependencies
        run: yarn install --frozen-lockfile --ignore-scripts

      # Sites on github.io/<repo-name>/ need a base path; <user>.github.io repos do not
      - name: Set base URL for GitHub Pages
        run: |
          REPO="${GITHUB_REPOSITORY#*/}"
          if [[ "$REPO" == *.github.io ]]; then BASE=""; else BASE="/$REPO"; fi
          echo "Base URL: '$BASE'"
          BASE="$BASE" node -e "
            const fs = require('fs');
            const j = JSON.parse(fs.readFileSync('app.json', 'utf8'));
            if (process.env.BASE) j.expo.experiments = { ...(j.expo.experiments || {}), baseUrl: process.env.BASE };
            fs.writeFileSync('app.json', JSON.stringify(j, null, 2));
          "

      - name: Build web app
        run: npx expo export --platform web

      # .nojekyll: GitHub would otherwise hide the _expo folder. 404.html: lets a refresh on /game still load the app.
      - name: Prepare for Pages
        run: |
          touch dist/.nojekyll
          cp dist/index.html dist/404.html

      - uses: actions/upload-pages-artifact@v3
        with:
          path: frontend/dist

  deploy:
    needs: build
    runs-on: ubuntu-latest
    environment:
      name: github-pages
      url: ${{ steps.deployment.outputs.page_url }}
    steps:
      - id: deployment
        uses: actions/deploy-pages@v4
