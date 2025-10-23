
import React, { useEffect, useState } from 'react';
import './App.css';
import { User } from './types/User';

const API_URL = 'http://localhost:5000/users';

function App() {
  const [users, setUsers] = useState<User[]>([]);
  const [form, setForm] = useState<Omit<User, 'id'>>({ name: '', email: '', age: undefined });
  const [editingId, setEditingId] = useState<number | null>(null);

  const fetchUsers = async () => {
    const res = await fetch(API_URL);
    const data: User[] = await res.json();
    setUsers(data);
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setForm(prev => ({ ...prev, [name]: name === 'age' ? Number(value) || undefined : value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name || !form.email) return;
    if (editingId === null) {
      await fetch(API_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
    } else {
      await fetch(`${API_URL}/${editingId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      setEditingId(null);
    }
    setForm({ name: '', email: '', age: undefined });
    fetchUsers();
  };

  const handleEdit = (user: User) => {
    setForm({ name: user.name, email: user.email, age: user.age });
    setEditingId(user.id);
  };

  const handleDelete = async (id: number) => {
    await fetch(`${API_URL}/${id}`, { method: 'DELETE' });
    fetchUsers();
  };

  return (
    <div className="App">
      <h2>User Management</h2>
      <form onSubmit={handleSubmit} style={{ marginBottom: 16 }}>
        <input
          name="name"
          placeholder="Name"
          value={form.name}
          onChange={handleChange}
          required
        />{' '}
        <input
          name="email"
          placeholder="Email"
          value={form.email}
          onChange={handleChange}
          required
        />{' '}
        <input
          name="age"
          placeholder="Age"
          type="number"
          value={form.age ?? ''}
          onChange={handleChange}
          min={0}
        />{' '}
        <button type="submit">{editingId === null ? 'Add' : 'Update'}</button>
        {editingId !== null && (
          <button type="button" onClick={() => { setEditingId(null); setForm({ name: '', email: '', age: undefined }); }}>Cancel</button>
        )}
      </form>
      <table style={{ margin: '0 auto', borderCollapse: 'collapse' }}>
        <thead>
          <tr>
            <th style={{ border: '1px solid #ccc', padding: 4 }}>Name</th>
            <th style={{ border: '1px solid #ccc', padding: 4 }}>Email</th>
            <th style={{ border: '1px solid #ccc', padding: 4 }}>Age</th>
            <th style={{ border: '1px solid #ccc', padding: 4 }}>Actions</th>
          </tr>
        </thead>
        <tbody>
          {users.map(user => (
            <tr key={user.id}>
              <td style={{ border: '1px solid #ccc', padding: 4 }}>{user.name}</td>
              <td style={{ border: '1px solid #ccc', padding: 4 }}>{user.email}</td>
              <td style={{ border: '1px solid #ccc', padding: 4 }}>{user.age ?? ''}</td>
              <td style={{ border: '1px solid #ccc', padding: 4 }}>
                <button onClick={() => handleEdit(user)}>Edit</button>{' '}
                <button onClick={() => handleDelete(user.id)}>Delete</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default App;
