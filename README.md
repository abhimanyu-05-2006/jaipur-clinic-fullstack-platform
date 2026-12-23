# 🏥 Jaipur Clinic — Clinical Claims & TPA Audit Platform

**A Full-Stack Healthcare Claims Auditing & Data Quality Management System**

A modern clinical audit platform designed to streamline hospital claim verification, TPA (Third-Party Administrator) workflows, diagnosis normalization, and healthcare data quality validation.

The platform helps identify inconsistencies in clinical records, standardize diagnosis information using ICD-10 mappings, and provide an organized dashboard for reviewing audit findings.

---

## ✨ Key Features

### 🔍 Clinical Audit Engine
- Automated validation of clinical and patient records.
- ICD-10 diagnosis normalization and mapping.
- Detection of free-text and unstandardized diagnoses.
- Missing discharge date identification.
- Duplicate patient ID detection.
- Data quality flags for potentially inconsistent records.

### 🔐 Authentication & Access Control
- JWT-based authentication.
- Role-based access control (RBAC).
- Protected API endpoints.
- Secure environment-based configuration.
- MongoDB-backed data persistence.

### 📊 Audit Dashboard
- Interactive React-based dashboard.
- Centralized clinical record management.
- Filter and review audit flags.
- Record verification workflow.
- Clear visibility into data quality issues.

---

## 🛠️ Technology Stack

| Layer | Technologies |
|---|---|
| Frontend | React, Vite |
| Backend | Node.js, Express.js |
| Database | MongoDB, Mongoose |
| Authentication | JWT |
| API | REST API |
| Development | Git, npm |

---

## 🏗️ Project Architecture

```text
hospital-full-stack-platform/
│
├── backend/
│   ├── .env.example
│   ├── server.js
│   └── seed.js
│
├── frontend/
│   └── vite.config.*
│
├── .gitignore
└── README.md
```

### System Workflow

```text
Clinical Patient Records
          |
          ▼
   Express REST API
          |
          ▼
   Clinical Audit Engine
          |
          ├── ICD-10 Normalization
          ├── Missing Data Detection
          ├── Duplicate ID Detection
          └── Data Quality Validation
          |
          ▼
      MongoDB
          |
          ▼
    React Dashboard
          |
          ▼
   Audit & Verification
```

---

## 🚀 Getting Started

### 1. Clone the Repository

```bash
git clone <YOUR_REPOSITORY_URL>
cd hospital-full-stack-platform
```

### 2. Backend Setup

```bash
cd backend
npm install
```

Create `backend/.env` using `backend/.env.example`.

Configure the following environment variables:

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_ACCESS_SECRET=your_strong_random_access_secret
JWT_REFRESH_SECRET=your_strong_random_refresh_secret
CORS_ORIGIN=https://your-vercel-app.vercel.app
```

Start the backend:

```bash
npm start
```

### Render Deployment

Deploy the backend with the included `render.yaml`. In the Render dashboard,
set these environment variables for the `jaipur-clinic-api` service:

- `MONGO_URI`: a real MongoDB Atlas connection string
- `JWT_ACCESS_SECRET`: a long random value
- `JWT_REFRESH_SECRET`: a different long random value
- `CORS_ORIGIN`: the deployed frontend URL

Do not commit a real `MONGO_URI` or JWT secret. Never use `USERNAME`,
`PASSWORD`, `<password>`, or another placeholder value in Render. In MongoDB
Atlas, allow the Render service network through Atlas Network Access and use a
database user with access to the application database.

### 3. Seed Demo Data

```bash
node seed.js
```

Run this only when the demo database is configured and you understand whether the seed script overwrites existing records.

### 4. Frontend Setup

Open another terminal:

```bash
cd frontend
npm install
npm run dev
```

Open the local development URL displayed by Vite.

---

## 🔒 Security & Privacy

Security is an important consideration for healthcare-related applications.

- Keep database credentials and JWT secrets in environment variables.
- Never commit `.env` files or private credentials.
- Use `.env.example` for documenting required configuration.
- Enforce authentication on protected API routes.
- Validate and sanitize incoming API requests.
- Apply role-based authorization on sensitive operations.
- Avoid exposing personally identifiable patient information.
- Use synthetic demo records instead of real patient data.
- Configure MongoDB network access with restricted permissions.
- Use HTTPS in production environments.

**Privacy Notice:** This project is intended for development and demonstration purposes. Do not upload real patient records, medical documents, or sensitive healthcare information to a public repository.

---

## 🧪 Planned Improvements

- Advanced ICD-10 mapping and validation.
- Detailed audit history and activity logs.
- Exportable audit reports.
- Advanced role and permission management.
- Improved clinical data quality analytics.
- Automated testing and API documentation.

---

## 🎯 Project Objective

To demonstrate how full-stack development, healthcare data standardization, authentication, and automated validation can be combined to build a structured clinical claims auditing platform.

---

## 👨‍💻 Development

Built as a healthcare technology project focused on clinical data quality, claims auditing, and secure application architecture.

**Project:** Jaipur Clinic TPA Audit Platform  
**Category:** Healthcare Technology / HealthTech  
**Status:** Development

---

*Built with React, Node.js, Express, and MongoDB.*
