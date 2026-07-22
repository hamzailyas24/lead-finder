import fs from 'fs';
import path from 'path';
import { Parser as CsvParser } from 'json2csv';
import ExcelJS from 'exceljs';
import PDFDocument from 'pdfkit';

const EXPORT_DIR = path.resolve('exports');
if (!fs.existsSync(EXPORT_DIR)) fs.mkdirSync(EXPORT_DIR, { recursive: true });

const FIELDS = [
  'name', 'category', 'leadScore', 'leadTier', 'address', 'phone', 'email',
  'website', 'googleRating', 'reviewsCount', 'facebookUrl', 'instagramUrl', 'linkedinUrl',
];

export async function exportBusinesses(businesses, format) {
  const filename = `leads-${Date.now()}.${format}`;
  const filePath = path.join(EXPORT_DIR, filename);

  if (format === 'json') {
    fs.writeFileSync(filePath, JSON.stringify(businesses, null, 2));
  } else if (format === 'csv') {
    const parser = new CsvParser({ fields: FIELDS });
    fs.writeFileSync(filePath, parser.parse(businesses));
  } else if (format === 'xlsx') {
    const workbook = new ExcelJS.Workbook();
    const sheet = workbook.addWorksheet('Leads');
    sheet.columns = FIELDS.map((f) => ({ header: f, key: f, width: 22 }));
    sheet.getRow(1).font = { bold: true };
    businesses.forEach((b) => sheet.addRow(b));
    await workbook.xlsx.writeFile(filePath);
  } else if (format === 'pdf') {
    await new Promise((resolve, reject) => {
      const doc = new PDFDocument({ margin: 30, size: 'A4' });
      const stream = fs.createWriteStream(filePath);
      doc.pipe(stream);
      doc.fontSize(16).text('Lead Finder — Export', { underline: true });
      doc.moveDown();
      businesses.forEach((b, i) => {
        doc.fontSize(12).text(`${i + 1}. ${b.name} — Score: ${b.leadScore} (${b.leadTier})`);
        doc.fontSize(9).fillColor('#555').text(
          [b.category, b.address, b.phone, b.email, b.website].filter(Boolean).join(' | ')
        );
        doc.fillColor('#000').moveDown(0.5);
      });
      doc.end();
      stream.on('finish', resolve);
      stream.on('error', reject);
    });
  } else {
    throw new Error(`Unsupported export format: ${format}`);
  }

  return { filePath, filename };
}
