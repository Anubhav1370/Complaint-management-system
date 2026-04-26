require('dotenv').config({ path: './config.env' });

const mongoose = require('mongoose');
const { ROLES, STAFF_LEVELS, DEPARTMENTS } = require('./constants/domain');

const User = require('./models/User');
const Department = require('./models/Department');
const Employee = require('./models/Employee');
const Complaint = require('./models/Complaint');
const ComplaintHistory = require('./models/ComplaintHistory');
const Attachment = require('./models/Attachment');
const Comment = require('./models/Comment');

const departmentSeed = [
  { code: 'WATER', name: 'Water Department' },
  { code: 'ELEC', name: 'Electricity Department' },
  { code: 'ROAD', name: 'Road Maintenance' },
  { code: 'SAN', name: 'Sanitation' },
  { code: 'HEALTH', name: 'Health Services' },
  { code: 'TRANS', name: 'Transport Operations' },
  { code: 'REV', name: 'Revenue Department' },
  { code: 'IT', name: 'IT Services' }
];

async function seedWorkflowData() {
  await mongoose.connect(process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/egrievance_portal');
  console.log('Connected to MongoDB');

  await Promise.all([
    Attachment.deleteMany({}),
    Comment.deleteMany({}),
    ComplaintHistory.deleteMany({}),
    Complaint.deleteMany({}),
    Employee.deleteMany({}),
    Department.deleteMany({}),
    User.deleteMany({})
  ]);

  const admin = await User.create({
    username: 'admin',
    email: 'admin@dcms.local',
    password: 'admin123',
    name: 'System Admin',
    role: ROLES.MASTER_ADMIN,
    phone: '9000000000',
    address: 'HQ Control Room'
  });

  await User.create({
    username: 'ops1',
    email: 'ops1@dcms.local',
    password: 'ops123',
    name: 'Administrative Team',
    role: ROLES.ADMINISTRATIVE_TEAM,
    phone: '9000000001',
    address: 'Ops Center'
  });

  const departments = [];
  for (const d of departmentSeed) {
    if (!DEPARTMENTS.includes(d.name)) {
      throw new Error(`Department "${d.name}" is not allowed by constants`);
    }
    const dep = await Department.create(d);
    departments.push(dep);
  }

  const employeeStaff = [];
  for (const dep of departments) {
    const deptUsers = [
      {
        username: `${dep.code.toLowerCase()}_chief`,
        name: `${dep.name} Chief`,
        staffLevel: STAFF_LEVELS.CHIEF_OFFICER,
        roleTitle: 'Chief Officer'
      },
      {
        username: `${dep.code.toLowerCase()}_asst`,
        name: `${dep.name} Assistant`,
        staffLevel: STAFF_LEVELS.ASSISTANT_OFFICER,
        roleTitle: 'Assistant Officer'
      },
      {
        username: `${dep.code.toLowerCase()}_emp`,
        name: `${dep.name} Employee`,
        staffLevel: STAFF_LEVELS.EMPLOYEE,
        roleTitle: 'Department Employee'
      },
      {
        username: `${dep.code.toLowerCase()}_emp2`,
        name: `${dep.name} Employee 2`,
        staffLevel: STAFF_LEVELS.EMPLOYEE,
        roleTitle: 'Department Employee'
      },
      {
        username: `${dep.code.toLowerCase()}_emp3`,
        name: `${dep.name} Employee 3`,
        staffLevel: STAFF_LEVELS.EMPLOYEE,
        roleTitle: 'Department Employee'
      }
    ];

    for (let i = 0; i < deptUsers.length; i += 1) {
      const profile = deptUsers[i];
      const user = await User.create({
        username: profile.username,
        email: `${profile.username}@dcms.local`,
        password: 'pass123',
        name: profile.name,
        role: ROLES.DEPARTMENT_OFFICIAL,
        department: dep.name,
        employeeId: `${dep.code}-U-${i + 1}`,
        phone: `91${String(10000000 + i + dep.code.length).padStart(8, '0')}`,
        address: `${dep.name} Office`
      });

      const employee = await Employee.create({
        user: user._id,
        department: dep._id,
        staffLevel: profile.staffLevel,
        employeeName: user.name,
        roleTitle: profile.roleTitle,
        email: user.email,
        contact: user.phone,
        departmentEmployeeId: `${dep.code}-E-${i + 1}`,
        assignedComplaints: []
      });
      employeeStaff.push({ department: dep.name, name: employee.employeeName, email: employee.email, username: user.username });
    }
  }

  const users = [];
  for (let i = 1; i <= 10; i += 1) {
    const user = await User.create({
      username: `user${i}`,
      email: `user${i}@gmail.com`,
      password: 'user123',
      name: `User ${i}`,
      role: ROLES.USER,
      phone: `98${String(76543210 + i).padStart(8, '0')}`,
      address: `Test Address ${i}`
    });
    users.push(user);
  }

  const categoryMap = {
    'Water Department': 'Water Supply',
    'Electricity Department': 'Electricity',
    'Road Maintenance': 'Roads & Public Works',
    Sanitation: 'Sanitation & Waste',
    'Health Services': 'Health Services',
    'Transport Operations': 'Transport',
    'Revenue Department': 'Revenue & Tax',
    'IT Services': 'IT & Digital Services'
  };

  const complaintSeed = [
    { title: 'Pipeline leakage near market', dept: 'Water Department', priority: 'High', location: 'Main Market Road' },
    { title: 'No water supply in block C', dept: 'Water Department', priority: 'Medium', location: 'Block C Apartments' },
    { title: 'Power outage every evening', dept: 'Electricity Department', priority: 'High', location: 'Ward 7' },
    { title: 'Transformer sparking issue', dept: 'Electricity Department', priority: 'High', location: 'Industrial Line 2' },
    { title: 'Large potholes on school road', dept: 'Road Maintenance', priority: 'High', location: 'City School Junction' },
    { title: 'Damaged divider on highway', dept: 'Road Maintenance', priority: 'Medium', location: 'Highway Sector 4' },
    { title: 'Garbage not collected for 3 days', dept: 'Sanitation', priority: 'Medium', location: 'Central Market' },
    { title: 'Drain overflow in rainy area', dept: 'Sanitation', priority: 'High', location: 'Lowland Zone 2' },
    { title: 'Hospital queue mismanagement', dept: 'Health Services', priority: 'Low', location: 'District Hospital' },
    { title: 'Bus stand ticketing server down', dept: 'Transport Operations', priority: 'Medium', location: 'Main Bus Terminal' }
  ];

  for (let i = 0; i < complaintSeed.length; i += 1) {
    const row = complaintSeed[i];
    const dept = departments.find((d) => d.name === row.dept);
    const c = await Complaint.create({
      user: users[i % users.length]._id,
      title: row.title,
      description: `${row.title}. Reported by seeded test user for end-to-end workflow and dashboard validation.`,
      category: categoryMap[row.dept] || 'Other',
      location: row.location,
      priority: row.priority,
      status: 'Submitted',
      selectedDepartment: dept?._id,
      assignedDepartment: dept?._id,
      acknowledgementSentAt: new Date()
    });
    await ComplaintHistory.create({
      complaint: c._id,
      action: 'Submitted',
      status: 'Submitted',
      message: 'Complaint created in seed workflow data.',
      actorUser: users[i % users.length]._id,
      actorRole: ROLES.USER
    });
  }

  console.log('\nSeed completed successfully.');
  console.log(`Admin: ${admin.username} / admin123`);
  console.log('\n10 Test Users (password: user123):');
  for (const u of users) {
    console.log(`${u.username} | ${u.email}`);
  }
  console.log('\nEmployees by department:');
  for (const e of employeeStaff) {
    console.log(`${e.department}: ${e.username} | ${e.email}`);
  }

  await mongoose.disconnect();
}

if (require.main === module) {
  seedWorkflowData().catch((error) => {
    console.error(error);
    process.exit(1);
  });
}

module.exports = seedWorkflowData;
