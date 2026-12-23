const mongoose = require('mongoose');

const hospitalRecordSchema = new mongoose.Schema(
  {
    hospitalName: {
      type: String,
      enum: ['SMS Hospital Jaipur', 'Fortis Escorts Jaipur', 'Narayana Multispeciality', 'Santokba Durlabhji'],
      required: true
    },
    patientExternalId: { type: String, required: true },
    patientName: { type: String, required: true },
    phone: { type: String, required: true },
    visitType: { type: String, enum: ['OPD', 'IPD', 'LAB'], required: true },
    rawDiagnosis: { type: String, required: true },
    icdCode: { type: String, default: 'UNMAPPED' },
    admissionDate: { type: Date, required: true },
    dischargeDate: { type: Date, default: null },
    billingAmount: { type: Number, required: true },
    claimStatus: {
      type: String,
      enum: ['Pending Audit', 'Verified'],
      default: 'Pending Audit'
    },
    dataQualityFlags: [{ type: String }]
  },
  { timestamps: true }
);

module.exports = mongoose.model('HospitalRecord', hospitalRecordSchema);
