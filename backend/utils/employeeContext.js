const Employee = require('../models/Employee');
const Department = require('../models/Department');

async function getEmployeeContext(userId) {
  const employee = await Employee.findOne({ user: userId, isActive: true })
    .populate('department', 'code name')
    .lean();
  if (!employee) return null;
  return employee;
}

async function departmentIdForUser(user) {
  if (!user || !user.department) return null;
  const dept = await Department.findOne({ name: user.department }).select('_id').lean();
  return dept ? dept._id : null;
}

module.exports = {
  getEmployeeContext,
  departmentIdForUser
};
