import { access } from 'node:fs/promises'

try {
  await Promise.all(['index.html', 'alicjadj/index.html', 'umd/index.html', 'robots.txt', 'sitemap.xml'].map(
    (path) => access(new URL(`../out/${path}`, import.meta.url)),
  ))
} catch {
  console.error('Static export missing. Run "npm run build" before "npm start".')
  process.exitCode = 1
}
