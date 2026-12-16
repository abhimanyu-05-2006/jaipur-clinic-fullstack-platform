import { useEffect, useState } from 'react';

function App() {
  const [apiMessage, setApiMessage] = useState('Checking backend connection...');

  useEffect(() => {
    fetch('http://localhost:5000/api/health')
      .then((res) => res.json())
      .then((data) => setApiMessage(data.message))
      .catch(() => setApiMessage('Backend server not reachable yet'));
  }, []);

  return (
    <main style={{ fontFamily: 'sans-serif', padding: '2rem' }}>
      <h1>Jaipur Clinic Appointment & E-Prescription System</h1>
      <p>Hello World — Phase 1 Environment Setup Complete.</p>
      <p><strong>API Status:</strong> {apiMessage}</p>
    </main>
  );
}

export default App;
