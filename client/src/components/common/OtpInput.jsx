import React, { useRef, useEffect } from 'react';

/**
 * 6-digit OTP input rendered as 6 separate single-character boxes.
 * Supports auto-advance, backspace navigation, arrow keys, and paste.
 */
export const OtpInput = ({
  value = '',
  onChange,
  length = 6,
  disabled = false,
  autoFocus = true,
  className = '',
}) => {
  const inputRefs = useRef([]);

  const digits = Array.from({ length }, (_, idx) => value[idx] || '');

  useEffect(() => {
    if (autoFocus && inputRefs.current[0]) {
      inputRefs.current[0].focus();
    }
  }, [autoFocus]);

  const focusBox = (index) => {
    if (index >= 0 && index < length && inputRefs.current[index]) {
      inputRefs.current[index].focus();
      inputRefs.current[index].select?.();
    }
  };

  const handleChange = (index, rawVal) => {
    const cleaned = rawVal.replace(/\D/g, '');
    if (!cleaned) {
      const next = [...digits];
      next[index] = '';
      onChange(next.join(''));
      return;
    }

    // Handle multi-digit input (e.g. mobile autofill or paste)
    if (cleaned.length > 1) {
      const next = [...digits];
      for (let i = 0; i < cleaned.length && index + i < length; i++) {
        next[index + i] = cleaned[i];
      }
      onChange(next.join(''));
      const targetIndex = Math.min(index + cleaned.length, length - 1);
      focusBox(targetIndex);
      return;
    }

    const next = [...digits];
    next[index] = cleaned;
    onChange(next.join(''));

    if (index < length - 1) {
      focusBox(index + 1);
    }
  };

  const handleKeyDown = (index, e) => {
    if (e.key === 'Backspace') {
      if (digits[index]) {
        const next = [...digits];
        next[index] = '';
        onChange(next.join(''));
      } else if (index > 0) {
        const next = [...digits];
        next[index - 1] = '';
        onChange(next.join(''));
        focusBox(index - 1);
      }
      e.preventDefault();
    } else if (e.key === 'ArrowLeft' && index > 0) {
      focusBox(index - 1);
      e.preventDefault();
    } else if (e.key === 'ArrowRight' && index < length - 1) {
      focusBox(index + 1);
      e.preventDefault();
    }
  };

  const handlePaste = (index, e) => {
    e.preventDefault();
    const pasted = (e.clipboardData.getData('text') || '').replace(/\D/g, '');
    if (!pasted) return;

    const next = [...digits];
    for (let i = 0; i < pasted.length && index + i < length; i++) {
      next[index + i] = pasted[i];
    }
    onChange(next.join(''));
    const targetIndex = Math.min(index + pasted.length, length - 1);
    focusBox(targetIndex);
  };

  return (
    <div className={`flex items-center justify-between gap-2 sm:gap-2.5 ${className}`}>
      {digits.map((digit, index) => (
        <input
          key={index}
          ref={(el) => {
            inputRefs.current[index] = el;
          }}
          type="text"
          inputMode="numeric"
          autoComplete={index === 0 ? 'one-time-code' : 'off'}
          maxLength={1}
          disabled={disabled}
          value={digit}
          onChange={(e) => handleChange(index, e.target.value)}
          onKeyDown={(e) => handleKeyDown(index, e)}
          onPaste={(e) => handlePaste(index, e)}
          onFocus={(e) => e.target.select()}
          aria-label={`OTP digit ${index + 1}`}
          className="w-10 h-11 sm:w-12 sm:h-12 text-center font-mono font-bold text-base sm:text-lg rounded-xl border border-slate-300 dark:border-slate-700/80 bg-slate-50 dark:bg-[#060b1b]/90 text-slate-900 dark:text-cyan-300 focus:outline-none focus:border-cyan-400 focus:ring-2 focus:ring-cyan-400/30 transition-all disabled:opacity-50"
        />
      ))}
    </div>
  );
};

export default OtpInput;
