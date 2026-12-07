import { createRequire } from 'module';
import { pathToFileURL } from 'url';
import path from 'path';
import fs from 'fs';

const require = createRequire(import.meta.url);
const base = path.join(process.env.TEMP, 'pdfread', 'node_modules');
const pdfjsPath = path.join(base, 'pdfjs-dist', 'legacy', 'build', 'pdf.mjs');
const { getDocument } = await import(pathToFileURL(pdfjsPath).href);
const { createCanvas } = require(path.join(base, '@napi-rs', 'canvas'));

const pdfPath = 'C:/Users/jose/.cursor/projects/c-Users-jose-Desktop-Proyecto-DS1-Proyecto-final-DS1/attachments/d5686272-4da1-4d2f-9454-c958823bddef/Wireframes_proyecto.pdf';
const outDir = path.join(process.env.TEMP, 'wireframes');
fs.mkdirSync(outDir, { recursive: true });

const doc = await getDocument({ url: pathToFileURL(pdfPath).href, disableWorker: true }).promise;
for (let i = 1; i <= doc.numPages; i++) {
  const page = await doc.getPage(i);
  const viewport = page.getViewport({ scale: 1.6 });
  const canvas = createCanvas(Math.ceil(viewport.width), Math.ceil(viewport.height));
  const canvasContext = canvas.getContext('2d');
  await page.render({ canvasContext, viewport }).promise;
  const file = path.join(outDir, `page-${String(i).padStart(2, '0')}.png`);
  fs.writeFileSync(file, canvas.toBuffer('image/png'));
  console.log(file);
}
