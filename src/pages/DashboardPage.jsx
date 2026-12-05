import { useEffect, useState } from 'react';
import {
  Users,
  Target,
  Flame,
  Trophy,
  Wallet,
  Percent,
  AlertCircle,
} from 'lucide-react';
import {
  FunnelChart,
  Funnel,
  LabelList,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Cell,
  Legend,
} from 'recharts';
import AppLayout from '../layouts/AppLayout';
import KPICard from '../components/KPICard';
import DataTable from '../components/DataTable';
import StatusBadge from '../components/StatusBadge';
import LoadingState from '../components/LoadingState';
import EmptyState from '../components/EmptyState';
import api from '../services/api';
import { formatRupees, formatCompactRupees, formatDate, formatPercent } from '../utils/format';

const STATUS_COLORS = {
  New: '#255a97',
  Contacted: '#f08c1d',
  Qualified: '#0369a1',
  Converted: '#15803d',
  Lost: '#b91c1c',
};

export default function DashboardPage() {
  const [metrics, setMetrics] = useState(null);
  const [customers, setCustomers] = useState([]);
  const [representatives, setRepresentatives] = useState([]);
  const [leads, setLeads] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    async function load() {
      try {
        const [dash, custs, reps, leadList] = await Promise.all([
          api.get('/dashboard'),
          api.get('/customers'),
          api.get('/representatives'),
          api.get('/leads'),
        ]);
        if (!active) return;
        setMetrics(dash);
        setCustomers(custs);
        setRepresentatives(reps);
        setLeads(leadList);
      } catch (err) {
        if (active) setError(err.message || 'Failed to load dashboard');
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, []);

  if (loading) {
    return (
      <AppLayout title="Dashboard">
        <LoadingState label="Loading dashboard..." />
      </AppLayout>
    );
  }

  if (error || !metrics) {
    return (
      <AppLayout title="Dashboard">
        <EmptyState
          icon={AlertCircle}
          title="Could not load dashboard"
          message={error || 'Something went wrong. Please try again.'}
        />
      </AppLayout>
    );
  }

  const customerName = (id) => customers.find((c) => c.id === id)?.name || 'Unknown';
  const repName = (id) => representatives.find((r) => r.id === id)?.name || 'Unassigned';

  const funnelData = metrics.funnelStages
    .filter((s) => s.stage !== 'Converted')
    .map((s) => ({ name: s.stage, value: s.count }));
  const convertedStage = metrics.funnelStages.find((s) => s.stage === 'Converted');
  funnelData.push({ name: 'Converted', value: convertedStage ? convertedStage.count : 0 });

  const recentLeads = [...leads]
    .sort((a, b) => (b.createdAt || '').localeCompare(a.createdAt || ''))
    .slice(0, 6);

  const kpis = [
    { icon: <Users size={22} />, label: 'Total Customers', value: metrics.totalCustomers, accent: 'blue' },
    { icon: <Target size={22} />, label: 'Total Leads', value: metrics.totalLeads, accent: 'blue' },
    { icon: <Flame size={22} />, label: 'Active Leads', value: metrics.activeLeads, accent: 'orange' },
    { icon: <Trophy size={22} />, label: 'Converted Leads', value: metrics.convertedLeads, accent: 'green' },
    { icon: <Wallet size={22} />, label: 'Active Pipeline Value', value: formatCompactRupees(metrics.pipelineValue), accent: 'orange', hint: formatRupees(metrics.pipelineValue) },
    { icon: <Percent size={22} />, label: 'Conversion Rate', value: formatPercent(metrics.conversionPercent), accent: 'green' },
  ];

  const repChart = metrics.repPerformance.map((r) => ({
    name: r.name.split(' ')[0],
    Converted: r.converted,
    Active: r.active,
  }));

  return (
    <AppLayout title="Dashboard">
      <div className="page-heading">
        <div>
          <h1>Sales Dashboard</h1>
          <p>Overview of customers, leads and pipeline performance</p>
        </div>
      </div>

      <div className="kpi-grid">
        {kpis.map((kpi) => (
          <KPICard key={kpi.label} {...kpi} />
        ))}
      </div>

      <div className="chart-grid">
        <section className="card">
          <h2 className="card__title">Sales Pipeline Funnel</h2>
          {funnelData.every((s) => s.value === 0) ? (
            <EmptyState title="No leads yet" message="Add leads to see the pipeline funnel." />
          ) : (
            <ResponsiveContainer width="100%" height={280}>
              <FunnelChart>
                <Tooltip formatter={(value) => [value + ' leads', 'Count']} />
                <Funnel dataKey="value" data={funnelData} isAnimationActive>
                  <LabelList position="right" fill="#374151" stroke="none" dataKey="name" />
                  <LabelList position="inside" fill="#ffffff" stroke="none" dataKey="value" />
                </Funnel>
              </FunnelChart>
            </ResponsiveContainer>
          )}
        </section>

        <section className="card">
          <h2 className="card__title">Leads by Status</h2>
          {metrics.totalLeads === 0 ? (
            <EmptyState title="No leads yet" message="Add leads to see the status breakdown." />
          ) : (
            <ResponsiveContainer width="100%" height={280}>
              <BarChart data={metrics.leadsByStatus}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e5e7eb" />
                <XAxis dataKey="status" tick={{ fontSize: 12 }} stroke="#6b7280" />
                <YAxis allowDecimals={false} tick={{ fontSize: 12 }} stroke="#6b7280" />
                <Tooltip />
                <Bar dataKey="count" name="Leads" radius={[6, 6, 0, 0]}>
                  {metrics.leadsByStatus.map((entry) => (
                    <Cell key={entry.status} fill={STATUS_COLORS[entry.status]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          )}
        </section>
      </div>

      <section className="card">
        <h2 className="card__title">Lead Performance by Sales Representative</h2>
        {metrics.repPerformance.length === 0 ? (
          <EmptyState title="No representatives" message="Register representatives to compare performance." />
        ) : (
          <ResponsiveContainer width="100%" height={280}>
            <BarChart data={repChart}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e5e7eb" />
              <XAxis dataKey="name" tick={{ fontSize: 12 }} stroke="#6b7280" />
              <YAxis allowDecimals={false} tick={{ fontSize: 12 }} stroke="#6b7280" />
              <Tooltip />
              <Legend />
              <Bar dataKey="Converted" fill="#15803d" radius={[6, 6, 0, 0]} />
              <Bar dataKey="Active" fill="#f08c1d" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        )}
      </section>

      <section className="card">
        <h2 className="card__title">Recent Leads</h2>
        <DataTable
          columns={[
            { key: 'title', label: 'Lead Title' },
            { key: 'customerId', label: 'Customer', render: (row) => customerName(row.customerId) },
            { key: 'representativeId', label: 'Representative', render: (row) => repName(row.representativeId) },
            {
              key: 'estimatedValue',
              label: 'Est. Value',
              render: (row) => formatRupees(row.estimatedValue),
            },
            { key: 'expectedCloseDate', label: 'Expected Close', render: (row) => formatDate(row.expectedCloseDate) },
            { key: 'status', label: 'Status', render: (row) => <StatusBadge status={row.status} /> },
          ]}
          rows={recentLeads}
          empty="No leads registered yet."
        />
      </section>
    </AppLayout>
  );
}
