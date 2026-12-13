import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App.tsx';
import { prefetchBust } from './hero/bust';
import './index.css';

// the 3D head's files start downloading now, while React renders the page
prefetchBust();

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
