import React, { useRef, useEffect } from 'react';

interface OtpInputProps {
  length?: number;
  value: string;
  onChange: (value: string) => void;
  onComplete?: (code: string) => void;
  disabled?: boolean;
  autoFocus?: boolean;
}

export default function OtpInput({
  length = 6,
  value,
  onChange,
  onComplete,
  disabled = false,
  autoFocus = true,
}: OtpInputProps) {
  const inputsRef = useRef<Array<HTMLInputElement | null>>([]);
  const lastCompletedRef = useRef<string>('');

  const digits = Array.from({ length }, (_, idx) => value[idx] || '');

  useEffect(() => {
    if (autoFocus && inputsRef.current[0]) {
      inputsRef.current[0].focus();
    }
  }, [autoFocus]);

  useEffect(() => {
    if (value.length < length) {
      lastCompletedRef.current = '';
    }
  }, [value, length]);

  const updateValue = (nextValue: string) => {
    const cleaned = nextValue.replace(/\D/g, '').slice(0, length);
    onChange(cleaned);
    if (cleaned.length === length && cleaned !== lastCompletedRef.current && !disabled) {
      lastCompletedRef.current = cleaned;
      onComplete?.(cleaned);
    }
  };

  const handleChange = (index: number, raw: string) => {
    if (disabled) return;
    const onlyDigits = raw.replace(/\D/g, '');
    if (!onlyDigits) {
      const next = digits.slice();
      next[index] = '';
      updateValue(next.join(''));
      return;
    }

    // Handle multi-digit paste/autofill into a single box
    if (onlyDigits.length > 1) {
      const next = digits.slice();
      for (let i = 0; i < onlyDigits.length && index + i < length; i++) {
        next[index + i] = onlyDigits[i];
      }
      const joined = next.join('').slice(0, length);
      updateValue(joined);
      const focusIdx = Math.min(index + onlyDigits.length, length - 1);
      inputsRef.current[focusIdx]?.focus();
      return;
    }

    const next = digits.slice();
    next[index] = onlyDigits[0];
    updateValue(next.join(''));

    if (index < length - 1) {
      inputsRef.current[index + 1]?.focus();
    }
  };

  const handleKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (disabled) return;
    if (e.key === 'Backspace') {
      if (digits[index]) {
        const next = digits.slice();
        next[index] = '';
        updateValue(next.join(''));
      } else if (index > 0) {
        e.preventDefault();
        const next = digits.slice();
        next[index - 1] = '';
        updateValue(next.join(''));
        inputsRef.current[index - 1]?.focus();
      }
    } else if (e.key === 'ArrowLeft' && index > 0) {
      e.preventDefault();
      inputsRef.current[index - 1]?.focus();
    } else if (e.key === 'ArrowRight' && index < length - 1) {
      e.preventDefault();
      inputsRef.current[index + 1]?.focus();
    }
  };

  const handlePaste = (e: React.ClipboardEvent<HTMLInputElement>) => {
    if (disabled) return;
    e.preventDefault();
    const pasted = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, length);
    if (!pasted) return;
    updateValue(pasted);
    const focusIdx = Math.min(pasted.length, length - 1);
    inputsRef.current[focusIdx]?.focus();
  };

  return (
    <div
      dir="ltr"
      style={{
        display: 'grid',
        gridTemplateColumns: `repeat(${length}, minmax(0, 1fr))`,
        gap: '10px',
        width: '100%',
      }}
    >
      {digits.map((digit, idx) => (
        <input
          key={idx}
          ref={(el) => {
            inputsRef.current[idx] = el;
          }}
          type="text"
          inputMode="numeric"
          autoComplete={idx === 0 ? 'one-time-code' : 'off'}
          maxLength={length}
          value={digit}
          disabled={disabled}
          aria-label={`Digit ${idx + 1}`}
          onChange={(e) => handleChange(idx, e.target.value)}
          onKeyDown={(e) => handleKeyDown(idx, e)}
          onPaste={handlePaste}
          onFocus={(e) => {
            e.currentTarget.select();
            e.currentTarget.style.borderColor = '#582be8';
            e.currentTarget.style.boxShadow = '0 0 0 3px rgba(88, 43, 232, 0.14)';
          }}
          onBlur={(e) => {
            e.currentTarget.style.borderColor = digit ? '#7c5bf2' : '#d8d2f2';
            e.currentTarget.style.boxShadow = 'none';
          }}
          style={{
            width: '100%',
            height: '52px',
            textAlign: 'center',
            fontSize: '1.35rem',
            fontWeight: 800,
            color: '#140d3a',
            background: disabled ? '#f8fafc' : '#fcfbfe',
            border: `2px solid ${digit ? '#7c5bf2' : '#d8d2f2'}`,
            borderRadius: '12px',
            outline: 'none',
            boxSizing: 'border-box',
            transition: 'border-color 0.15s ease, box-shadow 0.15s ease',
            caretColor: '#582be8',
          }}
        />
      ))}
    </div>
  );
}
