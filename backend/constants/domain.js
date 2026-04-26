// Centralized domain constants — Complaint Management System (CMS)

const ROLES = Object.freeze({
  USER: 'USER',
  MASTER_ADMIN: 'MASTER_ADMIN',
  ADMINISTRATIVE_TEAM: 'ADMINISTRATIVE_TEAM',
  DEPARTMENT_OFFICIAL: 'DEPARTMENT_OFFICIAL'
});

/** Office rank within a department (stored on Employee) */
const STAFF_LEVELS = Object.freeze({
  CHIEF_OFFICER: 'CHIEF_OFFICER',
  ASSISTANT_OFFICER: 'ASSISTANT_OFFICER',
  EMPLOYEE: 'EMPLOYEE'
});

const DEPARTMENTS = Object.freeze([
  'Water Department',
  'Electricity Department',
  'Road Maintenance',
  'Sanitation',
  'Health Services',
  'Transport Operations',
  'Revenue Department',
  'IT Services'
]);

const COMPLAINT_CATEGORIES = Object.freeze([
  'Roads & Public Works',
  'Water Supply',
  'Electricity',
  'Sanitation & Waste',
  'Health Services',
  'Transport',
  'Revenue & Tax',
  'IT & Digital Services',
  'Other'
]);

const COMPLAINT_STATUSES = Object.freeze([
  'Submitted',
  'Assigned',
  'In Progress',
  'Referred',
  'On Hold',
  'Resolved',
  'Closed'
]);

const PRIORITY_LEVELS = Object.freeze(['Low', 'Medium', 'High', 'Critical']);

const ADMIN_ROLES = [ROLES.MASTER_ADMIN, ROLES.ADMINISTRATIVE_TEAM];

module.exports = {
  ROLES,
  STAFF_LEVELS,
  DEPARTMENTS,
  COMPLAINT_CATEGORIES,
  COMPLAINT_STATUSES,
  PRIORITY_LEVELS,
  ADMIN_ROLES
};
