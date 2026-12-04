import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import 'leaflet/dist/leaflet.css';
import './index.css';
import './app-flow.css';
import './platform.css';
import App from './App.jsx';
import InteractionEffects from './components/InteractionEffects.jsx';
import { AuthProvider } from './context/AuthContext.jsx';
import { CommunityProvider } from './context/CommunityContext.jsx';

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <AuthProvider>
      <CommunityProvider>
        <BrowserRouter>
          <InteractionEffects />
          <App />
        </BrowserRouter>
      </CommunityProvider>
    </AuthProvider>
  </StrictMode>,
);
