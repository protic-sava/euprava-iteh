import { useState } from 'react';

export default function NoteDialog({
  title,
  description,
  label = 'Napomena',
  required = false,
  confirmText = 'Potvrdi',
  danger = false,
  onConfirm,
  onClose,
}) {
  const [note, setNote] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const submit = async (e) => {
    e.preventDefault();
    if (required && note.trim().length < 5) {
      setError('Unesite obrazloženje (najmanje 5 karaktera).');
      return;
    }
    setSubmitting(true);
    setError('');
    try {
      await onConfirm(note.trim());
      onClose();
    } catch (err) {
      setError(err.message);
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[2000] flex items-center justify-center bg-slate-900/50 p-4" onClick={onClose}>
      <form
        onSubmit={submit}
        onClick={(e) => e.stopPropagation()}
        className="card w-full max-w-md p-6 shadow-xl"
        role="dialog"
        aria-modal="true"
      >
        <h2 className="text-lg font-semibold text-slate-900 dark:text-white">{title}</h2>
        {description && <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">{description}</p>}

        <label className="label mt-4" htmlFor="dialog-note">
          {label} {!required && <span className="font-normal text-slate-400">(opciono)</span>}
        </label>
        <textarea
          id="dialog-note"
          rows={3}
          maxLength={300}
          className="input"
          value={note}
          onChange={(e) => setNote(e.target.value)}
          autoFocus
        />
        {error && <p className="mt-2 text-sm text-red-600 dark:text-red-400">{error}</p>}

        <div className="mt-6 flex justify-end gap-2">
          <button type="button" className="btn-secondary" onClick={onClose}>
            Odustani
          </button>
          <button type="submit" className={danger ? 'btn-danger' : 'btn-primary'} disabled={submitting}>
            {confirmText}
          </button>
        </div>
      </form>
    </div>
  );
}
