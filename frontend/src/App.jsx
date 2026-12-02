import React from 'react';
import { BrowserRouter } from 'react-router-dom';
import { ToastProvider } from './contexts/ToastContext';
import AppRoutes from './routes/AppRoutes';

// CSS Stylesheets
import './styles/variables.css';
import './styles/base.css';
import './styles/layout.css';
import './styles/components.css';

export function App() {
  return (
    <BrowserRouter>
      <ToastProvider>
        <AppRoutes />
      </ToastProvider>
    </BrowserRouter>
  );
}

export default App;
