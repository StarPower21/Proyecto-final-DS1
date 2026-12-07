import { createRequire } from 'module';
import { pathToFileURL } from 'url';
import path from 'path';

const require = createRequire(import.meta.url);
const pdfjsPath = path.join(process.env.TEMP, 'pdfread', 'node_modules', 'pdfjs-dist', 'legacy', 'build', 'pdf.mjs');
const { getDocument } = await import(pathToFileURL(pdfjsPath).href);

const pdfPath = 'C:/Users/jose/.cursor/projects/c-Users-jose-Desktop-Proyecto-DS1-Proyecto-final-DS1/attachments/d5686272-4da1-4d2f-9454-c958823bddef/Wireframes_proyecto.pdf';
const doc = await getDocument({ url: pathToFileURL(pdfPath).href, disableWorker: true }).promise;
console.log('pages', doc.numPages);
for (let i = 1; i <= doc.numPages; i++) {
  const page = await doc.getPage(i);
  const vp = page.getViewport({ scale: 1 });
  const content = await page.getTextContent();
  console.log(`\n===== PAGE ${i} ${vp.width.toFixed(0)}x${vp.height.toFixed(0)} =====`);
  const lines = content.items
    .filter((it) => it.str && it.str.trim())
    .map((it) => {
      const x = it.transform[4].toFixed(0).padStart(5);
      const y = (vp.height - it.transform[5]).toFixed(0).padStart(5);
      return `${y} ${x} ${it.str}`;
    });
  console.log(lines.join('\n'));
}
