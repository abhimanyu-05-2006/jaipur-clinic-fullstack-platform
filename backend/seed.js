const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
require('dotenv').config();
const HospitalRecord = require('./models/HospitalRecord');
const User = require('./models/User');

const rawRecords = [
  {
    hospitalName: 'SMS Hospital Jaipur',
    patientExternalId: 'SMS-101',
    patientName: 'Ramesh Sharma',
    phone: '9829011111',
    visitType: 'IPD',
    rawDiagnosis: 'viral fever and severe headache',
    admissionDate: new Date('2026-11-01'),
    dischargeDate: new Date('2026-11-04'),
    billingAmount: 14500,
    claimStatus: 'Pending Audit'
  },
  {
    hospitalName: 'Fortis Escorts Jaipur',
    patientExternalId: 'FRT-889',
    patientName: 'Ramesh Sharma',
    phone: '9829011111',
    visitType: 'OPD',
    rawDiagnosis: 'J06.9',
    admissionDate: new Date('2026-11-18'),
    dischargeDate: new Date('2026-11-18'),
    billingAmount: 1200,
    claimStatus: 'Pending Audit'
  },
  {
    hospitalName: 'Narayana Multispeciality',
    patientExternalId: 'NRY-402',
    patientName: 'Sunita Verma',
    phone: '9829022222',
    visitType: 'IPD',
    rawDiagnosis: 'uncontrolled blood sugar high',
    admissionDate: new Date('2026-12-01'),
    dischargeDate: null,
    billingAmount: 32000,
    claimStatus: 'Pending Audit'
  },
  {
    hospitalName: 'Santokba Durlabhji',
    patientExternalId: 'SDMH-512',
    patientName: 'Mahesh Rathore',
    phone: '9829033333',
    visitType: 'LAB',
    rawDiagnosis: 'E11.9',
    admissionDate: new Date('2026-12-05'),
    dischargeDate: new Date('2026-12-05'),
    billingAmount: 2800,
    claimStatus: 'Verified'
  }
];

function normalizeRecord(rec, seenPhones) {
  const flags = [];
  let icdCode = rec.rawDiagnosis.trim();

  if (!/^[A-Z]\d{2}(\.\d+)?$/.test(icdCode)) {
    flags.push('FREE_TEXT_DIAGNOSIS');
    const lower = rec.rawDiagnosis.toLowerCase();
    if (lower.includes('fever')) icdCode = 'B34.9 (Mapped)';
    else if (lower.includes('sugar') || lower.includes('diabetes')) icdCode = 'E11.9 (Mapped)';
    else icdCode = 'R69 (Unclassified)';
  }

  if (!rec.dischargeDate) {
    flags.push('MISSING_DISCHARGE_DATE');
  }

  if (seenPhones.has(rec.phone)) {
    flags.push('DUPLICATE_PATIENT_ID');
  }
  seenPhones.add(rec.phone);

  return { ...rec, icdCode, dataQualityFlags: flags };
}

async function runSeed() {
  if (!process.env.MONGO_URI || process.env.MONGO_URI.includes('<cluster>')) {
    throw new Error('Set a real MONGO_URI in backend/.env before running seed.js');
  }

  await mongoose.connect(process.env.MONGO_URI);

  const hashedPassword = await bcrypt.hash('Admin@123', 10);
  await User.findOneAndUpdate(
    { email: 'admin@jaipurclinic.in' },
    {
      name: 'Dr. Abhimanyu (Admin)',
      email: 'admin@jaipurclinic.in',
      password: hashedPassword,
      role: 'admin'
    },
    { upsert: true, new: true }
  );

  await HospitalRecord.deleteMany({});
  const seenPhones = new Set();
  const cleaned = rawRecords.map((r) => normalizeRecord(r, seenPhones));
  const inserted = await HospitalRecord.insertMany(cleaned);

  console.log(`Seeded admin user + ${inserted.length} normalized hospital records.`);
  process.exit(0);
}

runSeed().catch((err) => {
  console.error('Seed error:', err.message);
  process.exit(1);
});
