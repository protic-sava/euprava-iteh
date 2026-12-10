import fs from 'node:fs';
import { HttpError } from '../utils/httpError.js';

export function notFoundHandler(req, res) {
  res.status(404).json({ message: `Ruta ${req.method} ${req.originalUrl} ne postoji.` });
}

// eslint-disable-next-line no-unused-vars
export function errorHandler(err, req, res, _next) {
  // remove an uploaded file if the request failed after the upload
  if (req.file?.path) {
    fs.unlink(req.file.path, () => {});
  }

  if (err instanceof HttpError) {
    return res.status(err.status).json({ message: err.message, details: err.details });
  }

  if (err.code === '23505') {
    return res.status(409).json({ message: 'Zapis sa ovim podacima već postoji.' });
  }

  if (err.code === '23503') {
    return res.status(400).json({ message: 'Povezani zapis ne postoji.' });
  }

  console.error(err);
  res.status(500).json({ message: 'Došlo je do greške na serveru.' });
}
