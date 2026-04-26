const { ROLES, STAFF_LEVELS } = require('../constants/domain');

const S = {
  SUBMITTED: 'Submitted',
  ASSIGNED: 'Assigned',
  IN_PROGRESS: 'In Progress',
  REFERRED: 'Referred',
  ON_HOLD: 'On Hold',
  RESOLVED: 'Resolved',
  CLOSED: 'Closed'
};

function canTransitionStatus(from, to) {
  const order = {
    [S.SUBMITTED]: [S.ASSIGNED],
    [S.ASSIGNED]: [S.IN_PROGRESS, S.REFERRED, S.ON_HOLD],
    [S.IN_PROGRESS]: [S.REFERRED, S.ON_HOLD, S.RESOLVED, S.IN_PROGRESS],
    [S.REFERRED]: [S.ASSIGNED, S.IN_PROGRESS, S.ON_HOLD],
    [S.ON_HOLD]: [S.IN_PROGRESS, S.ASSIGNED, S.REFERRED],
    [S.RESOLVED]: [S.CLOSED],
    [S.CLOSED]: []
  };
  const allowed = order[from];
  return Array.isArray(allowed) && allowed.includes(to);
}

function isAdminRole(role) {
  return role === ROLES.MASTER_ADMIN || role === ROLES.ADMINISTRATIVE_TEAM;
}

function canDepartmentReferOrEscalate(staffLevel) {
  return staffLevel === STAFF_LEVELS.CHIEF_OFFICER || staffLevel === STAFF_LEVELS.ASSISTANT_OFFICER;
}

function canDepartmentResolve(staffLevel) {
  return staffLevel === STAFF_LEVELS.CHIEF_OFFICER || staffLevel === STAFF_LEVELS.ASSISTANT_OFFICER;
}

function canInternalAssign(staffLevel) {
  return staffLevel === STAFF_LEVELS.CHIEF_OFFICER || staffLevel === STAFF_LEVELS.ASSISTANT_OFFICER;
}

module.exports = {
  STATUS: S,
  canTransitionStatus,
  isAdminRole,
  canDepartmentReferOrEscalate,
  canDepartmentResolve,
  canInternalAssign
};
