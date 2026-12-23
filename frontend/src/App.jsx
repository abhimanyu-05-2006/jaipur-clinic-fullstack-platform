import { useEffect, useMemo, useState } from 'react';
import './App.css';

const configuredApiBase =
  import.meta.env.VITE_API_BASE_URL || import.meta.env.VITE_API_URL;
const API_BASE = configuredApiBase
  ? (configuredApiBase.replace(/\/+$/, '').endsWith('/api')
      ? configuredApiBase.replace(/\/+$/, '')
      : `${configuredApiBase.replace(/\/+$/, '')}/api`)
  : (import.meta.env.DEV ? 'http://localhost:5000/api' : '/api');

function BrandLogo({ size = 36 }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 36 36"
      fill="none"
      aria-hidden="true"
    >
      <rect
        x="1"
        y="1"
        width="34"
        height="34"
        rx="9"
        fill="#0f2428"
        stroke="#14b8a6"
        strokeWidth="2"
      />
      <path
        d="M18 8.5L25.5 11.8V17.6C25.5 22.8 22.3 26.8 18 28.5C13.7 26.8 10.5 22.8 10.5 17.6V11.8L18 8.5Z"
        fill="#0d9488"
        fillOpacity="0.24"
        stroke="#2dd4bf"
        strokeWidth="1.6"
      />
      <path
        d="M18 13.5V22.5M13.5 18H22.5"
        stroke="#5eead4"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
    </svg>
  );
}

function HospitalLogo({ name }) {
  if (name === 'SMS Hospital Jaipur') {
    return (
      <span className="hospital-logo-badge" style={{ color: '#38bdf8' }} title={name}>
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M12 3v18M3 12h18" strokeLinecap="round" />
          <circle cx="12" cy="12" r="9" />
        </svg>
      </span>
    );
  }
  if (name === 'Fortis Escorts Jaipur') {
    return (
      <span className="hospital-logo-badge" style={{ color: '#2dd4bf' }} title={name}>
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M12 21s-7-4.6-7-10.2A4.3 4.3 0 0 1 12 7.3a4.3 4.3 0 0 1 7 3.5C19 16.4 12 21 12 21Z" />
        </svg>
      </span>
    );
  }
  if (name === 'Narayana Multispeciality') {
    return (
      <span className="hospital-logo-badge" style={{ color: '#f59e0b' }} title={name}>
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M4 12h4l2-5 4 10 2-5h4" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </span>
    );
  }
  return (
    <span className="hospital-logo-badge" style={{ color: '#a78bfa' }} title={name}>
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <rect x="4" y="4" width="16" height="16" rx="3" />
        <path d="M12 8v8M8 12h8" strokeLinecap="round" />
      </svg>
    </span>
  );
}

function MetricLogo({ type }) {
  if (type === 'records') {
    return (
      <span className="metric-icon" style={{ color: '#2dd4bf' }} aria-hidden="true">
        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M3 21h18M6 21V7a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v14" />
          <path d="M12 9v6M9 12h6" strokeLinecap="round" />
        </svg>
      </span>
    );
  }
  if (type === 'flagged') {
    return (
      <span className="metric-icon" style={{ color: '#fbbf24' }} aria-hidden="true">
        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M12 3l8 3.5v5.5c0 5-3.4 9.3-8 10.8-4.6-1.5-8-5.8-8-10.8V6.5L12 3Z" />
          <path d="M12 8.5v4M12 15.5h.01" strokeLinecap="round" />
        </svg>
      </span>
    );
  }
  if (type === 'billing') {
    return (
      <span className="metric-icon" style={{ color: '#38bdf8' }} aria-hidden="true">
        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <rect x="2" y="5" width="20" height="14" rx="2.5" />
          <path d="M2 10h20" />
        </svg>
      </span>
    );
  }
  return (
    <span className="metric-icon" style={{ color: '#fb7185' }} aria-hidden="true">
      <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <circle cx="12" cy="12" r="9" />
        <path d="M12 7v5l3 2" strokeLinecap="round" />
      </svg>
    </span>
  );
}

