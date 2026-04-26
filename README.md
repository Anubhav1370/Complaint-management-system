# E-Grievance Portal - Complete Workflow System

A comprehensive MERN stack application implementing the complete grievance resolution workflow from student complaint submission to anonymous feedback.

## 🚀 Quick Start

### One-Click Setup
1. **Double-click `start-unified.bat`** - This will:
   - Check and start MongoDB
   - Install all dependencies
   - Start backend (port 5000) and frontend (port 3000)
   - Seed test data
   - Open the application in your browser

### Manual Setup (if needed)
```bash
# Backend
cd backend
npm install
npm start

# Frontend (new terminal)
cd frontend
npm install
npm start
```

## 📋 Complete Workflow

### 1. **Student Registration & Login**
- Students register with Roll Number, Department, Admission Year, Email
- System auto-generates password (can be changed later)
- Students log in to access their portal

### 2. **Complaint Lodging**
- Student selects complaint category (Academic, Administrative, Infrastructure, etc.)
- Enters complaint title and detailed description
- System generates unique Complaint ID (2 letters + 4 digits)
- Complaint status: **"Submitted"**
- Complaint sent to **SGRC Head** for review

### 3. **SGRC Head Assignment**
- SGRC Head views all submitted complaints
- Can assign complaints to:
  - **Department HOD** (for department-specific issues)
  - **Specific Faculty/Teacher** (for direct resolution)
- Status updates to **"Assigned"**
- Student receives notification of assignment

### 4. **Department/Faculty Resolution**
- Assigned authority (HOD/Coordinator/Faculty) receives complaint
- Can update complaint status and add comments
- Status progression: **"In Progress"** → **"Resolved"**
- Student receives status updates throughout the process

### 5. **Anonymous Feedback**
- Once complaint is **"Resolved"**, student can provide feedback
- Feedback is completely **anonymous** (student details hidden)
- Rating system (1-5 stars) + optional comments
- Feedback stored for system improvement

## 🗄️ Database Structure

### **Student Database**
- Roll Number, Department, Admission Year, Email, Password
- Student details remain anonymous in complaint resolution

### **Admin Database**
- **SGRC Head**: Overall complaint management
- **Department HODs**: Department-specific complaint handling
- **Coordinators**: Specialized complaint categories
- **Faculty**: Direct complaint resolution

### **Grievance Database**
- Complaint ID, Description, Status tracking
- Assignment history and workflow tracking
- Anonymous feedback storage
- Complete audit trail

## 🔐 Test Credentials

### **Administrators**
- **SGRC Head**: `sgrc_head` / `sgrc123`
- **CS HOD**: `computer_science_hod` / `hod123`
- **EC HOD**: `electronics_hod` / `hod123`
- **ME HOD**: `mechanical_hod` / `hod123`
- **CE HOD**: `civil_hod` / `hod123`
- **EE HOD**: `electrical_hod` / `hod123`

### **Students**
- **CS Student**: `CS2023001` / `student123`
- **EC Student**: `EC2023001` / `student123`
- **ME Student**: `ME2023001` / `student123`
- **CE Student**: `CE2023001` / `student123`
- **EE Student**: `EE2023001` / `student123`

## 🌐 Access URLs

- **Frontend Application**: http://localhost:3000
- **Backend API**: http://localhost:5000
- **API Documentation**: http://localhost:5000/api

## 📊 API Endpoints

### **Student Endpoints**
- `POST /api/student/register` - Student registration
- `POST /api/student/login` - Student login
- `POST /api/student/complaint` - Submit complaint
- `GET /api/student/complaints` - View student's complaints
- `POST /api/student/feedback/:complaintId` - Submit anonymous feedback

### **Admin Endpoints**
- `POST /api/admin/login` - Admin login
- `GET /api/admin/complaints` - View all complaints
- `PUT /api/admin/assign/:complaintId` - Assign complaint
- `PUT /api/admin/update-status/:complaintId` - Update complaint status
- `GET /api/admin/dashboard` - Admin dashboard data

## 🔄 Workflow Flowchart

```
[Student Registration] → [Student Login] → [Lodge Complaint]
                                                      ↓
[Generate Complaint ID] → [Store in Grievance DB] → [Send to SGRC Head]
                                                      ↓
[SGRC Head Reviews] → [Assigns to Department/Teacher] → [Status: Assigned]
                                                      ↓
[Department/Faculty Receives] → [Updates Status] → [Resolves Complaint]
                                                      ↓
[Status: Resolved] → [Student Notified] → [Anonymous Feedback] → [End]
```

## 🛠️ Technical Features

- **JWT Authentication** for secure access
- **Role-based Access Control** (SGRC Head, HOD, Faculty, Student)
- **Real-time Status Updates** via API
- **File Upload Support** for complaint attachments
- **Anonymous Feedback System** for resolution quality
- **Complete Audit Trail** for all actions
- **Responsive Design** for all devices

## 🎯 Key Features

✅ **Complete Workflow Implementation**  
✅ **Anonymous Complaint Resolution**  
✅ **Role-based Assignment System**  
✅ **Real-time Status Tracking**  
✅ **Anonymous Feedback Collection**  
✅ **Department-wise Complaint Management**  
✅ **Secure Authentication**  
✅ **File Upload Support**  
✅ **Responsive UI/UX**  

## 🚀 Ready to Use!

The system is now configured to run as a complete, integrated unit with the exact workflow you specified. Just run `start-unified.bat` and the entire E-Grievance Portal will be up and running!