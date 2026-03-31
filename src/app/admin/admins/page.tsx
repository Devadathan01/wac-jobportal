'use client';

import { useEffect, useState } from 'react';
import { getAdmins, addAdmin, deleteAdmin } from '@/lib/storage';
import { Admin } from '@/lib/storage';
import { Plus, Trash2, Shield, UserCog } from 'lucide-react';
import toast from 'react-hot-toast';
import EmptyState from '@/components/EmptyState';

export default function AdminManagementPage() {
  const [admins, setAdmins] = useState<Admin[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');

  useEffect(() => {
    getAdmins().then(setAdmins);
  }, []);

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    const result = await addAdmin(username, password);
    if (result) {
      toast.success('Admin added successfully');
      const updated = await getAdmins();
      setAdmins(updated);
      setUsername('');
      setPassword('');
      setShowForm(false);
    } else {
      toast.error('Username already exists');
    }
  };

  const handleDelete = async (id: string, name: string) => {
    if (!confirm(`Remove admin "${name}"?`)) return;
    const success = await deleteAdmin(id);
    if (success) {
      toast.success('Admin removed');
      const updated = await getAdmins();
      setAdmins(updated);
    } else {
      toast.error('Cannot delete the last admin');
    }
  };

  return (
    <div className="animate-fade-in">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 mb-1">Manage Admins</h1>
          <p className="text-gray-500">{admins.length} admin{admins.length !== 1 ? 's' : ''}</p>
        </div>
        <button
          onClick={() => setShowForm(!showForm)}
          className="inline-flex items-center gap-2 px-5 py-2.5 bg-primary text-white text-sm font-medium rounded-xl hover:bg-primary-dark transition-colors"
        >
          <Plus className="w-4 h-4" />
          Add Admin
        </button>
      </div>

      {/* Add Admin Form */}
      {showForm && (
        <div className="bg-white rounded-2xl border border-gray-100 p-6 mb-6 animate-fade-in">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">New Admin</h2>
          <form onSubmit={handleAdd} className="flex flex-col sm:flex-row gap-3">
            <input
              type="text"
              required
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="Username"
              className="flex-1 px-4 py-3 border border-gray-200 rounded-xl text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:border-transparent"
            />
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Password"
              className="flex-1 px-4 py-3 border border-gray-200 rounded-xl text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:border-transparent"
            />
            <div className="flex gap-2">
              <button
                type="submit"
                className="px-5 py-3 bg-primary text-white text-sm font-medium rounded-xl hover:bg-primary-dark transition-colors"
              >
                Add
              </button>
              <button
                type="button"
                onClick={() => setShowForm(false)}
                className="px-5 py-3 bg-gray-100 text-gray-600 text-sm font-medium rounded-xl hover:bg-gray-200 transition-colors"
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Admin List */}
      {admins.length === 0 ? (
        <EmptyState title="No admins" description="Add your first admin to get started." icon={<UserCog className="w-8 h-8 text-gray-400" />} />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {admins.map((admin) => (
            <div key={admin.id} className="bg-white rounded-2xl border border-gray-100 p-6 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-primary/10 rounded-xl flex items-center justify-center">
                  <Shield className="w-5 h-5 text-primary" />
                </div>
                <div>
                  <div className="font-medium text-gray-900 text-sm">{admin.username}</div>
                  <div className="text-xs text-gray-400">Administrator</div>
                </div>
              </div>
              <button
                onClick={() => handleDelete(admin.id, admin.username)}
                className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                title="Remove admin"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
