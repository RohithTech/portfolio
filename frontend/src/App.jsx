import React from 'react';
import { BrowserRouter } from 'react-router-dom';
import AppRoutes from './routes';
import { ThemeProvider } from './context/ThemeContext';
import { EntranceProvider } from './context/EntranceContext';
import IntroLoader from './components/IntroLoader/IntroLoader';
import SnowfallOverlay from './components/SnowfallOverlay/SnowfallOverlay';
import WhatsAppButton from './components/WhatsAppButton/WhatsAppButton';
import './App.css';

function App() {
  return (
    <ThemeProvider>
      <SnowfallOverlay />
      <BrowserRouter>
        <EntranceProvider>
          <IntroLoader />
          <AppRoutes />
          <WhatsAppButton />
        </EntranceProvider>
      </BrowserRouter>
    </ThemeProvider>
  );
}

export default App;