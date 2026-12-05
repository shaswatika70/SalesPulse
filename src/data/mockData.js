// Fictional seed data used when VITE_USE_MOCKS is enabled

export const mockCustomers = [
  { id: 'CUST-001', name: 'Sunrise Textiles Ltd', contactPerson: 'Priya Sharma', email: 'priya@sunrisetextiles.in', phone: '+91 98200 11223', city: 'Mumbai', createdAt: '2025-01-12' },
  { id: 'CUST-002', name: 'Deccan Hardware Traders', contactPerson: 'Rahul Mehta', email: 'rahul@deccanhardware.co.in', phone: '+91 98450 33445', city: 'Bengaluru', createdAt: '2025-01-28' },
  { id: 'CUST-003', name: 'Gujarat Polymer Industries', contactPerson: 'Nisha Patel', email: 'nisha@gujaratpolymer.com', phone: '+91 99780 55667', city: 'Ahmedabad', createdAt: '2025-02-09' },
  { id: 'CUST-004', name: 'Chennai Auto Components', contactPerson: 'Arun Kumar', email: 'arun@chennaiauto.in', phone: '+91 90030 77889', city: 'Chennai', createdAt: '2025-02-21' },
  { id: 'CUST-005', name: 'Kaveri Foods Pvt Ltd', contactPerson: 'Sneha Iyer', email: 'sneha@kaverifoods.in', phone: '+91 91760 99001', city: 'Coimbatore', createdAt: '2025-03-05' },
  { id: 'CUST-006', name: 'Bengal Steel Works', contactPerson: 'Vikram Singh', email: 'vikram@bengalsteel.in', phone: '+91 98310 24680', city: 'Kolkata', createdAt: '2025-03-18' },
  { id: 'CUST-007', name: 'Nova Pharma Distributors', contactPerson: 'Anita Desai', email: 'anita@novapharma.in', phone: '+91 99201 35791', city: 'Pune', createdAt: '2025-04-02' },
  { id: 'CUST-008', name: 'Rajasthan Cement Supply', contactPerson: 'Mohan Lal', email: 'mohan@rajcement.in', phone: '+91 94140 86420', city: 'Jaipur', createdAt: '2025-04-15' },
];

export const mockRepresentatives = [
  { id: 'REP-001', name: 'Amit Verma', email: 'amit.verma@salespulse.in', phone: '+91 98000 10101', isActive: true, createdAt: '2025-01-05' },
  { id: 'REP-002', name: 'Deepa Nair', email: 'deepa.nair@salespulse.in', phone: '+91 98000 20202', isActive: true, createdAt: '2025-01-10' },
  { id: 'REP-003', name: 'Rohan Gupta', email: 'rohan.gupta@salespulse.in', phone: '+91 98000 30303', isActive: true, createdAt: '2025-01-22' },
  { id: 'REP-004', name: 'Farah Khan', email: 'farah.khan@salespulse.in', phone: '+91 98000 40404', isActive: false, createdAt: '2025-02-14' },
  { id: 'REP-005', name: 'Suresh Babu', email: 'suresh.babu@salespulse.in', phone: '+91 98000 50505', isActive: true, createdAt: '2025-03-01' },
];

export const mockLeads = [
  { id: 'LEAD-001', title: 'Bulk fabric order - Q3', customerId: 'CUST-001', representativeId: 'REP-001', source: 'Referral', estimatedValue: 1250000, expectedCloseDate: '2026-01-15', status: 'Qualified', createdAt: '2025-10-02', notes: '' },
  { id: 'LEAD-002', title: 'Annual hardware supply contract', customerId: 'CUST-002', representativeId: 'REP-002', source: 'Website', estimatedValue: 860000, expectedCloseDate: '2025-12-30', status: 'Converted', createdAt: '2025-09-18', notes: '' },
  { id: 'LEAD-003', title: 'Packaging material enquiry', customerId: 'CUST-003', representativeId: 'REP-001', source: 'Cold Call', estimatedValue: 420000, expectedCloseDate: '2026-02-10', status: 'Contacted', createdAt: '2025-10-25', notes: '' },
  { id: 'LEAD-004', title: 'Brake parts framework deal', customerId: 'CUST-004', representativeId: 'REP-003', source: 'Trade Show', estimatedValue: 2100000, expectedCloseDate: '2026-03-20', status: 'New', createdAt: '2025-11-05', notes: '' },
  { id: 'LEAD-005', title: 'Frozen foods distribution', customerId: 'CUST-005', representativeId: 'REP-005', source: 'Email Campaign', estimatedValue: 675000, expectedCloseDate: '2026-01-08', status: 'Converted', createdAt: '2025-08-30', notes: '' },
  { id: 'LEAD-006', title: 'Structural steel supply', customerId: 'CUST-006', representativeId: 'REP-002', source: 'Referral', estimatedValue: 1580000, expectedCloseDate: '2026-04-15', status: 'Qualified', createdAt: '2025-10-12', notes: '' },
  { id: 'LEAD-007', title: 'Excipient supply pilot', customerId: 'CUST-007', representativeId: 'REP-005', source: 'Social Media', estimatedValue: 390000, expectedCloseDate: '2025-12-20', status: 'Lost', createdAt: '2025-09-01', notes: '' },
  { id: 'LEAD-008', title: 'Cement bulk order monsoon stock', customerId: 'CUST-008', representativeId: 'REP-003', source: 'Website', estimatedValue: 940000, expectedCloseDate: '2026-02-28', status: 'Contacted', createdAt: '2025-11-11', notes: '' },
  { id: 'LEAD-009', title: 'Export fabric consignment', customerId: 'CUST-001', representativeId: 'REP-004', source: 'Trade Show', estimatedValue: 1750000, expectedCloseDate: '2026-05-10', status: 'New', createdAt: '2025-11-20', notes: '' },
  { id: 'LEAD-010', title: 'Retail chain tools bundle', customerId: 'CUST-002', representativeId: 'REP-001', source: 'Referral', estimatedValue: 560000, expectedCloseDate: '2026-01-25', status: 'New', createdAt: '2025-11-24', notes: '' },
];
