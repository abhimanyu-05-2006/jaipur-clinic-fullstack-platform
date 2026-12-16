const express = require('express');
const HospitalRecord = require('../models/HospitalRecord');
const { verifyToken, authorizeRoles } = require('../middleware/auth');
const {
  ALLOWED_HOSPITALS,
  ALLOWED_VISIT_TYPES,
  evaluateRecordQuality,
} = require('../utils/auditEngine');

const router = express.Router();

router.get('/', verifyToken, async (req, res) => {
  try {
    const { hospitalName, visitType, qualityFlag, search } = req.query;
    const filter = {};

    if (hospitalName && ALLOWED_HOSPITALS.includes(hospitalName)) {
      filter.hospitalName = hospitalName;
    }
    if (visitType && ALLOWED_VISIT_TYPES.includes(visitType)) {
      filter.visitType = visitType;
    }
    if (qualityFlag) {
      filter.dataQualityFlags = String(qualityFlag).trim();
    }
    if (search && String(search).trim()) {
      const q = String(search).trim().slice(0, 80);
      filter.$or = [
        { patientName: { $regex: q, $options: 'i' } },
        { patientExternalId: { $regex: q, $options: 'i' } },
        { icdCode: { $regex: q, $options: 'i' } },
        { rawDiagnosis: { $regex: q, $options: 'i' } },
      ];
    }

    const records = await HospitalRecord.find(filter).sort({ admissionDate: -1 });
    res.json({ count: records.length, records });
  } catch (err) {
    res.status(500).json({ message: 'Failed to fetch records' });
  }
});

router.get('/summary', verifyToken, authorizeRoles('admin', 'doctor'), async (req, res) => {
  try {
    const totalRecords = await HospitalRecord.countDocuments();
    const flaggedRecords = await HospitalRecord.countDocuments({
      dataQualityFlags: { $exists: true, $ne: [] },
    });
    const pendingAudits = await HospitalRecord.countDocuments({
      claimStatus: { $ne: 'Verified' },
    });
    const billingAgg = await HospitalRecord.aggregate([
      { $group: { _id: null, totalBilling: { $sum: '$billingAmount' } } },
    ]);

    res.json({
      totalRecords,
      flaggedRecords,
      pendingAudits,
      totalBilling: billingAgg[0]?.totalBilling || 0,
    });
  } catch (err) {
    res.status(500).json({ message: 'Failed to load summary' });
  }
});

router.post('/', verifyToken, authorizeRoles('admin', 'doctor'), async (req, res) => {
  try {
    const {
      hospitalName,
      patientExternalId,
      patientName,
      phone,
      visitType,
      rawDiagnosis,
      admissionDate,
      dischargeDate,
      billingAmount,
    } = req.body;

    if (!ALLOWED_HOSPITALS.includes(hospitalName)) {
      return res.status(400).json({ message: 'Invalid hospital selection' });
    }
    if (!ALLOWED_VISIT_TYPES.includes(visitType || 'OPD')) {
      return res.status(400).json({ message: 'Invalid visit type' });
    }
    if (!patientName || !String(patientName).trim()) {
      return res.status(400).json({ message: 'Patient name is required' });
    }
    const cleanPhone = String(phone || '').replace(/\D/g, '');
    if (cleanPhone.length < 10) {
      return res.status(400).json({ message: 'Valid phone number is required' });
    }
    if (!rawDiagnosis || !String(rawDiagnosis).trim()) {
      return res.status(400).json({ message: 'Diagnosis or ICD code is required' });
    }
    const numericBilling = Number(billingAmount);
    if (!Number.isFinite(numericBilling) || numericBilling < 0) {
      return res.status(400).json({ message: 'Billing amount must be a non-negative number' });
    }

    const existing = await HospitalRecord.find({}, 'phone');
    const seenPhones = new Set(
      existing.map((r) => String(r.phone || '').replace(/\D/g, '')).filter(Boolean)
    );

    const { icdCode, dataQualityFlags } = evaluateRecordQuality(
      { rawDiagnosis, phone: cleanPhone, dischargeDate },
      seenPhones
    );

    const created = await HospitalRecord.create({
      hospitalName,
      patientExternalId:
        (patientExternalId && String(patientExternalId).trim()) ||
        `JPR-${Date.now().toString().slice(-4)}`,
      patientName: String(patientName).trim(),
      phone: cleanPhone,
      visitType: visitType || 'OPD',
      rawDiagnosis: String(rawDiagnosis).trim(),
      icdCode,
      admissionDate: admissionDate ? new Date(admissionDate) : new Date(),
      dischargeDate: dischargeDate ? new Date(dischargeDate) : null,
      billingAmount: numericBilling,
      claimStatus: 'Pending Audit',
      dataQualityFlags,
    });

    res.status(201).json({ record: created });
  } catch (err) {
    res.status(400).json({ message: 'Failed to create record' });
  }
});

router.patch('/:id/verify', verifyToken, authorizeRoles('admin', 'doctor'), async (req, res) => {
  try {
    const updated = await HospitalRecord.findByIdAndUpdate(
      req.params.id,
      { claimStatus: 'Verified' },
      { new: true }
    );
    if (!updated) return res.status(404).json({ message: 'Record not found' });
    res.json({ record: updated });
  } catch (err) {
    res.status(400).json({ message: 'Failed to verify claim' });
  }
});

module.exports = router;
