import { api } from '../../api/client.js';

export async function downloadCertificate(request) {
  const res = await api(`/birth-certificates/${request.id}/pdf`, { raw: true });
  const blob = await res.blob();
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `izvod-${request.certificateNumber}.pdf`;
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
