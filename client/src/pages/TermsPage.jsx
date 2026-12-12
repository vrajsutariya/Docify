import React from 'react';
import { Link } from 'react-router-dom';
import { LandingFooter } from '../components/layout/LandingFooter';

export const TermsPage = () => {
  return (
    <div className="min-h-screen flex flex-col bg-[var(--bg)] text-[var(--text)]">
      <main className="flex-1 max-w-3xl mx-auto w-full px-6 py-12 space-y-6">
        <Link
          to="/"
          className="inline-block text-[14px] text-[var(--accent-text)] hover:underline"
        >
          ← Back to Home
        </Link>

        <h1 className="text-3xl font-semibold text-[var(--text)]">Terms of Service</h1>
        <p className="text-[14px] text-[var(--text-muted)] leading-relaxed">
          By using Docify, you agree to use the document processing, analytics, and utility tools responsibly for lawful educational, personal, or productivity purposes.
        </p>

        <section className="space-y-2">
          <h2 className="text-lg font-medium text-[var(--text)]">Acceptable Use</h2>
          <p className="text-[14px] text-[var(--text-muted)] leading-relaxed">
            You are responsible for the files you upload and process in Docify. Please avoid uploading sensitive or confidential third-party data without permission.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-lg font-medium text-[var(--text)]">Service Availability</h2>
          <p className="text-[14px] text-[var(--text-muted)] leading-relaxed">
            Docify is provided as a college software project as-is without warranties. Storage limits and AI quotas depend on your selected plan (Free, Plus, or Pro).
          </p>
        </section>
      </main>
      <LandingFooter />
    </div>
  );
};

export default TermsPage;
