const { describe, it } = require('node:test');
const assert = require('node:assert/strict');
const {
  normalizeDiagnosis,
  evaluateRecordQuality,
} = require('../utils/auditEngine');

describe('Clinical Audit & Normalization Engine', () => {
  it('keeps valid ICD-10 codes intact without FREE_TEXT_DIAGNOSIS flag', () => {
    const diag = normalizeDiagnosis('E11.9');
    assert.equal(diag.icdCode, 'E11.9');
    assert.equal(diag.isFreeText, false);

    const res = evaluateRecordQuality({
      rawDiagnosis: 'E11.9',
      phone: '9829033333',
      dischargeDate: new Date('2026-12-05'),
    });
    assert.deepEqual(res.dataQualityFlags, []);
  });

  it('maps free-text diagnoses and flags missing discharge + duplicate phone', () => {
    const seen = new Set(['9829011111']);
    const res = evaluateRecordQuality(
      {
        rawDiagnosis: 'viral fever and severe headache',
        phone: '9829011111',
        dischargeDate: null,
      },
      seen
    );

    assert.equal(res.icdCode, 'B34.9 (Mapped)');
    assert.ok(res.dataQualityFlags.includes('FREE_TEXT_DIAGNOSIS'));
    assert.ok(res.dataQualityFlags.includes('MISSING_DISCHARGE_DATE'));
    assert.ok(res.dataQualityFlags.includes('DUPLICATE_PATIENT_ID'));
  });
});
