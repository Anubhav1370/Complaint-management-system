export const ROLES = {
  USER: 'USER',
  MASTER_ADMIN: 'MASTER_ADMIN',
  ADMINISTRATIVE_TEAM: 'ADMINISTRATIVE_TEAM',
  DEPARTMENT_OFFICIAL: 'DEPARTMENT_OFFICIAL'
};

export const DEPARTMENTS = [
  'Water Department',
  'Electricity Department',
  'Road Maintenance',
  'Sanitation',
  'Health Services',
  'Transport Operations',
  'Revenue Department',
  'IT Services'
];

export const COMPLAINT_CATEGORIES = [
  'Roads & Public Works',
  'Water Supply',
  'Electricity',
  'Sanitation & Waste',
  'Health Services',
  'Transport',
  'Revenue & Tax',
  'IT & Digital Services',
  'Other'
];

export const COMPLAINT_STATUSES = [
  'Submitted',
  'Assigned',
  'In Progress',
  'Referred',
  'On Hold',
  'Resolved',
  'Closed'
];

export const PRIORITY_LEVELS = ['Low', 'Medium', 'High', 'Critical'];

export const STAFF_LEVELS = {
  CHIEF_OFFICER: 'CHIEF_OFFICER',
  ASSISTANT_OFFICER: 'ASSISTANT_OFFICER',
  EMPLOYEE: 'EMPLOYEE'
};

export const isAdminLike = (role) =>
  role === ROLES.MASTER_ADMIN || role === ROLES.ADMINISTRATIVE_TEAM;
