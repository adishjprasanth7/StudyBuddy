import fs from 'fs';
import { createRequire } from 'module';
const require = createRequire(import.meta.url);
const pdf = require('pdf-parse');

async function test() {
  try {
    const dataBuffer = fs.readFileSync('uploads/1786473619016-853091762.pdf');
    const data = await pdf(dataBuffer);
    console.log("Extracted text length:", data.text.length);
    console.log("Sample text:", data.text.substring(0, 100));
  } catch (err) {
    console.error("PDF Parse Error:", err);
  }
}
test();
