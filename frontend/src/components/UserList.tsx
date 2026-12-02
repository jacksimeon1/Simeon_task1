import { useCallback, useEffect, useState } from 'react';
import { api, ApiError } from '../api';
import type { User, UserFormData } from '../types';
import UserForm from './UserForm';

interface Props {
  currentUser: User;
  onLogout: () => void;
}

export default function UserList({ currentUser, onLogout }: Props) {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [editing, setEditing] = useState<User | null>(null);
  const [showForm, setShowForm] = useState(false);

  const handleError = useCallback(
    (err: unknown) => {
      if (err instanceof ApiError && err.status === 401) return onLogout();
      setError(err instanceof Error ? err.message : 'Something went wrong');
    },
    [onLogout],
  );

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      setUsers(await api.getUsers());
    } catch (err) {
      handleError(err);
    } finally {
      setLoading(false);
    }
  }, [handleError]);

  useEffect(() => {
    load();
  }, [load]);

  const openCreate = () => {
    setEditing(null);
    setShowForm(true);
  };

  const openEdit = (u: User) => {
    setEditing(u);
    setShowForm(true);
  };

  const handleSave = async (data: UserFormData) => {
    try {
      if (editing) await api.updateUser(editing.id, data);
      else await api.createUser(data);
    } catch (err) {
      if (err instanceof ApiError && err.status === 401) return onLogout();
      throw err; // shown inside the form
    }
    setShowForm(false);
    await load();
  };

  const handleDelete = async (u: User) => {
    if (!confirm(`Delete user "${u.username}"?`)) return;
    try {
      await api.deleteUser(u.id);
      setUsers((prev) => prev.filter((x) => x.id !== u.id));
    } catch (err) {
      handleError(err);
    }
  };

  const q = search.toLowerCase();
  const filtered = users.filter(
    (u) =>
      u.username.toLowerCase().includes(q) ||
      u.email.toLowerCase().includes(q) ||
      u.fullName.toLowerCase().includes(q),
  );

  return (
    <div className="container">
      <header className="topbar">
        <h1>User Management</h1>
        <div className="topbar-right">
          <span className="muted">
            Signed in as <strong>{currentUser.username}</strong>
          </span>
          <button className="btn" onClick={onLogout}>
            Logout
          </button>
        </div>
      </header>

      <div className="card">
        <div className="toolbar">
          <input
            className="search"
            placeholder="Search users…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <button className="btn primary" onClick={openCreate}>
            + Add User
          </button>
        </div>

        {error && <div className="alert">{error}</div>}

        {loading ? (
          <p className="muted center">Loading…</p>
        ) : filtered.length === 0 ? (
          <p className="muted center">No users found.</p>
        ) : (
          <table>
            <thead>
              <tr>
                <th>ID</th>
                <th>Username</th>
                <th>Full name</th>
                <th>Email</th>
                <th>Created</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((u) => (
                <tr key={u.id}>
                  <td>{u.id}</td>
                  <td>{u.username}</td>
                  <td>{u.fullName}</td>
                  <td>{u.email}</td>
                  <td>{new Date(u.createdAt).toLocaleDateString()}</td>
                  <td className="row-actions">
                    <button className="btn small" onClick={() => openEdit(u)}>
                      Edit
                    </button>
                    <button
                      className="btn small danger"
                      onClick={() => handleDelete(u)}
                      disabled={u.id === currentUser.id}
                      title={u.id === currentUser.id ? "You can't delete yourself" : ''}
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {showForm && <UserForm user={editing} onSave={handleSave} onClose={() => setShowForm(false)} />}
    </div>
  );
}
