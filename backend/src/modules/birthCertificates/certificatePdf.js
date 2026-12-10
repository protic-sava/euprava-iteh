import path from 'node:path';
import { fileURLToPath } from 'node:url';
import PDFDocument from 'pdfkit';

const FONTS_DIR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../../assets/fonts');
const REGULAR = path.join(FONTS_DIR, 'LiberationSans-Regular.ttf');
const BOLD = path.join(FONTS_DIR, 'LiberationSans-Bold.ttf');

const formatDate = (value) => {
  const d = value instanceof Date ? value : new Date(value);
  const pad = (n) => String(n).padStart(2, '0');
  return `${pad(d.getDate())}.${pad(d.getMonth() + 1)}.${d.getFullYear()}.`;
};

const formatIsoDate = (iso) => {
  const [y, m, d] = iso.split('-');
  return `${d}.${m}.${y}.`;
};

const sexFromJmbg = (jmbg) => (Number(jmbg.slice(9, 12)) < 500 ? 'muški' : 'ženski');

export function writeCertificatePdf(request, stream) {
  const doc = new PDFDocument({ size: 'A4', margin: 60, info: { Title: `Izvod ${request.certificateNumber}` } });
  doc.registerFont('regular', REGULAR);
  doc.registerFont('bold', BOLD);
  doc.pipe(stream);

  const left = doc.page.margins.left;
  const width = doc.page.width - left - doc.page.margins.right;

  doc.font('bold').fontSize(12).text('REPUBLIKA SRBIJA', { align: 'center' });
  doc.font('regular').fontSize(10).text(`Grad / Opština: ${request.municipality}`, { align: 'center' });
  doc.text(`Matično područje: ${request.municipality}`, { align: 'center' });

  doc.moveDown(2);
  doc.font('bold').fontSize(16).text('IZVOD IZ MATIČNE KNJIGE ROĐENIH', { align: 'center' });
  doc.moveDown(0.3);
  doc.font('regular').fontSize(9).fillColor('#555').text(`Broj: ${request.certificateNumber}`, { align: 'center' });
  doc.fillColor('#000');
  doc.moveDown(2);

  const rows = [
    ['Ime', request.subjectFirstName],
    ['Prezime', request.subjectLastName],
    ['Pol', sexFromJmbg(request.subjectJmbg)],
    ['JMBG', request.subjectJmbg],
    ['Datum rođenja', formatIsoDate(request.dateOfBirth)],
    ['Mesto rođenja', request.placeOfBirth],
    ['Opština upisa', request.municipality],
    ['Ime i prezime oca', request.fatherName || '–'],
    ['Ime i prezime majke', request.motherName],
  ];

  const labelWidth = 170;
  const rowHeight = 26;
  let y = doc.y;
  rows.forEach(([label, value], i) => {
    if (i % 2 === 0) {
      doc.rect(left, y, width, rowHeight).fill('#f2f4f8');
      doc.fillColor('#000');
    }
    doc.font('regular').fontSize(10).text(label, left + 10, y + 8, { width: labelWidth });
    doc.font('bold').fontSize(11).text(value, left + labelWidth, y + 7, { width: width - labelWidth - 10 });
    y += rowHeight;
  });
  doc.moveTo(left, y).lineTo(left + width, y).strokeColor('#c5cad3').stroke();

  doc.y = y + 30;
  doc.x = left;
  doc.font('regular').fontSize(10);
  doc.text(`Svrha izdavanja: ${request.purpose}`);
  doc.moveDown(0.5);
  doc.text(`Datum izdavanja: ${formatDate(request.issuedAt)}`);
  doc.moveDown(0.5);
  doc.text('Izvod je izdat na osnovu podataka upisanih u matičnu knjigu rođenih.');

  const signY = doc.y + 70;
  doc.moveTo(left + width - 200, signY).lineTo(left + width, signY).strokeColor('#000').stroke();
  doc.text('Matičar', left + width - 200, signY + 6, { width: 200, align: 'center' });
  if (request.officer) {
    doc.font('bold').text(`${request.officer.firstName} ${request.officer.lastName}`, left + width - 200, signY - 16, {
      width: 200,
      align: 'center',
    });
  }

  doc
    .font('regular')
    .fontSize(8)
    .fillColor('#666')
    .text(
      'Dokument je izdat elektronskim putem preko portala eUprava. Verodostojnost se može proveriti na osnovu broja izvoda.',
      left,
      doc.page.height - doc.page.margins.bottom - 20,
      { width, align: 'center' },
    );

  doc.end();
}
