import { readFile } from 'node:fs/promises';
import { chromium } from '@playwright/test';
import { marked } from 'marked';

const source = await readFile('docs/submission.md', 'utf8');
let content = await marked.parse(source);
for (const name of ['home', 'diagonalize-conic', 'homogeneous-coordinates', 'projective-plane', 'cross-ratio', 'projective-conic', 'hyperbolic-lines', 'hyperbolic-models', 'hyperbolic-distance', 'hyperbolic-isometries']) {
  const image = await readFile(`docs/screenshots/${name}.png`);
  content = content.replaceAll(`src="screenshots/${name}.png"`, `src="data:image/png;base64,${image.toString('base64')}"`);
}
const browser = await chromium.launch({ headless: true });
try {
  const page = await browser.newPage();
  await page.setContent(`<!doctype html>
    <html><head><meta charset="utf-8"><style>
      @page { size: A4; margin: 16mm; }
      body { max-width: 180mm; margin: 0 auto; color: #1b2430; font: 10pt/1.5 Arial, "Microsoft YaHei", sans-serif; }
      h1 { font-size: 24pt; line-height: 1.2; margin: 0 0 18pt; }
      h2 { font-size: 16pt; margin: 18pt 0 8pt; break-after: avoid; }
      h3 { font-size: 12pt; margin: 16pt 0 6pt; break-after: avoid; }
      p, li { orphans: 3; widows: 3; }
      blockquote { margin: 14pt 0; padding: 8pt 12pt; border-left: 3px solid #c4622d; background: #f6f4ef; }
      code { font: 9pt Consolas, monospace; }
      pre { padding: 10pt; background: #f3f4f6; white-space: pre-wrap; break-inside: avoid; }
      table { width: 100%; border-collapse: collapse; font-size: 9pt; break-inside: avoid; }
      th, td { padding: 6pt; border: 1px solid #d9dce2; text-align: left; vertical-align: top; }
      th { background: #f3f4f6; }
      img { display: block; width: 100%; max-height: 190mm; object-fit: contain; margin: 10pt 0 14pt; break-inside: avoid; }
      a { color: #3b4ed8; overflow-wrap: anywhere; }
    </style></head><body>${content}</body></html>`, { waitUntil: 'load' });
  await page.evaluate(() => document.fonts.ready);
  await page.locator('img').evaluateAll((images) => Promise.all(images.map((image) => image.decode())));
  await page.pdf({ path: 'docs/Geometry-Atlas-Submission.pdf', format: 'A4', printBackground: true });
  console.log('Wrote docs/Geometry-Atlas-Submission.pdf');
} finally {
  await browser.close();
}
