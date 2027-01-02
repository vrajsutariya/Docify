import React, { useEffect } from 'react';
import { BrowserRouter } from 'react-router-dom';
import { ThemeProvider } from './context/ThemeContext';
import { LanguageProvider } from './context/LanguageContext';
import { AuthProvider } from './context/AuthContext';
import { NotificationProvider } from './context/NotificationContext';
import { ClickRippleOverlay } from './components/common/ClickRippleOverlay';
import { CookieConsentBanner } from './components/common/CookieConsentBanner';
import { AppRoutes } from './routes';
import { wakeServer } from './services/serverWakeup';

export function App() {
  useEffect(() => {
    // Wake up Render free-tier backend on any page load with automatic retries
    wakeServer();
  }, []);

  return (
    <ThemeProvider>
      <LanguageProvider>
        <AuthProvider>
          <NotificationProvider>
            <ClickRippleOverlay />
            <BrowserRouter>
              <AppRoutes />
              <CookieConsentBanner />
            </BrowserRouter>
          </NotificationProvider>
        </AuthProvider>
      </LanguageProvider>
    </ThemeProvider>
  );
}

export default App;
