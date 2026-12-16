const mongoose = require('mongoose');
require('dotenv').config();
const HospitalRecord = require('./models/HospitalRecord');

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
    billingAmount: 14500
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
    billingAmount: 1200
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
    billingAmount: 32000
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
    billingAmount: 2800
  }
];

function normalizeAndFlag(records) {
  const seenPhones = new Set();

  return records.map((rec) => {
    const flags = [];
    let icdCode = rec.rawDiagnosis;

    if (!/^[A-Z]\d{2}(\.\d+)?$/.test(rec.rawDiagnosis.trim())) {
      flags.push('FREE_TEXT_DIAGNOSIS');
      if (rec.rawDiagnosis.toLowerCase().includes('fever')) icdCode = 'B34.9 (Mapped)';
      else if (rec.rawDiagnosis.toLowerCase().includes('sugar')) icdCode = 'E11.9 (Mapped)';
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
  });
}

async function runSeed() {
  console.log('Connecting to MongoDB...');
  await mongoose.connect(process.env.MONGO_URI);
  console.log('Connected! Seeding records...');
  await HospitalRecord.deleteMany({});
  const cleaned = normalizeAndFlag(rawRecords);
  const inserted = await HospitalRecord.insertMany(cleaned);
  console.log(`Seeded ${inserted.length} hospital records successfully.`);
  process.exit(0);
}

runSeed().catch((err) => {
  console.error('Seed error:', err);
  process.exit(1);
});
