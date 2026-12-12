import React from 'react';
import { Link } from 'react-router-dom';
import { LandingFooter } from '../components/layout/LandingFooter';

export const PrivacyPolicyPage = () => {
  return (
    <div className="min-h-screen flex flex-col bg-[var(--bg)] text-[var(--text)]">
      <main className="flex-1 max-w-3xl mx-auto w-full px-6 py-12 space-y-6">
        <Link
          to="/"
          className="inline-block text-[14px] text-[var(--accent-text)] hover:underline"
        >
          ← Back to Home
        </Link>

        <h1 className="text-3xl font-semibold text-[var(--text)]">Privacy Policy</h1>
        <p className="text-[14px] text-[var(--text-muted)] leading-relaxed">
          Docify is an academic project built for AI-powered document and data intelligence. We respect your privacy and collect only the minimum information required to provide workspace features.
        </p>

        <section className="space-y-2">
          <h2 className="text-lg font-medium text-[var(--text)]">Information We Store</h2>
          <p className="text-[14px] text-[var(--text-muted)] leading-relaxed">
            When you register an account, we store your name, email address, hashed password, and the documents or datasets you upload for analysis. Guest sessions are temporary and do not retain uploaded documents across new sessions.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-lg font-medium text-[var(--text)]">Your Control</h2>
          <p className="text-[14px] text-[var(--text-muted)] leading-relaxed">
            You can delete your uploaded files, datasets, and history entries at any time from your Dashboard or History page, which removes them from storage immediately.
          </p>
        </section>
      </main>
      <LandingFooter />
    </div>
  );
};

export default PrivacyPolicyPage;
