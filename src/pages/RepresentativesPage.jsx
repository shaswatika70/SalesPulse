import { useEffect, useMemo, useState } from 'react';
import { UserCheck, Plus, Pencil, Search, AlertCircle } from 'lucide-react';
import AppLayout from '../layouts/AppLayout';
import DataTable from '../components/DataTable';
import Modal from '../components/Modal';
import FormField from '../components/FormField';
import StatusBadge from '../components/StatusBadge';
import LoadingState from '../components/LoadingState';
import EmptyState from '../components/EmptyState';
import { Button, IconButton } from '../components/Buttons';
import api from '../services/api';

const EMPTY_FORM = {
  name: '',
  email: '',
  phone: '',
  isActive: true,
};

export default function RepresentativesPage() {
  const [representatives, setRepresentatives] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [formErrors, setFormErrors] = useState({});
  const [saving, setSaving] = useState(false);

  async function load() {
    try {
      const data = await api.get('/representatives');
      setRepresentatives(data);
      setError('');
    } catch (err) {
      setError(err.message || 'Failed to load representatives');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return representatives;
    return representatives.filter((r) =>
      [r.id, r.name, r.email, r.phone]
        .filter(Boolean)
        .some((v) => String(v).toLowerCase().includes(q))
    );
  }, [representatives, search]);

  function openAdd() {
    setEditing(null);
    setForm(EMPTY_FORM);
    setFormErrors({});
    setModalOpen(true);
  }

  function openEdit(rep) {
    setEditing(rep);
    setForm({
      name: rep.name || '',
      email: rep.email || '',
      phone: rep.phone || '',
      isActive: Boolean(rep.isActive),
    });
    setFormErrors({});
    setModalOpen(true);
  }

  function validate() {
    const errors = {};
    if (!form.name.trim()) errors.name = 'Name is required';
    if (!form.email.trim()) errors.email = 'Email is required';
    else if (!/^\S+@\S+\.\S+$/.test(form.email.trim())) errors.email = 'Enter a valid email address';
    if (!form.phone.trim()) errors.phone = 'Phone number is required';
    return errors;
  }

  async function handleSubmit(e) {
    e.preventDefault();
    const errors = validate();
    if (Object.keys(errors).length > 0) {
      setFormErrors(errors);
      return;
    }
    setSaving(true);
    try {
      const payload = {
        name: form.name.trim(),
        email: form.email.trim(),
        phone: form.phone.trim(),
        isActive: form.isActive,
      };
      if (editing) {
        await api.patch('/representatives/' + encodeURIComponent(editing.id), payload);
      } else {
        await api.post('/representatives', payload);
      }
      setModalOpen(false);
      await load();
    } catch (err) {
      setFormErrors({ _global: err.message || 'Could not save representative' });
    } finally {
      setSaving(false);
    }
  }

  return (
    <AppLayout title="Representatives">
      <div className="page-heading">
        <div>
          <h1>Sales Representative Management</h1>
          <p>Register sales representatives and manage their active status</p>
        </div>
        <Button variant="accent" onClick={openAdd}>
          <Plus size={16} /> Add Representative
        </Button>
      </div>

      <section className="card">
        <div className="card__toolbar">
          <div className="search-box">
            <Search size={16} />
            <input
              type="search"
              placeholder="Search by name, email or phone..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <span className="card__count">
            {filtered.length} of {representatives.length} representatives
          </span>
        </div>

        {loading ? (
          <LoadingState label="Loading representatives..." />
        ) : error ? (
          <EmptyState icon={AlertCircle} title="Could not load representatives" message={error} />
        ) : filtered.length === 0 ? (
          <EmptyState
            icon={UserCheck}
            title={search ? 'No matching representatives' : 'No representatives yet'}
            message={search ? 'Try a different search term.' : 'Add your first representative to get started.'}
            action={
              !search ? (
                <Button variant="primary" onClick={openAdd}>
                  <Plus size={16} /> Add Representative
                </Button>
              ) : null
            }
          />
        ) : (
          <DataTable
            columns={[
              { key: 'id', label: 'Rep ID' },
              { key: 'name', label: 'Name' },
              { key: 'email', label: 'Email' },
              { key: 'phone', label: 'Phone' },
              {
                key: 'isActive',
                label: 'Status',
                render: (row) => <StatusBadge status={row.isActive ? 'Active' : 'Inactive'} />,
              },
              {
                key: 'actions',
                label: 'Actions',
                render: (row) => (
                  <IconButton onClick={() => openEdit(row)} aria-label={'Edit ' + row.name}>
                    <Pencil size={15} />
                  </IconButton>
                ),
              },
            ]}
            rows={filtered}
            empty="No matching representatives."
          />
        )}
      </section>

      {modalOpen ? (
        <Modal
          title={editing ? 'Edit Representative' : 'Add Representative'}
          subtitle={editing ? 'Representative ID: ' + editing.id : 'Register a new sales representative'}
          onClose={() => setModalOpen(false)}
          footer={
            <>
              <Button variant="secondary" onClick={() => setModalOpen(false)} disabled={saving}>
                Cancel
              </Button>
              <Button variant="primary" onClick={handleSubmit} disabled={saving}>
                {saving ? 'Saving...' : editing ? 'Save Changes' : 'Add Representative'}
              </Button>
            </>
          }
        >
          <form className="form-grid" onSubmit={handleSubmit} noValidate>
            {formErrors._global ? <p className="form-alert">{formErrors._global}</p> : null}
            <FormField label="Full Name" required error={formErrors.name}>
              <input
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="e.g. Amit Verma"
                className={formErrors.name ? 'has-error' : ''}
                autoFocus
              />
            </FormField>
            <div className="form-grid__row">
              <FormField label="Email" required error={formErrors.email}>
                <input
                  type="email"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  placeholder="name@salespulse.in"
                  className={formErrors.email ? 'has-error' : ''}
                />
              </FormField>
              <FormField label="Phone" required error={formErrors.phone}>
                <input
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  placeholder="+91 98000 10101"
                  className={formErrors.phone ? 'has-error' : ''}
                />
              </FormField>
            </div>
            <FormField label="Active Status" hint="Inactive representatives keep their leads but cannot be assigned new ones">
              <label className="checkbox-row">
                <input
                  type="checkbox"
                  checked={form.isActive}
                  onChange={(e) => setForm({ ...form, isActive: e.target.checked })}
                />
                <span>Representative is currently active</span>
              </label>
            </FormField>
            <button type="submit" hidden />
          </form>
        </Modal>
      ) : null}
    </AppLayout>
  );
}
