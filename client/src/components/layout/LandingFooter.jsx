import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { FiMapPin, FiPhone, FiMail, FiArrowUp } from 'react-icons/fi';
import { FaLinkedinIn, FaGithub } from 'react-icons/fa';
import { DocifyLogo } from '../common/DocifyLogo';

export const LandingFooter = () => {
  const [showBackToTop, setShowBackToTop] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      setShowBackToTop(window.scrollY > 400);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const scrollToTop = () => {
    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    window.scrollTo({
      top: 0,
      behavior: prefersReducedMotion ? 'auto' : 'smooth',
    });
  };

  const currentYear = new Date().getFullYear();

  const linkClass =
    'inline-block text-[14px] text-[var(--text-muted)] hover:text-[var(--accent-text)] transition-[colors,transform] duration-150 hover:translate-x-1.5 focus-visible:translate-x-1.5 motion-reduce:transform-none rounded focus-visible:outline-2 focus-visible:outline-[var(--accent)] focus-visible:outline-offset-2';

  const contactLinkClass =
    'text-[14px] text-[var(--text-muted)] hover:text-[var(--accent-text)] transition-colors duration-150 rounded focus-visible:outline-2 focus-visible:outline-[var(--accent)] focus-visible:outline-offset-2';

  const socialBtnClass =
    'w-9 h-9 rounded-full border border-[var(--border)] bg-[var(--tile)] text-[var(--text-muted)] flex items-center justify-center transition-[colors,transform] duration-150 hover:-translate-y-1 focus-visible:-translate-y-1 motion-reduce:transform-none hover:border-[var(--accent)] hover:text-[var(--accent)] hover:bg-[var(--accent-tint)] focus-visible:border-[var(--accent)] focus-visible:text-[var(--accent)] focus-visible:bg-[var(--accent-tint)] focus-visible:outline-2 focus-visible:outline-[var(--accent)] focus-visible:outline-offset-2';

  return (
    <>
      <footer className="relative z-10 w-full border-t border-[var(--border)] bg-[var(--bg)] text-[var(--text)] transition-colors duration-150">
        <div className="max-w-[1152px] mx-auto px-6 py-12">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-[1.5fr_1fr_1fr_1.3fr] gap-8">
            {/* Column 1: Brand */}
            <div className="space-y-4">
              <Link
                to="/"
                className="inline-flex flex-col items-start gap-2 rounded focus-visible:outline-2 focus-visible:outline-[var(--accent)] focus-visible:outline-offset-2"
              >
                <DocifyLogo size="xl" variant="icon" className="!w-14 !h-14" />
                <span className="text-[24px] font-medium leading-tight text-[var(--text)]">
                  Docify
                </span>
              </Link>

              <p className="text-[14px] leading-relaxed text-[var(--text-muted)] max-w-[320px]">
                AI-powered document and data intelligence. Summarize, ask, quiz and analyze in English, Gujarati and Hindi.
              </p>

              <div className="flex items-center gap-2.5 pt-1">
                <a
                  href="https://www.linkedin.com"
                  target="_blank"
                  rel="noreferrer"
                  aria-label="Docify on LinkedIn"
                  className={socialBtnClass}
                >
                  <FaLinkedinIn className="w-4 h-4" aria-hidden="true" />
                </a>
                <a
                  href="https://github.com"
                  target="_blank"
                  rel="noreferrer"
                  aria-label="Docify on GitHub"
                  className={socialBtnClass}
                >
                  <FaGithub className="w-4 h-4" aria-hidden="true" />
                </a>
                <a
                  href="mailto:info@docify.com"
                  aria-label="Email Docify"
                  className={socialBtnClass}
                >
                  <FiMail className="w-4 h-4" aria-hidden="true" />
                </a>
              </div>
            </div>

            {/* Column 2: Modules */}
            <div>
              <h3 className="text-[16px] font-medium text-[var(--text)]">
                Modules
              </h3>
              <div className="w-6 h-[2px] bg-[var(--accent)] mt-2 mb-4" aria-hidden="true" />
              <nav aria-label="Modules">
                <ul className="space-y-2.5">
                  <li>
                    <Link to="/documind" className={linkClass}>
                      DocuMind
                    </Link>
                  </li>
                  <li>
                    <Link to="/datainsight" className={linkClass}>
                      DataInsight
                    </Link>
                  </li>
                  <li>
                    <Link to="/smarttools" className={linkClass}>
                      SmartTools
                    </Link>
                  </li>
                  <li>
                    <Link to="/history" className={linkClass}>
                      History
                    </Link>
                  </li>
                </ul>
              </nav>
            </div>

            {/* Column 3: Popular tools */}
            <div>
              <h3 className="text-[16px] font-medium text-[var(--text)]">
                Popular tools
              </h3>
              <div className="w-6 h-[2px] bg-[var(--accent)] mt-2 mb-4" aria-hidden="true" />
              <nav aria-label="Popular tools">
                <ul className="space-y-2.5">
                  <li>
                    <Link to="/smarttools?tool=merge-pdf" className={linkClass}>
                      Merge PDF
                    </Link>
                  </li>
                  <li>
                    <Link to="/smarttools?tool=split-pdf" className={linkClass}>
                      Split PDF
                    </Link>
                  </li>
                  <li>
                    <Link to="/smarttools?tool=compress-pdf" className={linkClass}>
                      Compress PDF
                    </Link>
                  </li>
                  <li>
                    <Link to="/smarttools?tool=pdf-word" className={linkClass}>
                      PDF to Word
                    </Link>
                  </li>
                  <li>
                    <Link to="/smarttools?tool=ocr-tool" className={linkClass}>
                      OCR text
                    </Link>
                  </li>
                </ul>
              </nav>
            </div>

            {/* Column 4: Contact */}
            <div>
              <h3 className="text-[16px] font-medium text-[var(--text)]">
                Contact
              </h3>
              <div className="w-6 h-[2px] bg-[var(--accent)] mt-2 mb-4" aria-hidden="true" />
              <ul className="space-y-3">
                <li className="flex items-start gap-2.5 text-[14px] text-[var(--text-muted)]">
                  <FiMapPin
                    className="w-4 h-4 text-[var(--accent)] shrink-0 mt-0.5"
                    aria-hidden="true"
                  />
                  <span>14 Meridian Court, Deansgate, Manchester M3 4LY, United Kingdom</span>
                </li>
                <li className="flex items-center gap-2.5">
                  <FiPhone
                    className="w-4 h-4 text-[var(--accent)] shrink-0"
                    aria-hidden="true"
                  />
                  <a href="tel:+441614960147" className={contactLinkClass}>
                    +44 161 496 0147
                  </a>
                </li>
                <li className="flex items-center gap-2.5">
                  <FiMail
                    className="w-4 h-4 text-[var(--accent)] shrink-0"
                    aria-hidden="true"
                  />
                  <a href="mailto:info@docify.com" className={contactLinkClass}>
                    info@docify.com
                  </a>
                </li>
              </ul>
            </div>
          </div>

          {/* Bottom Bar */}
          <div className="mt-10 pt-6 border-t border-[var(--border)] flex flex-col sm:flex-row items-center justify-between gap-4 text-[14px] text-[var(--text-muted)]">
            <p>© {currentYear} Docify. All rights reserved.</p>
            <nav aria-label="Legal" className="flex items-center gap-3">
              <Link to="/privacy" className={contactLinkClass}>
                Privacy Policy
              </Link>
              <span className="w-px h-3.5 bg-[var(--border)]" aria-hidden="true" />
              <Link to="/terms" className={contactLinkClass}>
                Terms of Service
              </Link>
            </nav>
          </div>
        </div>
      </footer>

      {/* Back to top button */}
      <button
        type="button"
        onClick={scrollToTop}
        aria-label="Back to top"
        className={`fixed bottom-6 right-6 z-40 w-11 h-11 rounded-full border border-[var(--border)] bg-[var(--tile)] text-[var(--text)] flex items-center justify-center transition-[opacity,transform,border-color,color] duration-200 motion-reduce:transition-none hover:border-[var(--accent)] hover:text-[var(--accent)] focus-visible:outline-2 focus-visible:outline-[var(--accent)] focus-visible:outline-offset-2 ${
          showBackToTop
            ? 'opacity-100 translate-y-0 pointer-events-auto'
            : 'opacity-0 translate-y-2 pointer-events-none'
        }`}
      >
        <FiArrowUp className="w-4 h-4" aria-hidden="true" />
      </button>
    </>
  );
};

export default LandingFooter;
