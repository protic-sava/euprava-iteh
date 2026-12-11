import { config } from '../../config.js';

const escape = (value) =>
  String(value ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

const formatDate = (iso) => {
  const [y, m, d] = String(iso).slice(0, 10).split('-');
  return `${d}.${m}.${y}.`;
};

export function layout({ greeting, title, lines, link, linkText }) {
  const rows = lines.map((l) => `<p style="margin:0 0 12px">${l}</p>`).join('');
  const button = link
    ? `<p style="margin:24px 0 0"><a href="${config.clientUrl}${link}" style="background:#1d54f1;color:#fff;padding:10px 18px;border-radius:8px;text-decoration:none;font-weight:600">${escape(linkText)}</a></p>`
    : '';

  return `<!doctype html>
<html><body style="margin:0;background:#f1f5f9;font-family:Segoe UI,Arial,sans-serif;color:#1e293b">
  <div style="max-width:560px;margin:24px auto;background:#fff;border-radius:12px;overflow:hidden;border:1px solid #e2e8f0">
    <div style="background:#1d54f1;color:#fff;padding:18px 24px;font-size:18px;font-weight:700">eUprava</div>
    <div style="padding:24px">
      <p style="margin:0 0 12px">Poštovani/a ${escape(greeting)},</p>
      <h2 style="margin:0 0 16px;font-size:18px">${escape(title)}</h2>
      ${rows}
      ${button}
    </div>
    <div style="padding:16px 24px;font-size:12px;color:#64748b;border-top:1px solid #e2e8f0">
      Ova poruka je automatski generisana. Molimo ne odgovarajte na nju.
    </div>
  </div>
</body></html>`;
}

const DOCUMENTS = { ID_CARD: 'lične karte', PASSPORT: 'pasoša' };

export function appointmentEmail(appointment, status) {
  const when = `${formatDate(appointment.date)} u ${appointment.time}`;
  const where = `${escape(appointment.station.name)}, ${escape(appointment.station.address)}, ${escape(appointment.station.city)}`;
  const doc = DOCUMENTS[appointment.documentType];

  const variants = {
    BOOKED: {
      subject: `Zakazan termin – ${when}`,
      title: 'Termin je uspešno zakazan',
      lines: [`Zakazali ste termin za podnošenje zahteva za izdavanje ${doc}.`],
    },
    CONFIRMED: {
      subject: `Potvrđen termin – ${when}`,
      title: 'Vaš termin je potvrđen',
      lines: [`Službenik je potvrdio vaš termin za podnošenje zahteva za izdavanje ${doc}.`],
    },
    CANCELLED: {
      subject: `Otkazan termin – ${when}`,
      title: 'Vaš termin je otkazan',
      lines: [`Termin za podnošenje zahteva za izdavanje ${doc} je otkazan.`],
    },
  };

  const v = variants[status];
  const lines = [...v.lines, `<b>Vreme:</b> ${when}`, `<b>Mesto:</b> ${where}`];
  if (appointment.officerNote && status !== 'BOOKED') {
    lines.push(`<b>Napomena službenika:</b> ${escape(appointment.officerNote)}`);
  }

  return {
    subject: v.subject,
    html: layout({
      greeting: `${appointment.citizen.firstName} ${appointment.citizen.lastName}`,
      title: v.title,
      lines,
      link: '/termini',
      linkText: 'Moji termini',
    }),
  };
}

export function certificateEmail(request) {
  const subject = `${request.subjectFirstName} ${request.subjectLastName}`;
  const approved = request.status === 'APPROVED';
  const lines = approved
    ? [
        `Izvod iz matične knjige rođenih za lice <b>${escape(subject)}</b> je izdat.`,
        `<b>Broj izvoda:</b> ${escape(request.certificateNumber)}`,
        'Izvod možete preuzeti u PDF formatu na portalu.',
      ]
    : [
        `Zahtev za izdavanje izvoda iz matične knjige rođenih za lice <b>${escape(subject)}</b> je odbijen.`,
        `<b>Razlog:</b> ${escape(request.officerNote)}`,
      ];

  return {
    subject: approved ? `Izdat izvod ${request.certificateNumber}` : 'Zahtev za izvod je odbijen',
    html: layout({
      greeting: `${request.applicant.firstName} ${request.applicant.lastName}`,
      title: approved ? 'Vaš izvod je spreman' : 'Zahtev nije odobren',
      lines,
      link: '/izvodi',
      linkText: 'Moji zahtevi',
    }),
  };
}

const ISSUE_STATUS = {
  IN_PROGRESS: 'preuzeta je u rešavanje',
  RESOLVED: 'je rešena',
  REJECTED: 'je odbijena',
};

export function issueEmail(issue, reporter, comment) {
  const lines = [`Vaša prijava <b>„${escape(issue.title)}”</b> ${ISSUE_STATUS[issue.status]}.`];
  if (comment) lines.push(`<b>Komentar službe:</b> ${escape(comment)}`);

  return {
    subject: `Prijava #${issue.id}: ${issue.title}`,
    html: layout({
      greeting: `${reporter.firstName} ${reporter.lastName}`,
      title: 'Promena statusa prijave',
      lines,
      link: `/prijave/${issue.id}`,
      linkText: 'Pogledaj prijavu',
    }),
  };
}
