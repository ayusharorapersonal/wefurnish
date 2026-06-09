export const currentUser = {
  name: 'Ayush Arora',
  initials: 'AA',
  role: 'admin', // 'admin' | 'staff'
  staffId: null,
};

export const stats = [
  { label: 'Active Projects', value: '24', delta: '↑ 3 this week', deltaType: 'up', accent: 'gold' },
  { label: 'Revenue (Jun)', value: '₹4.2L', delta: '↑ 18% vs May', deltaType: 'up', accent: 'green' },
  { label: 'Pending Payments', value: '₹1.8L', delta: '6 overdue', deltaType: 'down', accent: 'amber' },
  { label: 'Open Inquiries', value: '12', delta: '3 need follow-up', deltaType: 'neutral', accent: 'blue' },
  { label: 'Material Pending', value: '5', delta: 'orders not received', deltaType: 'down', accent: 'red' },
];

export const projects = [
  { id: 1, customer: 'Priya Sharma', rooms: 'Master BR + Hall', stage: 'Stitching', stageColor: 'blue', amount: '₹42,000', status: 'Advance Paid', statusColor: 'amber' },
  { id: 2, customer: 'Ramesh Gupta', rooms: 'Living Room', stage: 'Installation', stageColor: 'green', amount: '₹28,500', status: 'Full Paid', statusColor: 'green' },
  { id: 3, customer: 'Meena Joshi', rooms: '4 BHK', stage: 'Material Order', stageColor: 'amber', amount: '₹95,000', status: 'Advance Paid', statusColor: 'amber' },
  { id: 4, customer: 'Ajay Pillai', rooms: 'Kids Room', stage: 'Measurement', stageColor: 'gold', amount: '₹15,200', status: 'Pending', statusColor: 'red' },
  { id: 5, customer: 'Sunita Rao', rooms: 'Dining + Balcony', stage: 'Fabric Ordered', stageColor: 'blue', amount: '₹33,000', status: 'Advance Paid', statusColor: 'amber' },
];

export const pipeline = [
  { stage: 'Measurement', count: 6, color: '#60a5fa' },
  { stage: 'Fabric Ordering', count: 4, color: '#fbbf24' },
  { stage: 'Stitching', count: 7, color: '#c9a96e' },
  { stage: 'Installation', count: 5, color: '#4ade80' },
  { stage: 'Payment Pending', count: 2, color: '#f87171' },
];

export const alerts = [
  { id: 1, text: 'Payment overdue — Suresh K. (₹18,000)', sub: '3 days overdue', color: '#f87171' },
  { id: 2, text: 'Fabric not received — Meena Joshi project', sub: 'Expected 3 Jun · 4 days late', color: '#fbbf24' },
  { id: 3, text: 'Quotation pending approval — Ajay Pillai', sub: 'Sent 2 days ago', color: '#60a5fa' },
  { id: 4, text: 'Installation complete — Ramesh Gupta · Feedback link sent', sub: 'Today, 11:30 AM', color: '#4ade80' },
  { id: 5, text: 'Purchase order rejected — Supplier A (Out of stock)', sub: 'Today, 9:15 AM', color: '#fbbf24' },
];

export const tasks = [
  { id: 1, text: 'Visit Priya Sharma for measurement', assignee: 'rajan', name: 'Rajan Kumar', initials: 'RK', time: '10:00 AM', project: 'Priya Sharma', done: true, priority: 'green' },
  { id: 2, text: 'Follow up — Meena Joshi fabric delay', assignee: 'sundar', name: 'Sundar V.', initials: 'SV', time: '2:00 PM', project: 'Meena Joshi', done: false, priority: 'amber' },
  { id: 3, text: 'Send quotation to Ajay Pillai via WhatsApp', assignee: 'sundar', name: 'Sundar V.', initials: 'SV', time: '3:30 PM', project: 'Ajay Pillai', done: false, priority: 'blue' },
  { id: 4, text: 'Collect full payment — Sunita Rao', assignee: 'preethi', name: 'Preethi R.', initials: 'PR', time: 'EOD', project: 'Sunita Rao', done: false, priority: 'red' },
  { id: 5, text: 'Material handover to tailor — Ramesh project', assignee: 'rajan', name: 'Rajan Kumar', initials: 'RK', time: '9:00 AM', project: 'Ramesh Gupta', done: true, priority: 'green' },
  { id: 6, text: 'Stitching check — Priya Sharma (mid-process)', assignee: 'madhuri', name: 'Madhuri P.', initials: 'MP', time: '11:00 AM', project: 'Priya Sharma', done: false, priority: 'gold' },
  { id: 7, text: 'Confirm installation date — Ramesh Gupta', assignee: 'arjun', name: 'Arjun K.', initials: 'AK', time: '1:00 PM', project: 'Ramesh Gupta', done: false, priority: 'blue' },
  { id: 8, text: 'Roman blind stitching — Sunita Rao', assignee: 'madhuri', name: 'Madhuri P.', initials: 'MP', time: '3:00 PM', project: 'Sunita Rao', done: true, priority: 'green' },
  { id: 9, text: 'Send payment reminder — Suresh K.', assignee: 'preethi', name: 'Preethi R.', initials: 'PR', time: '12:00 PM', project: 'Suresh K.', done: false, priority: 'red' },
  { id: 10, text: 'Measurement entry for Ajay Pillai into system', assignee: 'rajan', name: 'Rajan Kumar', initials: 'RK', time: '4:00 PM', project: 'Ajay Pillai', done: false, priority: 'amber' },
];

export const kpiData = [
  { name: 'Rajan Kumar', initials: 'RK', role: 'Measurement', score: 88 },
  { name: 'Sundar V.', initials: 'SV', role: 'Sales', score: 74 },
  { name: 'Madhuri P.', initials: 'MP', role: 'Tailor', score: 92 },
  { name: 'Arjun K.', initials: 'AK', role: 'Installation', score: 61 },
  { name: 'Preethi R.', initials: 'PR', role: 'Accounts', score: 85 },
];

export const weekRevenue = [30, 55, 40, 75, 90, 60, 80];

export const inquiries = [
  { id: 'INQ-001', customer: 'Vikram Shah', phone: '9876543210', email: 'vikram@email.com', product: 'Curtains + Roman Blinds', source: 'Walk-in', status: 'New', date: '07 Jun 2026', followUp: '09 Jun 2026' },
  { id: 'INQ-002', customer: 'Deepa Nair', phone: '9123456780', email: 'deepa@email.com', product: 'Curtains (Full Home)', source: 'Referral', status: 'Follow-up', date: '06 Jun 2026', followUp: '08 Jun 2026' },
  { id: 'INQ-003', customer: 'Harish Mehta', phone: '9988776655', email: 'harish@email.com', product: 'Roman Blinds', source: 'Instagram', status: 'Quotation Sent', date: '05 Jun 2026', followUp: '07 Jun 2026' },
  { id: 'INQ-004', customer: 'Anita Reddy', phone: '9871234560', email: 'anita@email.com', product: 'Curtains + Rods', source: 'Walk-in', status: 'Converted', date: '04 Jun 2026', followUp: '-' },
  { id: 'INQ-005', customer: 'Suresh Pillai', phone: '9765432109', email: 'suresh@email.com', product: 'Sheers + Blackout', source: 'WhatsApp', status: 'New', date: '07 Jun 2026', followUp: '10 Jun 2026' },
];
