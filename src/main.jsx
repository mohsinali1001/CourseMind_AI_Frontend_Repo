import { StrictMode, useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { Alert, Button, Container } from 'react-bootstrap';
import '@fontsource/plus-jakarta-sans/400.css';
import '@fontsource/plus-jakarta-sans/700.css';
import 'bootstrap-icons/font/bootstrap-icons.css';
import '@/styles/main.scss';

const API_URL = import.meta.env.VITE_API_URL;

function SetupCheck() {
  const [health, setHealth] = useState({ state: 'loading' });

  useEffect(() => {
    const controller = new AbortController();

    fetch(`${API_URL}/health`, { signal: controller.signal })
      .then((response) => response.json())
      .then((body) => setHealth({ state: 'ok', uptime: body.data.uptime_seconds }))
      .catch((error) => {
        if (error.name !== 'AbortError') {
          setHealth({ state: 'error', message: error.message });
        }
      });

    return () => controller.abort();
  }, []);

  return (
    <Container className="py-5" style={{ maxWidth: 640, fontFamily: "'Plus Jakarta Sans', sans-serif" }}>
      <h1 className="fw-bold mb-4">
        <i className="bi bi-check-circle-fill text-success me-2" />
        CourseMind AI: setup check
      </h1>

      <Alert variant="success">React, react-bootstrap, Bootstrap Icons and Sass are working.</Alert>
      <p>
        API URL: <code>{API_URL ?? 'VITE_API_URL is missing'}</code>
      </p>

      {health.state === 'loading' && <Alert variant="secondary">Contacting backend...</Alert>}
      {health.state === 'ok' && (
        <Alert variant="success">Backend reachable (uptime {health.uptime}s).</Alert>
      )}
      {health.state === 'error' && (
        <Alert variant="danger">
          Backend not reachable: {health.message}. Is it running on port 5000?
        </Alert>
      )}

      <Button variant="primary">Bootstrap button</Button>
    </Container>
  );
}

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <SetupCheck />
  </StrictMode>
);