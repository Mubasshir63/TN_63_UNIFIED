import './leafletGlobal';
import 'leaflet.markercluster';
import 'leaflet.heat';
import './index.css';
import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import { registerServiceWorker } from './pwa';
import { installImageFallback } from './utils/fallbackImage';
import { installDemoServer } from './api/demoServer';

if (import.meta.env.VITE_DEMO) installDemoServer();

const rootElement = document.getElementById('root');
if (!rootElement) {
  throw new Error("Could not find root element to mount to");
}

const root = ReactDOM.createRoot(rootElement);
root.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);

installImageFallback();

if (!import.meta.env.VITE_DEMO) registerServiceWorker();
