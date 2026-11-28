import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import flagsmith from '@flagsmith/flagsmith';
import { FlagsmithProvider } from '@flagsmith/flagsmith/react';
import { getOrCreateVisitorId } from './utils/storage';
import './index.css';
import App from './App.jsx';

const environmentID = import.meta.env.VITE_FLAGSMITH_ENVIRONMENT_ID;
const visitorId = getOrCreateVisitorId();

if (typeof window !== 'undefined') {
  window.addEventListener('beforeunload', () => {
    flagsmith.flushEvents();
  });
}

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <FlagsmithProvider
      flagsmith={flagsmith}
      options={{
        environmentID,
        identity: visitorId,
        enableEvents: true,
      }}
    >
      <App visitorId={visitorId} />
    </FlagsmithProvider>
  </StrictMode>
);