const FALLBACK_RECORDS = [
  {
    _id: 'f-1',
    hospitalName: 'SMS Hospital Jaipur',
    patientExternalId: 'SMS-101',
    patientName: 'Ramesh Sharma',
    phone: '9829011111',
    visitType: 'IPD',
    rawDiagnosis: 'viral fever and severe headache',
    icdCode: 'B34.9 (Mapped)',
    billingAmount: 14500,
    claimStatus: 'Pending Audit',
    dataQualityFlags: ['FREE_TEXT_DIAGNOSIS'],
  },
  {
    _id: 'f-2',
    hospitalName: 'Fortis Escorts Jaipur',
    patientExternalId: 'FRT-889',
    patientName: 'Ramesh Sharma',
    phone: '9829011111',
    visitType: 'OPD',
    rawDiagnosis: 'J06.9',
    icdCode: 'J06.9',
    billingAmount: 1200,
    claimStatus: 'Pending Audit',
    dataQualityFlags: ['DUPLICATE_PATIENT_ID'],
  },
  {
    _id: 'f-3',
    hospitalName: 'Narayana Multispeciality',
    patientExternalId: 'NRY-402',
    patientName: 'Sunita Verma',
    phone: '9829022222',
    visitType: 'IPD',
    rawDiagnosis: 'uncontrolled blood sugar high',
    icdCode: 'E11.9 (Mapped)',
    billingAmount: 32000,
    claimStatus: 'Pending Audit',
    dataQualityFlags: ['FREE_TEXT_DIAGNOSIS', 'MISSING_DISCHARGE_DATE'],
  },
  {
    _id: 'f-4',
    hospitalName: 'Santokba Durlabhji',
    patientExternalId: 'SDMH-512',
    patientName: 'Mahesh Rathore',
    phone: '9829033333',
    visitType: 'LAB',
    rawDiagnosis: 'E11.9',
    icdCode: 'E11.9',
    billingAmount: 2800,
    claimStatus: 'Verified',
    dataQualityFlags: [],
  },
];

function formatINR(amount) {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(Number(amount || 0));
}

