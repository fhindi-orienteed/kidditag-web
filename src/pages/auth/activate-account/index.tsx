import { useState, useEffect } from 'react';
import { useSearchParams, Link, useNavigate, useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Lock, Eye, EyeOff, Loader2, CheckCircle2, AlertTriangle, UserCheck } from 'lucide-react';
import api from '../../../services/api';
import { extractLangFromPathname } from '../../../utils/i18nRouting';

export default function ActivateAccountPage() {
  const { t } = useTranslation();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const location = useLocation();
  const token = searchParams.get('token');

  const urlLang = extractLangFromPathname(location.pathname);
  const loginPath = urlLang ? `/${urlLang}/auth/login` : '/auth/login';

  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!token) {
      setError(t('authExtra.activate.errInvalidToken'));
    }
  }, [token, t]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token) return;

    if (password.length < 6) {
      setError(t('authExtra.activate.errPasswordLength'));
      return;
    }

    if (password !== confirmPassword) {
      setError(t('authExtra.activate.errPasswordMismatch'));
      return;
    }

    setLoading(true);
    setError(null);

    try {
      await api.post('/auth/activate-account', {
        token,
        password,
      });
      setSuccess(true);
      setTimeout(() => {
        navigate(loginPath);
      }, 3500);
    } catch (err: any) {
      setError(err.response?.data?.message || err.message || t('authExtra.activate.errFailed'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-card" style={{ maxWidth: 460, margin: '0 auto' }}>
      <div className="auth-header" style={{ textAlign: 'center', marginBottom: 24 }}>
        <div
          style={{
            width: 54,
            height: 54,
            borderRadius: 16,
            background: '#f4f0ff',
            color: '#582be8',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            margin: '0 auto 16px',
          }}
        >
          <UserCheck size={28} />
        </div>
        <h1 style={{ fontSize: '1.6rem', fontWeight: 800, color: '#140d3a', margin: '0 0 8px' }}>
          {t('authExtra.activate.title')}
        </h1>
        <p style={{ color: '#595573', fontSize: '0.92rem', margin: 0 }}>
          {t('authExtra.activate.subtitle')}
        </p>
      </div>

      {success ? (
        <div
          style={{
            background: '#f0fdf4',
            border: '1px solid #bbf7d0',
            borderRadius: 14,
            padding: 24,
            textAlign: 'center',
          }}
        >
          <CheckCircle2 size={40} style={{ color: '#16a34a', margin: '0 auto 12px' }} />
          <h3 style={{ color: '#14532d', fontSize: '1.15rem', fontWeight: 700, margin: '0 0 8px' }}>
            {t('authExtra.activate.successTitle')}
          </h3>
          <p style={{ color: '#166534', fontSize: '0.88rem', lineHeight: 1.5, margin: '0 0 16px' }}>
            {t('authExtra.activate.successDesc')}
          </p>
          <Link
            to={loginPath}
            className="btn-primary"
            style={{ display: 'inline-flex', textDecoration: 'none', padding: '10px 20px', fontSize: '0.9rem' }}
          >
            {t('authExtra.activate.loginNow')}
          </Link>
        </div>
      ) : !token ? (
        <div
          style={{
            background: '#fff7ed',
            border: '1px solid #fed7aa',
            borderRadius: 14,
            padding: 24,
            textAlign: 'center',
          }}
        >
          <AlertTriangle size={36} style={{ color: '#ea580c', margin: '0 auto 12px' }} />
          <h3 style={{ color: '#9a3412', fontSize: '1.05rem', fontWeight: 700, margin: '0 0 8px' }}>
            {t('authExtra.activate.missingTokenTitle')}
          </h3>
          <p style={{ color: '#c2410c', fontSize: '0.88rem', margin: '0 0 16px' }}>
            {t('authExtra.activate.missingTokenDesc')}
          </p>
          <Link
            to={loginPath}
            className="btn-primary"
            style={{ display: 'inline-flex', textDecoration: 'none', padding: '10px 20px', fontSize: '0.9rem' }}
          >
            {t('authExtra.activate.backToLogin')}
          </Link>
        </div>
      ) : (
        <form onSubmit={handleSubmit}>
          {error && (
            <div
              style={{
                background: '#fef2f2',
                border: '1px solid #fecaca',
                color: '#991b1b',
                padding: '12px 14px',
                borderRadius: 10,
                fontSize: '0.85rem',
                marginBottom: 16,
              }}
            >
              {error}
            </div>
          )}

          <div style={{ marginBottom: 16 }}>
            <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, color: '#140d3a', marginBottom: 8 }}>
              {t('authExtra.activate.passwordLabel')}
            </label>
            <div style={{ position: 'relative' }}>
              <input
                type={showPassword ? 'text' : 'password'}
                className="dash-input"
                placeholder={t('authExtra.activate.passwordPlaceholder')}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                style={{
                  width: '100%',
                  padding: '12px 42px 12px 42px',
                  borderRadius: 12,
                  border: '1px solid #e7e2f5',
                  fontSize: '0.95rem',
                }}
                required
              />
              <Lock
                size={18}
                style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', color: '#8d89a5' }}
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                style={{
                  position: 'absolute',
                  right: 14,
                  top: '50%',
                  transform: 'translateY(-50%)',
                  background: 'none',
                  border: 'none',
                  cursor: 'pointer',
                  color: '#8d89a5',
                  padding: 0,
                }}
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
          </div>

          <div style={{ marginBottom: 24 }}>
            <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, color: '#140d3a', marginBottom: 8 }}>
              {t('authExtra.activate.confirmPasswordLabel')}
            </label>
            <div style={{ position: 'relative' }}>
              <input
                type={showPassword ? 'text' : 'password'}
                className="dash-input"
                placeholder={t('authExtra.activate.confirmPasswordPlaceholder')}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                style={{
                  width: '100%',
                  padding: '12px 14px 12px 42px',
                  borderRadius: 12,
                  border: '1px solid #e7e2f5',
                  fontSize: '0.95rem',
                }}
                required
              />
              <Lock
                size={18}
                style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', color: '#8d89a5' }}
              />
            </div>
          </div>

          <button
            type="submit"
            className="btn-primary"
            style={{
              width: '100%',
              padding: '13px',
              borderRadius: 12,
              fontSize: '1rem',
              fontWeight: 700,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 8,
            }}
            disabled={loading}
          >
            {loading ? (
              <>
                <Loader2 size={18} className="spin" />
                <span>{t('authExtra.activate.activating')}</span>
              </>
            ) : (
              <span>{t('authExtra.activate.submitBtn')}</span>
            )}
          </button>
        </form>
      )}
    </div>
  );
}
