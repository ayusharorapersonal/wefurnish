const BASE_URL = 'http://localhost:5000/api';
const getToken = () => localStorage.getItem('wf_token');
const headers = () => ({
  'Content-Type': 'application/json',
  ...(getToken() ? { Authorization: `Bearer ${getToken()}` } : {}),
});
const request = async (method, path, body) => {
  const res = await fetch(`${BASE_URL}${path}`, {
    method, headers: headers(),
    ...(body ? { body: JSON.stringify(body) } : {}),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.message || 'Request failed');
  return data;
};

export const api = {
  login:          (b) => request('POST', '/auth/login', b),
  getMe:          ()  => request('GET',  '/auth/me'),
  changePassword: (b) => request('PUT',  '/auth/change-password', b),

  dashboard: () => request('GET', '/dashboard'),

  getUsers:       ()       => request('GET',    '/users'),
  createUser:     (b)      => request('POST',   '/users', b),
  updateUser:     (id, b)  => request('PUT',    `/users/${id}`, b),
  deleteUser:     (id)     => request('DELETE', `/users/${id}`),
  resetPassword:  (id, b)  => request('PUT',    `/users/${id}/reset-password`, b),

  getRoles:    ()       => request('GET',    '/roles'),
  createRole:  (b)      => request('POST',   '/roles', b),
  updateRole:  (id, b)  => request('PUT',    `/roles/${id}`, b),
  deleteRole:  (id)     => request('DELETE', `/roles/${id}`),

  getCustomers:   ()       => request('GET',  '/customers'),
  getCustomer:    (id)     => request('GET',  `/customers/${id}`),
  createCustomer: (b)      => request('POST', '/customers', b),
  updateCustomer: (id, b)  => request('PUT',  `/customers/${id}`, b),

  getInquiries:   ()       => request('GET',  '/inquiries'),
  createInquiry:  (b)      => request('POST', '/inquiries', b),
  updateInquiry:  (id, b)  => request('PUT',  `/inquiries/${id}`, b),
  convertInquiry: (id, b)  => request('POST', `/inquiries/${id}/convert`, b),

  getProjects:      ()       => request('GET',  '/projects'),
  getProject:       (id)     => request('GET',  `/projects/${id}`),
  createProject:    (b)      => request('POST', '/projects', b),
  updateProject:    (id, b)  => request('PUT',  `/projects/${id}`, b),
  advanceStage:     (id, b)  => request('POST', `/projects/${id}/advance-stage`, b),
  saveMaterials:    (id, b)  => request('POST', `/projects/${id}/materials`, b),
  saveMeasurements: (id, b)  => request('POST', `/projects/${id}/measurements`, b),

  getMyTasks:  (date) => request('GET',    `/tasks${date ? `?date=${date}` : ''}`),
  getAllTasks:  ()     => request('GET',    '/tasks/all'),
  createTask:  (b)    => request('POST',   '/tasks', b),
  updateTask:  (id,b) => request('PUT',    `/tasks/${id}`, b),
  deleteTask:  (id)   => request('DELETE', `/tasks/${id}`),

  getPayments:        ()      => request('GET',  '/payments'),
  getProjectPayments: (id)    => request('GET',  `/payments/project/${id}`),
  createPayment:      (b)     => request('POST', '/payments', b),
  confirmPayment:     (id)    => request('PUT',  `/payments/${id}/confirm`),
};
