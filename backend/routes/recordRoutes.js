const express = require('express');
const HospitalRecord = require('../models/HospitalRecord');
const { verifyToken, authorizeRoles } = require('../middleware/auth');

const router = express.Router();

// GET /api/records - Filter by hospitalName, visitType, or qualityFlag
router.get('/', verifyToken, async (req, res) => {
  try {
    const { hospitalName, visitType, qualityFlag } = req.query;
    const filter = {};

    if (hospitalName) filter.hospitalName = hospitalName;
    if (visitType) filter.visitType = visitType;
    if (qualityFlag) filter.dataQualityFlags = qualityFlag;

    const records = await HospitalRecord.find(filter).sort({ admissionDate: -1 });
    res.json({ count: records.length, records });
  } catch (err) {
    res.status(500).json({ message: 'Failed to fetch records', error: err.message });
  }
});

// GET /api/records/summary - Data quality & billing summary
router.get('/summary', verifyToken, authorizeRoles('admin', 'doctor'), async (req, res) => {
  try {
    const totalRecords = await HospitalRecord.countDocuments();
    const flaggedRecords = await HospitalRecord.countDocuments({
      dataQualityFlags: { $exists: true, $ne: [] }
    });
    const billingAgg = await HospitalRecord.aggregate([
      { $group: { _id: null, totalBilling: { $sum: '$billingAmount' } } }
    ]);

    res.json({
      totalRecords,
      flaggedRecords,
      totalBilling: billingAgg[0]?.totalBilling || 0
    });
  } catch (err) {
    res.status(500).json({ message: 'Failed to load summary', error: err.message });
  }
});

module.exports = router;
