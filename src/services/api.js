// Centralized API wrapper.
// When VITE_USE_MOCKS is true (default), requests are served from localStorage
// mock data. When false, real HTTP calls are made against VITE_API_BASE_URL.

import { loadCollection, saveCollection, nextId } from './storage';
import {
  mockCustomers,
  mockRepresentatives,
  mockLeads,
} from '../data/mockData';
import { buildDashboardMetrics } from '../utils/leadMetrics';

const BASE_URL = import.meta.env.VITE_API_BASE_URL || '/api';
const USE_MOCKS = (import.meta.env.VITE_USE_MOCKS ?? 'true') !== 'false';

const LATENCY_MS = 250;

function delay(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export class ApiError extends Error {
  constructor(message, status) {
    super(message);
    this.status = status;
  }
}

async function request(path, options = {}) {
  const { method = 'GET', body } = options;

  if (USE_MOCKS) {
    return handleMockRequest(path, method, body);
  }

  const response = await fetch(BASE_URL + path, {
    method,
    headers: body ? { 'Content-Type': 'application/json' } : undefined,
    body: body ? JSON.stringify(body) : undefined,
  });

  if (!response.ok) {
    let message = 'Request failed with status ' + response.status;
    try {
      const data = await response.json();
      if (data && data.detail) message = data.detail;
    } catch {
      // keep default message
    }
    throw new ApiError(message, response.status);
  }

  if (response.status === 204) return null;
  return response.json();
}

function simulateLatency(data) {
  return delay(LATENCY_MS).then(() => structuredClone(data));
}

function getCollection(key, fallback) {
  let items = loadCollection(key, fallback);
  if (!loadCollection(key + ':seeded', false)) {
    saveCollection(key, fallback);
    saveCollection(key + ':seeded', true);
    items = fallback;
  }
  return items;
}

function ensureSeeded() {
  getCollection('customers', mockCustomers);
  getCollection('representatives', mockRepresentatives);
  getCollection('leads', mockLeads);
}

function notFound(resource) {
  throw new ApiError(resource + ' not found', 404);
}

async function handleMockRequest(path, method, body) {
  await delay(LATENCY_MS);
  ensureSeeded();

  const customers = getCollection('customers', mockCustomers);
  const representatives = getCollection('representatives', mockRepresentatives);
  const leads = getCollection('leads', mockLeads);

  const save = {
    customers: (items) => saveCollection('customers', items),
    representatives: (items) => saveCollection('representatives', items),
    leads: (items) => saveCollection('leads', items),
  };

  // Health
  if (path === '/health' && method === 'GET') {
    return { status: 'ok', mode: 'mock' };
  }

  // Dashboard
  if (path === '/dashboard' && method === 'GET') {
    return simulateLatency(
      buildDashboardMetrics(leads, customers, representatives)
    );
  }

  // Customers
  if (path === '/customers') {
    if (method === 'GET') return simulateLatency(customers);
    if (method === 'POST') {
      const record = { ...body, id: nextId('CUST', customers), createdAt: new Date().toISOString().slice(0, 10) };
      const updated = [...customers, record];
      save.customers(updated);
      return simulateLatency(record);
    }
  }

  const customerMatch = path.match(/^\/customers\/([^/]+)$/);
  if (customerMatch && method === 'PATCH') {
    const id = decodeURIComponent(customerMatch[1]);
    const index = customers.findIndex((c) => c.id === id);
    if (index === -1) notFound('Customer');
    const updated = customers.map((c, i) => (i === index ? { ...c, ...body } : c));
    save.customers(updated);
    return simulateLatency(updated[index]);
  }

  // Representatives
  if (path === '/representatives') {
    if (method === 'GET') return simulateLatency(representatives);
    if (method === 'POST') {
      const record = { ...body, id: nextId('REP', representatives), createdAt: new Date().toISOString().slice(0, 10) };
      const updated = [...representatives, record];
      save.representatives(updated);
      return simulateLatency(record);
    }
  }

  const repMatch = path.match(/^\/representatives\/([^/]+)$/);
  if (repMatch && method === 'PATCH') {
    const id = decodeURIComponent(repMatch[1]);
    const index = representatives.findIndex((r) => r.id === id);
    if (index === -1) notFound('Representative');
    const updated = representatives.map((r, i) => (i === index ? { ...r, ...body } : r));
    save.representatives(updated);
    return simulateLatency(updated[index]);
  }

  // Leads
  if (path === '/leads') {
    if (method === 'GET') return simulateLatency(leads);
    if (method === 'POST') {
      const record = {
        ...body,
        id: nextId('LEAD', leads),
        status: 'New', // business rule: new leads always start as New
        createdAt: new Date().toISOString().slice(0, 10),
      };
      const updated = [...leads, record];
      save.leads(updated);
      return simulateLatency(record);
    }
  }

  const leadMatch = path.match(/^\/leads\/([^/]+)$/);
  if (leadMatch && method === 'PATCH') {
    const id = decodeURIComponent(leadMatch[1]);
    const index = leads.findIndex((l) => l.id === id);
    if (index === -1) notFound('Lead');
    const current = leads[index];
    if (['Converted', 'Lost'].includes(current.status) && body.status && body.status !== current.status) {
      throw new ApiError('Converted and Lost leads cannot change status', 400);
    }
    const updated = leads.map((l, i) => (i === index ? { ...l, ...body } : l));
    save.leads(updated);
    return simulateLatency(updated[index]);
  }

  throw new ApiError('No mock handler for ' + method + ' ' + path, 404);
}

export const api = {
  get: (path) => request(path, { method: 'GET' }),
  post: (path, body) => request(path, { method: 'POST', body }),
  patch: (path, body) => request(path, { method: 'PATCH', body }),
};

export default api;
