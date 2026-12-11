import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../../api/client.js';
import { Alert, FieldError, PageHeader } from '../../components/ui.jsx';
import MapPicker from '../../components/MapPicker.jsx';

export default function NewIssue() {
  const navigate = useNavigate();
  const [categories, setCategories] = useState([]);
  const [form, setForm] = useState({ title: '', description: '', categoryId: '', address: '' });
  const [position, setPosition] = useState(null);
  const [photo, setPhoto] = useState(null);
  const [preview, setPreview] = useState('');
  const [errors, setErrors] = useState({});
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    api('/issues/categories')
      .then(setCategories)
      .catch((err) => setError(err.message));
  }, []);

  useEffect(() => {
    if (!photo) {
      setPreview('');
      return;
    }
    const url = URL.createObjectURL(photo);
    setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [photo]);

  const onChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const onPhoto = (e) => {
    const file = e.target.files?.[0];
    if (file && file.size > 5 * 1024 * 1024) {
      setErrors((x) => ({ ...x, photo: 'Slika može imati najviše 5 MB.' }));
      e.target.value = '';
      return;
    }
    setErrors((x) => ({ ...x, photo: undefined }));
    setPhoto(file || null);
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setErrors({});
    if (!position) {
      setErrors({ latitude: 'Označite lokaciju problema na mapi.' });
      return;
    }

    const data = new FormData();
    Object.entries(form).forEach(([k, v]) => data.append(k, v));
    data.append('latitude', position.lat);
    data.append('longitude', position.lng);
    if (photo) data.append('photo', photo);

    setSubmitting(true);
    try {
      const issue = await api('/issues', { method: 'POST', body: data });
      navigate(`/prijave/${issue.id}`, { state: { success: 'Prijava je uspešno poslata. Hvala vam!' } });
    } catch (err) {
      setError(err.message);
      setErrors(err.fieldErrors());
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-4xl">
      <PageHeader
        title="Prijava komunalnog problema"
        description="Opišite problem, označite lokaciju na mapi i po želji priložite fotografiju."
      />

      <form onSubmit={onSubmit} className="card space-y-5 p-6">
        <Alert type="error">{error}</Alert>

        <div className="grid gap-4 sm:grid-cols-3">
          <div className="sm:col-span-2">
            <label className="label" htmlFor="title">
              Naslov
            </label>
            <input
              id="title"
              name="title"
              className="input"
              placeholder="Npr. Udarna rupa na kolovozu"
              value={form.title}
              onChange={onChange}
              required
              maxLength={100}
            />
            <FieldError message={errors.title} />
          </div>
          <div>
            <label className="label" htmlFor="categoryId">
              Kategorija
            </label>
            <select
              id="categoryId"
              name="categoryId"
              className="input"
              value={form.categoryId}
              onChange={onChange}
              required
            >
              <option value="">Izaberite...</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
            <FieldError message={errors.categoryId} />
          </div>
        </div>

        <div>
          <label className="label" htmlFor="description">
            Opis problema
          </label>
          <textarea
            id="description"
            name="description"
            rows={4}
            className="input"
            placeholder="Kada ste primetili problem, koliko je ozbiljan, da li ugrožava bezbednost..."
            value={form.description}
            onChange={onChange}
            required
            maxLength={2000}
          />
          <FieldError message={errors.description} />
        </div>

        <div>
          <span className="label">Lokacija</span>
          <MapPicker value={position} onChange={setPosition} />
          <FieldError message={errors.latitude} />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="label" htmlFor="address">
              Adresa ili opis mesta (opciono)
            </label>
            <input
              id="address"
              name="address"
              className="input"
              placeholder="Npr. Bulevar kralja Aleksandra 73"
              value={form.address}
              onChange={onChange}
              maxLength={150}
            />
          </div>
          <div>
            <label className="label" htmlFor="photo">
              Fotografija (opciono, do 5 MB)
            </label>
            <input
              id="photo"
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={onPhoto}
              className="block w-full text-sm text-slate-600 file:mr-3 file:rounded-lg file:border-0 file:bg-brand-50 file:px-3 file:py-2 file:text-sm file:font-medium file:text-brand-700 hover:file:bg-brand-100 dark:text-slate-300 dark:file:bg-slate-800 dark:file:text-slate-200"
            />
            <FieldError message={errors.photo} />
          </div>
        </div>

        {preview && <img src={preview} alt="Pregled fotografije" className="max-h-56 rounded-lg object-cover" />}

        <div className="flex justify-end gap-2">
          <button type="button" className="btn-secondary" onClick={() => navigate(-1)}>
            Odustani
          </button>
          <button type="submit" className="btn-primary" disabled={submitting}>
            {submitting ? 'Slanje...' : 'Pošalji prijavu'}
          </button>
        </div>
      </form>
    </div>
  );
}
