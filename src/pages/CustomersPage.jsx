import { useEffect, useMemo, useState } from 'react';
import { Users, Plus, Pencil, Search, AlertCircle } from 'lucide-react';
import AppLayout from '../layouts/AppLayout';
import DataTable from '../components/DataTable';
import Modal from '../components/Modal';
import FormField from '../components/FormField';
import LoadingState from '../components/LoadingState';
import EmptyState from '../components/EmptyState';
import { Button, IconButton } from '../components/Buttons';
import api from '../services/api';
import { formatDate } from '../utils/format';

const EMPTY_FORM = {
  name: '',
  contactPerson: '',
  email: '',
  phone: '',
  city: '',
};

export default function CustomersPage() {
  const [customers, setCustomers] = useState([]);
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
      const data = await api.get('/customers');
      setCustomers(data);
      setError('');
    } catch (err) {
      setError(err.message || 'Failed to load customers');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return customers;
    return customers.filter((c) =>
      [c.id, c.name, c.contactPerson, c.email, c.phone, c.city]
        .filter(Boolean)
        .some((v) => String(v).toLowerCase().includes(q))
    );
  }, [customers, search]);

  function openAdd() {
    setEditing(null);
    setForm(EMPTY_FORM);
    setFormErrors({});
    setModalOpen(true);
  }

  function openEdit(customer) {
    setEditing(customer);
    setForm({
      name: customer.name || '',
      contactPerson: customer.contactPerson || '',
      email: customer.email || '',
      phone: customer.phone || '',
      city: customer.city || '',
    });
    setFormErrors({});
    setModalOpen(true);
  }

  function validate() {
    const errors = {};
    if (!form.name.trim()) errors.name = 'Company name is required';
    if (!form.contactPerson.trim()) errors.contactPerson = 'Contact person is required';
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
        contactPerson: form.contactPerson.trim(),
        email: form.email.trim(),
        phone: form.phone.trim(),
        city: form.city.trim(),
      };
      if (editing) {
        await api.patch('/customers/' + encodeURIComponent(editing.id), payload);
      } else {
        await api.post('/customers', payload);
      }
      setModalOpen(false);
      await load();
    } catch (err) {
      setFormErrors({ _global: err.message || 'Could not save customer' });
    } finally {
      setSaving(false);
    }
  }

  return (
    <AppLayout title="Customers">
      <div className="page-heading">
        <div>
          <h1>Customer Management</h1>
          <p>Maintain your customer directory and contact details</p>
        </div>
        <Button variant="accent" onClick={openAdd}>
          <Plus size={16} /> Add Customer
        </Button>
      </div>

      <section className="card">
        <div className="card__toolbar">
          <div className="search-box">
            <Search size={16} />
            <input
              type="search"
              placeholder="Search by name, contact, email, phone or city..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <span className="card__count">
            {filtered.length} of {customers.length} customers
          </span>
        </div>

        {loading ? (
          <LoadingState label="Loading customers..." />
        ) : error ? (
          <EmptyState icon={AlertCircle} title="Could not load customers" message={error} />
        ) : filtered.length === 0 ? (
          <EmptyState
            icon={Users}
            title={search ? 'No matching customers' : 'No customers yet'}
            message={search ? 'Try a different search term.' : 'Add your first customer to get started.'}
            action={
              !search ? (
                <Button variant="primary" onClick={openAdd}>
                  <Plus size={16} /> Add Customer
                </Button>
              ) : null
            }
          />
        ) : (
          <DataTable
            columns={[
              { key: 'id', label: 'Customer ID' },
              { key: 'name', label: 'Company Name' },
              { key: 'contactPerson', label: 'Contact Person' },
              { key: 'email', label: 'Email' },
              { key: 'phone', label: 'Phone' },
              { key: 'city', label: 'City' },
              { key: 'createdAt', label: 'Added On', render: (row) => formatDate(row.createdAt) },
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
            empty="No matching customers."
          />
        )}
      </section>

      {modalOpen ? (
        <Modal
          title={editing ? 'Edit Customer' : 'Add Customer'}
          subtitle={editing ? 'Customer ID: ' + editing.id : 'Register a new customer'}
          onClose={() => setModalOpen(false)}
          footer={
            <>
              <Button variant="secondary" onClick={() => setModalOpen(false)} disabled={saving}>
                Cancel
              </Button>
              <Button variant="primary" onClick={handleSubmit} disabled={saving}>
                {saving ? 'Saving...' : editing ? 'Save Changes' : 'Add Customer'}
              </Button>
            </>
          }
        >
          <form className="form-grid" onSubmit={handleSubmit} noValidate>
            {formErrors._global ? <p className="form-alert">{formErrors._global}</p> : null}
            <FormField label="Company Name" required error={formErrors.name}>
              <input
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="e.g. Sunrise Textiles Ltd"
                className={formErrors.name ? 'has-error' : ''}
                autoFocus
              />
            </FormField>
            <FormField label="Contact Person" required error={formErrors.contactPerson}>
              <input
                value={form.contactPerson}
                onChange={(e) => setForm({ ...form, contactPerson: e.target.value })}
                placeholder="e.g. Priya Sharma"
                className={formErrors.contactPerson ? 'has-error' : ''}
              />
            </FormField>
            <div className="form-grid__row">
              <FormField label="Email" required error={formErrors.email}>
                <input
                  type="email"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  placeholder="name@company.in"
                  className={formErrors.email ? 'has-error' : ''}
                />
              </FormField>
              <FormField label="Phone" required error={formErrors.phone}>
                <input
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  placeholder="+91 98200 11223"
                  className={formErrors.phone ? 'has-error' : ''}
                />
              </FormField>
            </div>
            <FormField label="City" hint="Optional">
              <input
                value={form.city}
                onChange={(e) => setForm({ ...form, city: e.target.value })}
                placeholder="e.g. Mumbai"
              />
            </FormField>
            <button type="submit" hidden />
          </form>
        </Modal>
      ) : null}
    </AppLayout>
  );
}
