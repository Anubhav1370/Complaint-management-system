require('dotenv').config({ path: './config.env' });

const mongoose = require('mongoose');
const { ROLES, DEPARTMENTS, STAFF_LEVELS } = require('./constants/domain');

const User = require('./models/User');
const Department = require('./models/Department');
const Employee = require('./models/Employee');
const Complaint = require('./models/Complaint');
const ComplaintHistory = require('./models/ComplaintHistory');

const DEPT_CODES = {
  'Water Department': 'WATER',
  'Electricity Department': 'ELECTRIC',
  'Road Maintenance': 'ROAD',
  Sanitation: 'SANIT'
};

function pass(u) {
  if (u === 'admin') return 'admin123';
  if (u === 'ops1') return 'ops123';
  if (u === 'citizen1') return 'citizen123';
  return 'pass123';
}

async function seed() {
  await mongoose.connect(process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/cms_portal');
  console.log('Connected to MongoDB');

  await Promise.all([
    User.deleteMany({}),
    Department.deleteMany({}),
    Employee.deleteMany({}),
    Complaint.deleteMany({}),
    ComplaintHistory.deleteMany({})
  ]);
  console.log('Cleared existing data');

  await User.create({
    username: 'admin',
    email: 'master.admin@cms.gov',
    password: pass('admin'),
    name: 'Master Administrator',
    role: ROLES.MASTER_ADMIN,
    phone: '18000000001',
    address: 'Government CMS — Head Office'
  });

  await User.create({
    username: 'ops1',
    email: 'admin.team@cms.gov',
    password: pass('ops1'),
    name: 'Administrative Team Lead',
    role: ROLES.ADMINISTRATIVE_TEAM,
    phone: '18000000002',
    address: 'Government CMS — Operations'
  });

  const sampleCreds = [];

  for (const name of DEPARTMENTS) {
    const code = DEPT_CODES[name];
    const dept = await Department.create({ code, name });

    const rolesPlan = [
      { suffix: 'chief', level: STAFF_LEVELS.CHIEF_OFFICER, title: 'Chief Officer' },
      { suffix: 'asst1', level: STAFF_LEVELS.ASSISTANT_OFFICER, title: 'Assistant Officer' },
      { suffix: 'asst2', level: STAFF_LEVELS.ASSISTANT_OFFICER, title: 'Assistant Officer' }
    ];
    for (let i = 1; i <= 6; i += 1) {
      rolesPlan.push({
        suffix: `emp${i}`,
        level: STAFF_LEVELS.EMPLOYEE,
        title: 'Department Employee'
      });
    }

    for (let idx = 0; idx < rolesPlan.length; idx += 1) {
      const rp = rolesPlan[idx];
      const username = `${code.toLowerCase()}_${rp.suffix}`;
      const staffUser = await User.create({
        username,
        email: `${username}@cms.gov`,
        password: pass(username),
        name: `${name.split('(')[0].trim()} — ${rp.title} ${idx + 1}`,
        role: ROLES.DEPARTMENT_OFFICIAL,
        department: name,
        employeeId: `${code}-U-${String(idx + 1).padStart(3, '0')}`,
        phone: `9${String(100000000 + idx + dept._id.toString().slice(-3)).slice(0, 9)}`,
        address: `${name} Office`
      });

      await Employee.create({
        user: staffUser._id,
        department: dept._id,
        staffLevel: rp.level,
        employeeName: staffUser.name,
        roleTitle: rp.title,
        email: staffUser.email,
        contact: staffUser.phone,
        departmentEmployeeId: `${code}-E-${String(idx + 1).padStart(3, '0')}`
      });

      if (rp.level === STAFF_LEVELS.CHIEF_OFFICER) {
        sampleCreds.push({ department: name, username, password: pass(username) });
      }
    }
  }

  const publicUser = await User.create({
    username: 'citizen1',
    email: 'citizen1@example.com',
    password: pass('citizen1'),
    name: 'Sample Citizen',
    role: ROLES.USER,
    phone: '9876500000',
    address: 'Ward 4, District HQ'
  });

  const waterDept = await Department.findOne({ code: 'WATER' });
  const pwdDept = await Department.findOne({ code: 'ROAD' });
  const electricDept = await Department.findOne({ code: 'ELECTRIC' });
  const pwdChief = await Employee.findOne({ department: pwdDept._id, staffLevel: STAFF_LEVELS.CHIEF_OFFICER });
  const waterChief = await Employee.findOne({ department: waterDept._id, staffLevel: STAFF_LEVELS.CHIEF_OFFICER });
  const electricEmp = await Employee.findOne({ department: electricDept._id, staffLevel: STAFF_LEVELS.EMPLOYEE });

  const samples = [
    {
      title: 'Street potholes on main road',
      category: 'Roads & Public Works',
      location: 'NH Bypass, Sector 2',
      priority: 'High',
      dept: pwdDept,
      emp: pwdChief,
      status: 'In Progress'
    },
    {
      title: 'Low water pressure in residential block',
      category: 'Water Supply',
      location: 'Block C, Lines 5–8',
      priority: 'Critical',
      dept: waterDept,
      emp: waterChief,
      status: 'Assigned'
    },
    {
      title: 'Garbage not cleared for three days',
      category: 'Sanitation & Waste',
      location: 'Municipal Market',
      priority: 'Medium',
      dept: null,
      emp: null,
      status: 'Submitted'
    },
    {
      title: 'Street light flickering',
      category: 'Electricity',
      location: 'Circle Road, Ward 9',
      priority: 'Low',
      dept: electricDept,
      emp: electricEmp,
      status: 'Referred'
    }
  ];

  for (const s of samples) {
    const doc = {
      user: publicUser._id,
      title: s.title,
      description: 'Sample complaint for the Complaint Management System demonstration portal.',
      category: s.category,
      location: s.location,
      priority: s.priority,
      status: s.status,
      acknowledgementSentAt: new Date()
    };
    if (s.dept) doc.assignedDepartment = s.dept._id;
    if (s.emp) doc.assignedEmployee = s.emp._id;

    const c = await Complaint.create(doc);
    await ComplaintHistory.create({
      complaint: c._id,
      action: 'Submitted',
      status: c.status,
      message: 'Seeded complaint for testing.',
      actorUser: publicUser._id,
      actorRole: ROLES.USER
    });
  }

  console.log('\nEnterprise seed complete');
  console.log('Master Admin: admin / admin123');
  console.log('Administrative Team: ops1 / ops123');
  console.log('Citizen: citizen1 / citizen123');
  console.log('\nChief Officer (one per department), example:');
  for (const s of sampleCreds.slice(0, 3)) {
    console.log(`  ${s.department}: ${s.username} / ${s.password}`);
  }

  await mongoose.disconnect();
}

if (require.main === module) {
  seed().catch((e) => {
    console.error(e);
    process.exit(1);
  });
}

module.exports = seed;
