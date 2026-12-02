import { useState, type ChangeEvent, type FormEvent } from 'react';
import type { User, UserFormData } from '../types';

interface Props {
  user: User | null; // null = create mode
  onSave: (data: UserFormData) => Promise<void>;
  onClose: () => void;
}

export default function UserForm({ user, onSave, onClose }: Props) {
  const [form, setForm] = useState<UserFormData>({
    username: user?.username ?? '',
    email: user?.email ?? '',
    fullName: user?.fullName ?? '',
    password: '',
  });
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const isEdit = user !== null;

  const update = (field: keyof UserFormData) => (e: ChangeEvent<HTMLInputElement>) =>
    setForm({ ...form, [field]: e.target.value });

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setSaving(true);
    try {
      await onSave(form);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Save failed');
      setSaving(false);
    }
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <form className="card modal" onClick={(e) => e.stopPropagation()} onSubmit={handleSubmit}>
        <h2>{isEdit ? 'Edit User' : 'Add User'}</h2>

        {error && <div className="alert">{error}</div>}

        <label>
          Username
          <input value={form.username} onChange={update('username')} required minLength={3} />
        </label>
        <label>
          Full name
          <input value={form.fullName} onChange={update('fullName')} required />
        </label>
        <label>
          Email
          <input type="email" value={form.email} onChange={update('email')} required />
        </label>
        <label>
          Password {isEdit && <span className="muted">(leave blank to keep current)</span>}
          <input
            type="password"
            value={form.password}
            onChange={update('password')}
            required={!isEdit}
            minLength={form.password || !isEdit ? 6 : undefined}
          />
        </label>

        <div className="actions">
          <button type="button" className="btn" onClick={onClose}>
            Cancel
          </button>
          <button type="submit" className="btn primary" disabled={saving}>
            {saving ? 'Saving…' : 'Save'}
          </button>
        </div>
      </form>
    </div>
  );
}
