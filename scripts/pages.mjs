// GitHub Pages has no server rules: give every page its own file, and the not-found page 404.html.
import { copyFileSync, writeFileSync } from 'node:fs'
for (const page of ['frames', 'eye-tests', 'lenses', 'visit', '404']) copyFileSync('dist/index.html', `dist/${page}.html`)
writeFileSync('dist/.nojekyll', '')
