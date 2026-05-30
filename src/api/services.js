import api from './client.js';

export const authApi = {
  login: (email, password) => api.post('/api/auth/login', { email, password }),
  register: (payload) => api.post('/api/auth/register', payload),
  me: () => api.get('/api/auth/me'),
  forgotPassword: (email) => api.post('/api/auth/forgot-password', { email }),
  resetPassword: (token, password) => api.post('/api/auth/reset-password', { token, password }),
  updateProfile: (payload) => api.put('/api/auth/profile', payload),
};

export const superAdminApi = {
  dashboard: () => api.get('/api/super-admin/dashboard'),
  expiryNotifications: () => api.get('/api/super-admin/expiry-notifications'),
  listCompanies: (params) => api.get('/api/super-admin/companies', { params }),
  getCompany: (id) => api.get(`/api/super-admin/companies/${id}`),
  createCompany: (payload) => api.post('/api/super-admin/companies', payload),
  updateCompany: (id, payload) => api.put(`/api/super-admin/companies/${id}`, payload),
  setCompanyStatus: (id, status) => api.patch(`/api/super-admin/companies/${id}/status`, { status }),
  assignPlan: (id, planId) => api.post(`/api/super-admin/companies/${id}/assign-plan`, { planId }),
  deleteCompany: (id) => api.delete(`/api/super-admin/companies/${id}`),
  listAdmins: (params) => api.get('/api/super-admin/admins', { params }),
  updateAdmin: (id, payload) => api.put(`/api/super-admin/admins/${id}`, payload),
  deleteAdmin: (id) => api.delete(`/api/super-admin/admins/${id}`),
  listPlans: () => api.get('/api/super-admin/plans'),
  createPlan: (payload) => api.post('/api/super-admin/plans', payload),
  updatePlan: (id, payload) => api.put(`/api/super-admin/plans/${id}`, payload),
  deletePlan: (id) => api.delete(`/api/super-admin/plans/${id}`),
};

export const adminApi = {
  dashboard: () => api.get('/api/admin/dashboard'),
  company: () => api.get('/api/admin/company'),
  updateCompany: (payload) => api.put('/api/admin/company', payload),
};

export const domainApi = {
  dashboard: () => api.get('/api/dashboard'),

  // Clients
  listClients: () => api.get('/api/clients'),
  createClient: (payload) => api.post('/api/clients', payload),
  updateClient: (id, payload) => api.put(`/api/clients/${id}`, payload),

  // Quotes
  listQuotes: (params) => api.get('/api/quotes', { params }),
  getQuote: (id) => api.get(`/api/quotes/${id}`),
  createQuote: (payload) => api.post('/api/quotes', payload),
  updateQuote: (id, payload) => api.put(`/api/quotes/${id}`, payload),
  transitionQuote: (id, status) => api.post(`/api/quotes/${id}/status`, { status }),
  deleteQuote: (id) => api.delete(`/api/quotes/${id}`),

  // Invoices
  listInvoices: (params) => api.get('/api/invoices', { params }),
  getInvoice: (id) => api.get(`/api/invoices/${id}`),
  createInvoice: (payload) => api.post('/api/invoices', payload),
  recordPayment: (id, payload) => api.post(`/api/invoices/${id}/payment`, payload),
  remindInvoice: (id, channel) => api.post(`/api/invoices/${id}/remind`, { channel }),

  // Contracts
  contractTemplates: () => api.get('/api/contracts/templates'),
  listContracts: (params) => api.get('/api/contracts', { params }),
  getContract: (id) => api.get(`/api/contracts/${id}`),
  createContract: (payload) => api.post('/api/contracts', payload),
  sendContract: (id) => api.post(`/api/contracts/${id}/send`),

  // Proposals
  pipeline: () => api.get('/api/proposals/pipeline'),
  listProposals: (params) => api.get('/api/proposals', { params }),
  getProposal: (id) => api.get(`/api/proposals/${id}`),
  createProposal: (payload) => api.post('/api/proposals', payload),
  moveProposal: (id, stage, meta = {}) => api.post(`/api/proposals/${id}/stage`, { stage, ...meta }),
  addProposalActivity: (id, payload) => api.post(`/api/proposals/${id}/activity`, payload),

  // Sites
  listSites: () => api.get('/api/sites'),
  getSite: (id) => api.get(`/api/sites/${id}`),
  createSite: (payload) => api.post('/api/sites', payload),
  addTask: (id, payload) => api.post(`/api/sites/${id}/tasks`, payload),
  updateTask: (id, taskId, payload) => api.put(`/api/sites/${id}/tasks/${taskId}`, payload),

  // Time
  startTimer: (payload) => api.post('/api/time/start', payload),
  stopTimer: () => api.post('/api/time/stop'),
  runningTimer: () => api.get('/api/time/running'),
  logTime: (payload) => api.post('/api/time/log', payload),
  timeLogs: (params) => api.get('/api/time/logs', { params }),
  timeReport: (params) => api.get('/api/time/report', { params }),

  // Tax
  taxDeadlines: (country) => api.get('/api/tax/deadlines', { params: { country } }),
  calcVat: (amount, country) => api.post('/api/tax/calc-vat', { amount, country }),
  calcWht: (amount, country, serviceType) => api.post('/api/tax/calc-wht', { amount, country, serviceType }),

  // Cash flow & expenses
  cashflow: () => api.get('/api/cashflow'),
  cashflowForecast: (weeks) => api.get('/api/cashflow/forecast', { params: { weeks } }),
  listExpenses: (params) => api.get('/api/expenses', { params }),
  addExpense: (payload) => api.post('/api/expenses', payload),
  health: () => api.get('/api/health'),
};

export const plansApi = { list: () => api.get('/api/plans') };

export const notificationsApi = {
  list: () => api.get('/api/notifications'),
  markRead: (id) => api.put(`/api/notifications/${id}/read`),
  markAllRead: () => api.post('/api/notifications/read-all'),
};
