import React from 'react';
import { HiSparkles } from 'react-icons/hi2';

export const DashboardFooter = () => {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="mt-auto w-full min-h-[48px] border-t border-[var(--border)] bg-[var(--bg)] px-4 sm:px-6 lg:px-8 py-2.5 flex flex-col sm:flex-row items-center justify-center sm:justify-between gap-2 text-[13px] transition-colors duration-150">
      <p className="text-[var(--text-muted)] text-center sm:text-left">
        © {currentYear} Docify. All rights reserved.
      </p>
      <p className="inline-flex items-center gap-1.5 text-[var(--accent-text)] font-medium text-center sm:text-right">
        <HiSparkles className="w-[14px] h-[14px] shrink-0" aria-hidden="true" />
        <span>Powered by AI. Driven by Intelligence.</span>
      </p>
    </footer>
  );
};

export default DashboardFooter;
