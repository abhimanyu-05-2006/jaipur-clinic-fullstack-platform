const ALLOWED_HOSPITALS = [
  'SMS Hospital Jaipur',
  'Fortis Escorts Jaipur',
  'Narayana Multispeciality',
  'Santokba Durlabhji',
];

const ALLOWED_VISIT_TYPES = ['OPD', 'IPD', 'LAB'];

function normalizeDiagnosis(rawDiagnosis = '') {
  const cleaned = String(rawDiagnosis).trim();
  if (!cleaned) {
    return {
      icdCode: 'R69 (Unclassified)',
      isFreeText: true,
    };
  }

  const icdPattern = /^[A-Z]\d{2}(\.\d+)?$/;
  if (icdPattern.test(cleaned)) {
    return {
      icdCode: cleaned,
      isFreeText: false,
    };
  }

  const lower = cleaned.toLowerCase();
  if (lower.includes('fever')) {
    return { icdCode: 'B34.9 (Mapped)', isFreeText: true };
  }
  if (lower.includes('sugar') || lower.includes('diabetes') || lower.includes('glyc')) {
    return { icdCode: 'E11.9 (Mapped)', isFreeText: true };
  }
  if (lower.includes('hypertension') || lower.includes('bp') || lower.includes('pressure')) {
    return { icdCode: 'I10 (Mapped)', isFreeText: true };
  }
  if (lower.includes('cough') || lower.includes('throat') || lower.includes('respiratory')) {
    return { icdCode: 'J06.9 (Mapped)', isFreeText: true };
  }

  return { icdCode: 'R69 (Unclassified)', isFreeText: true };
}

function evaluateRecordQuality(record, existingPhones = new Set()) {
  const flags = [];
  const { icdCode, isFreeText } = normalizeDiagnosis(record.rawDiagnosis);

  if (isFreeText) {
    flags.push('FREE_TEXT_DIAGNOSIS');
  }

  if (!record.dischargeDate) {
    flags.push('MISSING_DISCHARGE_DATE');
  }

  const normalizedPhone = String(record.phone || '').replace(/\D/g, '');
  if (normalizedPhone && existingPhones.has(normalizedPhone)) {
    flags.push('DUPLICATE_PATIENT_ID');
  }

  return {
    icdCode,
    normalizedPhone,
    dataQualityFlags: flags,
  };
}

module.exports = {
  ALLOWED_HOSPITALS,
  ALLOWED_VISIT_TYPES,
  normalizeDiagnosis,
  evaluateRecordQuality,
};
