import { useEffect, useMemo, useState } from 'react';
import { Target, Plus, Pencil, Search, AlertCircle, ArrowRightCircle } from 'lucide-react';
import AppLayout from '../layouts/AppLayout';
import DataTable from '../components/DataTable';
import Modal from '../components/Modal';
import FormField from '../components/FormField';
import StatusBadge from '../components/StatusBadge';
import LoadingState from '../components/LoadingState';
import EmptyState from '../components/EmptyState';
import { Button, IconButton } from '../components/Buttons';
import api from '../services/api';
import { LEAD_STATUSES, LEAD_SOURCES, TERMINAL_STATUSES } from '../utils/leadMetrics';
import { formatRupees, formatDate } from '../utils/format';

const NEXT_STATUS = {
  New: 'Contacted',
  Contacted: 'Qualified',
};

const EMPTY_FORM = {
  title: '',
  customerId: '',
  representativeId: '',
  source: 'Website',
  estimatedValue: '',
  expectedCloseDate: '',
  status: 'New',
  notes: '',
};

export default function LeadsPage() {
  const [leads, setLeads] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [representatives, setRepresentatives] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [repFilter, setRepFilter] = useState('All');
  const [customerFilter, setCustomerFilter] = useState('All');
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [formErrors, setFormErrors] = useState({});
  const [saving, setSaving] = useState(false);

  async function load() {
    try {
      const [leadList, custs, reps] = await Promise.all([
        api.get('/leads'),
        api.get('/customers'),
        api.get('/representatives'),
      ]);
      setLeads(leadList);
      setCustomers(custs);
      setRepresentatives(reps);
      setError('');
    } catch (err) {
      setError(err.message || 'Failed to load leads');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  const activeReps = representatives.filter((r) => r.isActive);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return leads.filter((lead) => {
      if (statusFilter !== 'All' && lead.status !== statusFilter) return false;
      if (repFilter !== 'All' && lead.representativeId !== repFilter) return false;
      if (customerFilter !== 'All' && lead.customerId !== customerFilter) return false;
      if (q) {
        const customer = customers.find((c) => c.id === lead.customerId);
        const rep = representatives.find((r) => r.id === lead.representativeId);
        const haystack = [
          lead.id,
          lead.title,
          customer?.name,
          rep?.name,
          lead.source,
        ]
          .filter(Boolean)
          .join(' ')
          .toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      return true;
    });
  }, [leads, customers, representatives, search, statusFilter, repFilter, customerFilter]);

  function openAdd() {
    setEditing(null);
    setForm({ ...EMPTY_FORM, status: 'New' });
    setFormErrors({});
    setModalOpen(true);
  }

  function openEdit(lead) {
    setEditing(lead);
    setForm({
      title: lead.title || '',
      customerId: lead.customerId || '',
      representativeId: lead.representativeId || '',
      source: lead.source || 'Website',
      estimatedValue: lead.estimatedValue ?? '',
      expectedCloseDate: lead.expectedCloseDate || '',
      status: lead.status || 'New',
      notes: lead.notes || '',
    });
    setFormErrors({});
    setModalOpen(true);
  }

  function validate() {
    const errors = {};
    if (!form.title.trim()) errors.title = 'Lead title is required';
    if (!form.customerId) errors.customerId = 'Every lead must belong to an existing customer';
    if (!form.representativeId) errors.representativeId = 'Every lead must have an assigned representative';
    const value = Number(form.estimatedValue);
    if (form.estimatedValue === '' || Number.isNaN(value)) errors.estimatedValue = 'Estimated deal value is required';
    else if (value < 0) errors.estimatedValue = 'Estimated deal value cannot be negative';
    if (!form.expectedCloseDate) errors.expectedCloseDate = 'Expected closure date is required';
    if (editing && TERMINAL_STATUSES.includes(editing.status) && form.status !== editing.status) {
      errors.status = 'Converted and Lost are terminal statuses';
    }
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
        title: form.title.trim(),
        customerId: form.customerId,
        representativeId: form.representativeId,
        source: form.source,
        estimatedValue: Number(form.estimatedValue),
        expectedCloseDate: form.expectedCloseDate,
        notes: form.notes.trim(),
      };
      if (editing) {
        await api.patch('/leads/' + encodeURIComponent(editing.id), { ...payload, status: form.status });
      } else {
        await api.post('/leads', payload);
      }
      setModalOpen(false);
      await load();
    } catch (err) {
      setFormErrors({ _global: err.message || 'Could not save lead' });
    } finally {
      setSaving(false);
    }
  }

  async function advanceStatus(lead) {
    const next = NEXT_STATUS[lead.status];
    if (!next) return;
    try {
      await api.patch('/leads/' + encodeURIComponent(lead.id), { status: next });
      await load();
    } catch (err) {
      setError(err.message || 'Could not update lead status');
    }
  }

  const customerName = (id) => customers.find((c) => c.id === id)?.name || 'Unknown';
  const repName = (id) => representatives.find((r) => r.id === id)?.name || 'Unassigned';

  return (
    <AppLayout title="Leads">
      <div className="page-heading">
        <div>
          <h1>Lead Management</h1>
          <p>Register leads, assign representatives and track the conversion pipeline</p>
        </div>
        <Button variant="accent" onClick={openAdd}>
          <Plus size={16} /> Register Lead
        </Button>
      </div>

      <section className="card">
        <div className="card__toolbar card__toolbar--wrap">
          <div className="search-box">
            <Search size={16} />
            <input
              type="search"
              placeholder="Search leads by title, customer or representative..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} aria-label="Filter by status">
            <option value="All">All statuses</option>
            {LEAD_STATUSES.map((s) => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>
          <select value={repFilter} onChange={(e) => setRepFilter(e.target.value)} aria-label="Filter by representative">
            <option value="All">All representatives</option>
            {representatives.map((r) => (
              <option key={r.id} value={r.id}>{r.name}</option>
            ))}
          </select>
          <select value={customerFilter} onChange={(e) => setCustomerFilter(e.target.value)} aria-label="Filter by customer">
            <option value="All">All customers</option>
            {customers.map((c) => (
              <option key={c.id} value={c.id}>{c.name}</option>
            ))}
          </select>
          <span className="card__count">{filtered.length} of {leads.length} leads</span>
        </div>

        {loading ? (
          <LoadingState label="Loading leads..." />
        ) : error ? (
          <EmptyState icon={AlertCircle} title="Could not load leads" message={error} />
        ) : filtered.length === 0 ? (
          <EmptyState
            icon={Target}
            title={search || statusFilter !== 'All' || repFilter !== 'All' || customerFilter !== 'All' ? 'No matching leads' : 'No leads yet'}
            message={
              search || statusFilter !== 'All' || repFilter !== 'All' || customerFilter !== 'All'
                ? 'Adjust your search or filters.'
                : 'Register your first lead to start tracking conversions.'
            }
            action={
              !search && statusFilter === 'All' && repFilter === 'All' && customerFilter === 'All' ? (
                <Button variant="primary" onClick={openAdd}>
                  <Plus size={16} /> Register Lead
                </Button>
              ) : null
            }
          />
        ) : (
          <DataTable
            columns={[
              { key: 'title', label: 'Lead Title' },
              { key: 'customerId', label: 'Customer', render: (row) => customerName(row.customerId) },
              { key: 'representativeId', label: 'Representative', render: (row) => repName(row.representativeId) },
              { key: 'source', label: 'Source' },
              { key: 'estimatedValue', label: 'Est. Value', render: (row) => formatRupees(row.estimatedValue) },
              { key: 'expectedCloseDate', label: 'Expected Close', render: (row) => formatDate(row.expectedCloseDate) },
              { key: 'status', label: 'Status', render: (row) => <StatusBadge status={row.status} /> },
              {
                key: 'actions',
                label: 'Actions',
                render: (row) => (
                  <div className="row-actions">
                    {NEXT_STATUS[row.status] ? (
                      <IconButton
                        onClick={() => advanceStatus(row)}
                        aria-label={'Move ' + row.title + ' to ' + NEXT_STATUS[row.status]}
                        title={'Move to ' + NEXT_STATUS[row.status]}
                      >
                        <ArrowRightCircle size={16} />
                      </IconButton>
                    ) : null}
                    <IconButton onClick={() => openEdit(row)} aria-label={'Edit ' + row.title}>
                      <Pencil size={15} />
                    </IconButton>
                  </div>
                ),
              },
            ]}
            rows={filtered}
            empty="No matching leads."
          />
        )}
      </section>

      {modalOpen ? (
        <Modal
          title={editing ? 'Edit Lead' : 'Register Lead'}
          subtitle={
            editing
              ? 'Lead ID: ' + editing.id + ' - lifecycle: New, Contacted, Qualified, Converted or Lost'
              : 'New leads always start with the New status'
          }
          onClose={() => setModalOpen(false)}
          footer={
            <>
              <Button variant="secondary" onClick={() => setModalOpen(false)} disabled={saving}>
                Cancel
              </Button>
              <Button variant="primary" onClick={handleSubmit} disabled={saving}>
                {saving ? 'Saving...' : editing ? 'Save Changes' : 'Register Lead'}
              </Button>
            </>
          }
        >
          <form className="form-grid" onSubmit={handleSubmit} noValidate>
            {formErrors._global ? <p className="form-alert">{formErrors._global}</p> : null}
            <FormField label="Lead Title" required error={formErrors.title}>
              <input
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                placeholder="e.g. Bulk fabric order - Q3"
                className={formErrors.title ? 'has-error' : ''}
                autoFocus
              />
            </FormField>
            <div className="form-grid__row">
              <FormField label="Customer" required error={formErrors.customerId}>
                <select
                  value={form.customerId}
                  onChange={(e) => setForm({ ...form, customerId: e.target.value })}
                  className={formErrors.customerId ? 'has-error' : ''}
                >
                  <option value="">Select customer</option>
                  {customers.map((c) => (
                    <option key={c.id} value={c.id}>{c.name}</option>
                  ))}
                </select>
              </FormField>
              <FormField label="Sales Representative" required error={formErrors.representativeId}>
                <select
                  value={form.representativeId}
                  onChange={(e) => setForm({ ...form, representativeId: e.target.value })}
                  className={formErrors.representativeId ? 'has-error' : ''}
                >
                  <option value="">Select representative</option>
                  {(editing ? representatives : activeReps).map((r) => (
                    <option key={r.id} value={r.id}>{r.name}</option>
                  ))}
                </select>
              </FormField>
            </div>
            <div className="form-grid__row">
              <FormField label="Lead Source" required>
                <select value={form.source} onChange={(e) => setForm({ ...form, source: e.target.value })}>
                  {LEAD_SOURCES.map((s) => (
                    <option key={s} value={s}>{s}</option>
                  ))}
                </select>
              </FormField>
              <FormField label="Estimated Deal Value (₹)" required error={formErrors.estimatedValue}>
                <input
                  type="number"
                  min="0"
                  step="1000"
                  value={form.estimatedValue}
                  onChange={(e) => setForm({ ...form, estimatedValue: e.target.value })}
                  placeholder="e.g. 500000"
                  className={formErrors.estimatedValue ? 'has-error' : ''}
                />
              </FormField>
            </div>
            <div className="form-grid__row">
              <FormField label="Expected Closure Date" required error={formErrors.expectedCloseDate}>
                <input
                  type="date"
                  value={form.expectedCloseDate}
                  onChange={(e) => setForm({ ...form, expectedCloseDate: e.target.value })}
                  className={formErrors.expectedCloseDate ? 'has-error' : ''}
                />
              </FormField>
              <FormField
                label="Status"
                required
                error={formErrors.status}
                hint={editing ? '' : 'New leads always start with New status'}
              >
                {editing ? (
                  <select
                    value={form.status}
                    onChange={(e) => setForm({ ...form, status: e.target.value })}
                    disabled={TERMINAL_STATUSES.includes(editing.status)}
                    className={formErrors.status ? 'has-error' : ''}
                  >
                    {LEAD_STATUSES.map((s) => (
                      <option key={s} value={s}>{s}</option>
                    ))}
                  </select>
                ) : (
                  <input value="New" disabled />
                )}
              </FormField>
            </div>
            <FormField label="Notes" hint="Optional">
              <textarea
                value={form.notes}
                onChange={(e) => setForm({ ...form, notes: e.target.value })}
                placeholder="Anything worth remembering about this lead"
              />
            </FormField>
            <button type="submit" hidden />
          </form>
        </Modal>
      ) : null}
    </AppLayout>
  );
}