export default function App() {
  const [email, setEmail] = useState('admin@jaipurclinic.in');
  const [password, setPassword] = useState('Admin@123');
  const [token, setToken] = useState(localStorage.getItem('accessToken') || '');
  const [records, setRecords] = useState([]);
  const [summary, setSummary] = useState(null);
  const [hospitalFilter, setHospitalFilter] = useState('');
  const [visitFilter, setVisitFilter] = useState('');
  const [flagFilter, setFlagFilter] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [error, setError] = useState('');
  const [auditItem, setAuditItem] = useState(null);
  const [showAddModal, setShowAddModal] = useState(false);
  const [newForm, setNewForm] = useState({
    hospitalName: 'SMS Hospital Jaipur',
    patientExternalId: '',
    patientName: '',
    phone: '',
    visitType: 'OPD',
    rawDiagnosis: '',
    billingAmount: '',
    dischargeDate: '2026-12-16',
  });

  async function handleLogin(e) {
    e.preventDefault();
    setError('');
    try {
      const res = await fetch(`${API_BASE}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Authentication failed');
      const accessToken = data.accessToken || data.token || '';
      if (!accessToken) throw new Error('No access token returned');
      localStorage.setItem('accessToken', accessToken);
      setToken(accessToken);
    } catch (err) {
      setError(err.message);
    }
  }

  async function fetchLiveData(currentToken) {
    if (!currentToken) return;
    const headers = { Authorization: `Bearer ${currentToken}` };
    const params = new URLSearchParams();
    if (hospitalFilter) params.set('hospitalName', hospitalFilter);
    if (visitFilter) params.set('visitType', visitFilter);
    if (flagFilter) params.set('qualityFlag', flagFilter);
    if (searchQuery.trim()) params.set('search', searchQuery.trim());

    try {
      const [recRes, sumRes] = await Promise.all([
        fetch(`${API_BASE}/records?${params.toString()}`, { headers }),
        fetch(`${API_BASE}/records/summary`, { headers }),
      ]);
      const recData = await recRes.json();
      if (!recRes.ok) {
        if (recRes.status === 401 || recRes.status === 403) {
          localStorage.removeItem('accessToken');
          setToken('');
        }
        throw new Error(recData.message || 'Failed to fetch records');
      }
      setRecords(recData.records || []);
      if (sumRes.ok) {
        const sumData = await sumRes.json();
        setSummary(sumData);
      }
    } catch (err) {
      setError(err.message);
    }
  }

  useEffect(() => {
    if (token) fetchLiveData(token);
  }, [token, hospitalFilter, visitFilter, flagFilter, searchQuery]);

  async function handleCreateRecord(e) {
    e.preventDefault();
    setError('');
    if (!token) {
      setError('Sign in first to save a new record to MongoDB Atlas.');
      return;
    }
    try {
      const res = await fetch(`${API_BASE}/records`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          ...newForm,
          dischargeDate: newForm.dischargeDate || null,
          billingAmount: Number(newForm.billingAmount || 0),
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Could not create record');
      setShowAddModal(false);
      setNewForm({
        hospitalName: 'SMS Hospital Jaipur',
        patientExternalId: '',
        patientName: '',
        phone: '',
        visitType: 'OPD',
        rawDiagnosis: '',
        billingAmount: '',
        dischargeDate: '2026-12-16',
      });
      fetchLiveData(token);
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleVerifyClaim(id) {
    setError('');
    if (!token) {
      setRecords((prev) =>
        prev.map((r) => (r._id === id ? { ...r, claimStatus: 'Verified' } : r))
      );
      setAuditItem((prev) =>
        prev && prev._id === id ? { ...prev, claimStatus: 'Verified' } : prev
      );
      return;
    }
    try {
      const res = await fetch(`${API_BASE}/records/${id}/verify`, {
        method: 'PATCH',
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Failed to verify claim');
      fetchLiveData(token);
      if (auditItem?._id === id) setAuditItem(data.record);
    } catch (err) {
      setError(err.message);
    }
  }

  const isConnected = Boolean(token);

  const displayedRecords = useMemo(() => {
    const source = isConnected ? records : FALLBACK_RECORDS;
    return source.filter((rec) => {
      const matchHospital = !hospitalFilter || rec.hospitalName === hospitalFilter;
      const matchVisit = !visitFilter || rec.visitType === visitFilter;
      const matchFlag = !flagFilter || (rec.dataQualityFlags || []).includes(flagFilter);
      const q = searchQuery.trim().toLowerCase();
      const matchSearch =
        !q ||
        (rec.patientName || '').toLowerCase().includes(q) ||
        (rec.patientExternalId || '').toLowerCase().includes(q) ||
        (rec.icdCode || '').toLowerCase().includes(q);
      return matchHospital && matchVisit && matchFlag && matchSearch;
    });
  }, [isConnected, records, hospitalFilter, visitFilter, flagFilter, searchQuery]);

  const stats = useMemo(() => {
    if (isConnected && summary) return summary;
    const totalRecords = displayedRecords.length;
    const flaggedRecords = displayedRecords.filter(
      (r) => (r.dataQualityFlags || []).length > 0
    ).length;
    const pendingAudits = displayedRecords.filter(
      (r) => r.claimStatus !== 'Verified'
    ).length;
    const totalBilling = displayedRecords.reduce(
      (acc, r) => acc + Number(r.billingAmount || 0),
      0
    );
    return { totalRecords, flaggedRecords, pendingAudits, totalBilling };
  }, [isConnected, summary, displayedRecords]);

  return (
    <div className="app-wrapper">
      <nav className="top-nav">
        <div className="brand-lockup">
          <BrandLogo size={36} />
          <span className="brand-title">JAIPUR CLINIC | TPA AUDIT SUITE</span>
          <span className={`status-pill ${isConnected ? '' : 'offline'}`}>
            {isConnected ? 'MongoDB Atlas Synced' : 'Preview Mode (Sign In for Live DB)'}
          </span>
        </div>

        <div className="filter-left">
          <input
            type="text"
            className="input-control"
            placeholder="Search patient, ID, ICD..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
          {token && (
            <button
              type="button"
              className="btn-ghost"
              onClick={() => {
                localStorage.removeItem('accessToken');
                setToken('');
                setRecords([]);
                setSummary(null);
              }}
            >
              Sign Out
            </button>
          )}
        </div>
      </nav>

      <header className="hero-header">
        <div>
          <h1 className="hero-title">Jaipur Clinic Appointment &amp; E-Prescription System</h1>
          <p className="hero-subtitle">
            Multi-hospital record normalization, ICD-10 coding audit, and TPA claims reconciliation
          </p>
        </div>

        {!token && (
          <form onSubmit={handleLogin} className="login-inline">
            <input
              type="email"
              className="input-control"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Email"
              required
            />
            <input
              type="password"
              className="input-control"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Password"
              required
            />
            <button type="submit" className="btn-teal">
              Sign In
            </button>
          </form>
        )}
      </header>

      {error && <div className="error-box">{error}</div>}

      <section className="metrics-row">
        <div className="metric-box">
          <div className="metric-top">
            <span className="metric-label">Hospital Records</span>
            <MetricLogo type="records" />
          </div>
          <div className="metric-num">{stats.totalRecords}</div>
          <div className="metric-sub">Jaipur network facilities</div>
        </div>
        <div className="metric-box">
          <div className="metric-top">
            <span className="metric-label">Data Quality Flagged</span>
            <MetricLogo type="flagged" />
          </div>
          <div className="metric-num">{stats.flaggedRecords}</div>
          <div className="metric-sub">ICD, discharge &amp; ID checks</div>
        </div>
        <div className="metric-box">
          <div className="metric-top">
            <span className="metric-label">Total Billing</span>
            <MetricLogo type="billing" />
          </div>
          <div className="metric-num">{formatINR(stats.totalBilling)}</div>
          <div className="metric-sub">Reconciled claim volume</div>
        </div>
        <div className="metric-box">
          <div className="metric-top">
            <span className="metric-label">Pending Audits</span>
            <MetricLogo type="pending" />
          </div>
          <div className="metric-num">{stats.pendingAudits}</div>
          <div className="metric-sub">Awaiting claim verification</div>
        </div>
      </section>

      <section className="panel-card">
        <div className="filter-grid">
          <div className="filter-left">
            {hospitalFilter && <HospitalLogo name={hospitalFilter} />}
            <select
              className="select-control"
              value={hospitalFilter}
              onChange={(e) => setHospitalFilter(e.target.value)}
            >
              <option value="">All Hospitals</option>
              <option value="SMS Hospital Jaipur">SMS Hospital Jaipur</option>
              <option value="Fortis Escorts Jaipur">Fortis Escorts Jaipur</option>
              <option value="Narayana Multispeciality">Narayana Multispeciality</option>
              <option value="Santokba Durlabhji">Santokba Durlabhji</option>
            </select>

            <select
              className="select-control"
              value={visitFilter}
              onChange={(e) => setVisitFilter(e.target.value)}
            >
              <option value="">All Visit Types</option>
              <option value="OPD">OPD</option>
              <option value="IPD">IPD</option>
              <option value="LAB">LAB</option>
            </select>

            <select
              className="select-control"
              value={flagFilter}
              onChange={(e) => setFlagFilter(e.target.value)}
            >
              <option value="">All Quality Flags</option>
              <option value="FREE_TEXT_DIAGNOSIS">FREE_TEXT_DIAGNOSIS</option>
              <option value="MISSING_DISCHARGE_DATE">MISSING_DISCHARGE_DATE</option>
              <option value="DUPLICATE_PATIENT_ID">DUPLICATE_PATIENT_ID</option>
            </select>

            {(hospitalFilter || visitFilter || flagFilter || searchQuery) && (
              <button
                type="button"
                className="btn-ghost"
                onClick={() => {
                  setHospitalFilter('');
                  setVisitFilter('');
                  setFlagFilter('');
                  setSearchQuery('');
                }}
              >
                Reset
              </button>
            )}
          </div>

          <button
            type="button"
            className="btn-teal"
            onClick={() => setShowAddModal(true)}
          >
            + Add Record
          </button>
        </div>

        <div className="table-container">
          <table className="data-grid">
            <thead>
              <tr>
                <th>Hospital</th>
                <th>Patient</th>
                <th>Visit</th>
                <th>ICD Code</th>
                <th>Billing</th>
                <th>Data Quality Flags</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {displayedRecords.length === 0 ? (
                <tr>
                  <td colSpan="7" style={{ textAlign: 'center', color: '#94a3b8' }}>
                    No records match current filters.
                  </td>
                </tr>
              ) : (
                displayedRecords.map((rec) => {
                  const flags = rec.dataQualityFlags || [];
                  return (
                    <tr key={rec._id}>
                      <td>
                        <div className="hospital-cell">
                          <HospitalLogo name={rec.hospitalName} />
                          <strong>{rec.hospitalName}</strong>
                        </div>
                      </td>
                      <td>
                        <div>{rec.patientName}</div>
                        <small style={{ color: '#94a3b8' }}>{rec.patientExternalId}</small>
                      </td>
                      <td><span className="code-chip">{rec.visitType}</span></td>
                      <td><span className="code-chip">{rec.icdCode}</span></td>
                      <td>{formatINR(rec.billingAmount)}</td>
                      <td>
                        <div className="tag-list">
                          {flags.length === 0 ? (
                            <span className="tag-teal">Clean</span>
                          ) : (
                            flags.map((f) => (
                              <span
                                key={f}
                                className={
                                  f === 'DUPLICATE_PATIENT_ID' ? 'tag-coral' : 'tag-amber'
                                }
                              >
                                {f}
                              </span>
                            ))
                          )}
                        </div>
                      </td>
                      <td>
                        <div className="action-group">
                          <button
                            type="button"
                            className="btn-ghost"
                            onClick={() => setAuditItem(rec)}
                          >
                            Audit
                          </button>
                          <button
                            type="button"
                            className="btn-ghost"
                            onClick={() => handleVerifyClaim(rec._id)}
                          >
                            {rec.claimStatus === 'Verified' ? 'Verified' : 'Verify'}
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </section>

      <div className="footer-strip">
        Backend API: <code>http://localhost:5000/api</code> · Auth: JWT + RBAC ·
        Schema: User &amp; HospitalRecord with automated normalization flags
      </div>

      {auditItem && (
        <div className="drawer-backdrop" onClick={() => setAuditItem(null)}>
          <div className="drawer-card" onClick={(e) => e.stopPropagation()}>
            <div className="modal-brand-row">
              <HospitalLogo name={auditItem.hospitalName} />
              <h3 style={{ margin: 0 }}>Record Audit — {auditItem.patientName}</h3>
            </div>
            <p style={{ margin: '0.25rem 0 0.85rem', color: '#94a3b8', fontSize: '0.85rem' }}>
              {auditItem.hospitalName} · ID: {auditItem.patientExternalId}
            </p>
            <div style={{ fontSize: '0.88rem', display: 'grid', gap: '0.45rem' }}>
              <div><strong>Raw Diagnosis:</strong> {auditItem.rawDiagnosis}</div>
              <div><strong>Normalized ICD:</strong> {auditItem.icdCode}</div>
              <div><strong>Billing:</strong> {formatINR(auditItem.billingAmount)}</div>
              <div><strong>Claim Status:</strong> {auditItem.claimStatus || 'Pending Audit'}</div>
              <div>
                <strong>Flags:</strong>{' '}
                {(auditItem.dataQualityFlags || []).join(', ') || 'None (Clean)'}
              </div>
            </div>
            <div className="drawer-footer">
              <button
                type="button"
                className="btn-teal"
                onClick={() => handleVerifyClaim(auditItem._id)}
              >
                Mark Verified
              </button>
              <button
                type="button"
                className="btn-ghost"
                onClick={() => setAuditItem(null)}
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {showAddModal && (
        <div className="drawer-backdrop" onClick={() => setShowAddModal(false)}>
          <div className="drawer-card" onClick={(e) => e.stopPropagation()}>
            <div className="modal-brand-row">
              <BrandLogo size={28} />
              <h3 style={{ margin: 0 }}>Add Hospital Record</h3>
            </div>
            <form onSubmit={handleCreateRecord} className="form-stack">
              <label>
                Hospital
                <select
                  className="select-control"
                  value={newForm.hospitalName}
                  onChange={(e) => setNewForm({ ...newForm, hospitalName: e.target.value })}
                >
                  <option value="SMS Hospital Jaipur">SMS Hospital Jaipur</option>
                  <option value="Fortis Escorts Jaipur">Fortis Escorts Jaipur</option>
                  <option value="Narayana Multispeciality">Narayana Multispeciality</option>
                  <option value="Santokba Durlabhji">Santokba Durlabhji</option>
                </select>
              </label>
              <label>
                Patient Name
                <input
                  type="text"
                  className="input-control"
                  required
                  value={newForm.patientName}
                  onChange={(e) => setNewForm({ ...newForm, patientName: e.target.value })}
                />
              </label>
              <label>
                Phone (10 digits)
                <input
                  type="text"
                  className="input-control"
                  required
                  value={newForm.phone}
                  onChange={(e) => setNewForm({ ...newForm, phone: e.target.value })}
                />
              </label>
              <label>
                Visit Type
                <select
                  className="select-control"
                  value={newForm.visitType}
                  onChange={(e) => setNewForm({ ...newForm, visitType: e.target.value })}
                >
                  <option value="OPD">OPD</option>
                  <option value="IPD">IPD</option>
                  <option value="LAB">LAB</option>
                </select>
              </label>
              <label>
                Diagnosis / ICD Code
                <input
                  type="text"
                  className="input-control"
                  required
                  placeholder="e.g. viral fever or E11.9"
                  value={newForm.rawDiagnosis}
                  onChange={(e) => setNewForm({ ...newForm, rawDiagnosis: e.target.value })}
                />
              </label>
              <label>
                Billing Amount (₹)
                <input
                  type="number"
                  className="input-control"
                  required
                  value={newForm.billingAmount}
                  onChange={(e) => setNewForm({ ...newForm, billingAmount: e.target.value })}
                />
              </label>
              <label>
                Discharge Date (leave blank to test MISSING_DISCHARGE_DATE)
                <input
                  type="date"
                  className="input-control"
                  value={newForm.dischargeDate}
                  onChange={(e) => setNewForm({ ...newForm, dischargeDate: e.target.value })}
                />
              </label>
              <div className="drawer-footer">
                <button type="submit" className="btn-teal">Save Record</button>
                <button
                  type="button"
                  className="btn-ghost"
                  onClick={() => setShowAddModal(false)}
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
