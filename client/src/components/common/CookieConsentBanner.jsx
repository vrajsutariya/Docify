import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Cookie, ShieldCheck, X } from 'lucide-react';
import { Button } from './Button';

const CONSENT_STORAGE_KEY = 'docify_cookie_consent';

/**
 * GDPR-friendly Cookie & Local Storage Consent Banner.
 * Docify uses essential browser storage (auth session, theme, language)
 * and asks visitors to Accept or Reject optional preferences/analytics.
 */
export const CookieConsentBanner = () => {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(CONSENT_STORAGE_KEY);
      if (!saved) {
        const timer = setTimeout(() => setVisible(true), 900);
        return () => clearTimeout(timer);
      }
    } catch {
      // Ignore storage access errors
    }
  }, []);

  const handleChoice = (choice) => {
    try {
      localStorage.setItem(
        CONSENT_STORAGE_KEY,
        JSON.stringify({
          status: choice,
          timestamp: new Date().toISOString(),
        })
      );
    } catch {
      // Ignore storage access errors
    }
    setVisible(false);
  };

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          role="dialog"
          aria-live="polite"
          aria-label="Cookie and storage consent"
          initial={{ opacity: 0, y: 24, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 20, scale: 0.98 }}
          transition={{ duration: 0.25, ease: 'easeOut' }}
          className="fixed bottom-4 inset-x-4 sm:left-auto sm:right-5 sm:max-w-md z-[80]"
        >
          <div className="rounded-2xl border border-light-border dark:border-dark-border bg-light-bg/95 dark:bg-dark-surface/95 backdrop-blur-xl shadow-[0_12px_40px_rgba(0,0,0,0.14)] dark:shadow-[0_12px_40px_rgba(0,0,0,0.65)] p-4 sm:p-5 space-y-3.5">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <div className="p-2 rounded-xl bg-accent/10 border border-accent/25 text-accent-dark dark:text-accent-light shrink-0">
                  <Cookie className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="font-heading text-sm font-bold text-light-heading dark:text-dark-heading leading-tight">
                    Cookie &amp; Storage Preferences
                  </h3>
                  <p className="text-[11px] text-light-body dark:text-dark-body mt-0.5 flex items-center gap-1">
                    <ShieldCheck className="w-3 h-3 text-accent shrink-0" />
                    No third-party ad tracking
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => handleChoice('rejected')}
                aria-label="Close cookie banner"
                className="p-1 rounded-lg text-light-body dark:text-dark-body hover:text-light-heading dark:hover:text-dark-heading hover:bg-black/5 dark:hover:bg-white/10 transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <p className="text-xs text-light-body dark:text-dark-body leading-relaxed">
              Docify uses essential local storage to keep you signed in and remember your theme and
              language preferences. Accept all to enable enhanced experience features, or reject
              non-essential storage. Read our{' '}
              <a
                href="/privacy"
                className="text-accent-dark dark:text-accent-light underline underline-offset-2 hover:opacity-80"
              >
                Privacy Policy
              </a>
              .
            </p>

            <div className="flex items-center gap-2 pt-0.5">
              <Button
                variant="outline"
                size="sm"
                onClick={() => handleChoice('rejected')}
                className="flex-1 rounded-xl text-xs"
              >
                Reject
              </Button>
              <Button
                variant="primary"
                size="sm"
                onClick={() => handleChoice('accepted')}
                className="flex-1 rounded-xl text-xs"
              >
                Accept All
              </Button>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default CookieConsentBanner;
