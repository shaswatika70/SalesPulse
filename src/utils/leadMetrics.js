// Business rules for lead metrics (single source of truth)

export const LEAD_STATUSES = ['New', 'Contacted', 'Qualified', 'Converted', 'Lost'];
export const TERMINAL_STATUSES = ['Converted', 'Lost'];
export const LEAD_SOURCES = ['Website', 'Referral', 'Cold Call', 'Trade Show', 'Social Media', 'Email Campaign'];

export function isLeadActive(lead) {
  return !TERMINAL_STATUSES.includes(lead.status);
}

export function buildDashboardMetrics(leads, customers, representatives) {
  const totalLeads = leads.length;
  const activeLeads = leads.filter(isLeadActive).length;
  const convertedLeads = leads.filter((l) => l.status === 'Converted').length;
  const lostLeads = leads.filter((l) => l.status === 'Lost').length;

  const pipelineValue = leads
    .filter(isLeadActive)
    .reduce((sum, l) => sum + (Number(l.estimatedValue) || 0), 0);

  const conversionPercent = totalLeads === 0 ? 0 : (convertedLeads / totalLeads) * 100;

  const leadsByStatus = LEAD_STATUSES.map((status) => ({
    status,
    count: leads.filter((l) => l.status === status).length,
  }));

  const funnelStages = [
    { stage: 'New', count: 0, value: 0 },
    { stage: 'Contacted', count: 0, value: 0 },
    { stage: 'Qualified', count: 0, value: 0 },
    { stage: 'Converted', count: 0, value: 0 },
  ];
  leads.forEach((l) => {
    const stage = funnelStages.find((s) => s.stage === l.status);
    if (stage) {
      stage.count += 1;
      stage.value += Number(l.estimatedValue) || 0;
    }
  });

  const repPerformance = representatives.map((rep) => {
    const repLeads = leads.filter((l) => l.representativeId === rep.id);
    const repConverted = repLeads.filter((l) => l.status === 'Converted').length;
    return {
      id: rep.id,
      name: rep.name,
      total: repLeads.length,
      converted: repConverted,
      active: repLeads.filter(isLeadActive).length,
      pipelineValue: repLeads
        .filter(isLeadActive)
        .reduce((sum, l) => sum + (Number(l.estimatedValue) || 0), 0),
      conversionRate: repLeads.length === 0 ? 0 : (repConverted / repLeads.length) * 100,
    };
  });

  return {
    totalCustomers: customers.length,
    totalLeads,
    activeLeads,
    convertedLeads,
    lostLeads,
    pipelineValue,
    conversionPercent,
    leadsByStatus,
    funnelStages,
    repPerformance,
  };
}
