import React, { useState, useEffect } from "react";
import { Link, useLocation, useNavigate, useSearchParams } from "react-router-dom";
import { useTranslation, Trans } from "react-i18next";
import {
  User,
  Mail,
  Lock,
  Eye,
  EyeOff,
  ArrowRight,
  AlertCircle,
  CheckCircle2,
} from "lucide-react";
import api from "../../../services/api";
import { getLanguageOption } from "../../../utils/i18nRouting";

export default function RegisterPage() {
  const { t, i18n } = useTranslation();
  const activeLang = getLanguageOption(i18n.resolvedLanguage || i18n.language).code;
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const initialEmail =
    ((location.state as { email?: string } | null)?.email ||
      searchParams.get("email") ||
      "").trim();

  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState(initialEmail);

  useEffect(() => {
    if (initialEmail && !email) {
      setEmail(initialEmail);
    }
  }, [initialEmail]);
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [acceptTerms, setAcceptTerms] = useState(false);
  const [newsletterOptIn, setNewsletterOptIn] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [emailConflict, setEmailConflict] = useState<
    null | "EMAIL_ALREADY_EXISTS" | "EMAIL_PENDING_VERIFICATION"
  >(null);
  const [resendingVerification, setResendingVerification] = useState(false);
  const [resendSuccessMsg, setResendSuccessMsg] = useState("");
  const [isSubmitted, setIsSubmitted] = useState(false);

  const handleResendVerification = async () => {
    if (!email.trim() || resendingVerification) return;
    try {
      setResendingVerification(true);
      setResendSuccessMsg("");
      await api.post("/auth/resend-verification", { email: email.trim() });
      setResendSuccessMsg(t("authExtra.register.resendSuccess"));
    } catch (err: any) {
      setErrorMsg(err.message || t("authExtra.register.errFailed"));
    } finally {
      setResendingVerification(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setErrorMsg("");
    setEmailConflict(null);
    setResendSuccessMsg("");

    if (password !== confirmPassword) {
      setErrorMsg(t("authExtra.register.errPasswordMismatch"));
      return;
    }

    if (password.length < 6) {
      setErrorMsg(t("authExtra.register.errPasswordLength"));
      return;
    }

    if (!acceptTerms) {
      setErrorMsg(t("authExtra.register.errAcceptTerms"));
      return;
    }

    setIsLoading(true);

    try {
      const fullName = `${firstName.trim()} ${lastName.trim()}`.trim();
      await api.post("/auth/register", {
        userName: email,
        firstName: firstName.trim(),
        lastName: lastName.trim(),
        name: fullName,
        email: email,
        password: password,
        newsletterOptIn,
        language: activeLang,
      });

      setIsLoading(false);
      setIsSubmitted(true);
    } catch (err: any) {
      setIsLoading(false);
      const code = err?.code || err?.response?.data?.code;
      const status = err?.status || err?.response?.status;
      const msgLower = String(err?.message || "").toLowerCase();

      if (code === "EMAIL_PENDING_VERIFICATION") {
        setEmailConflict("EMAIL_PENDING_VERIFICATION");
        return;
      }
      if (
        code === "EMAIL_ALREADY_EXISTS" ||
        status === 409 ||
        msgLower.includes("already taken") ||
        msgLower.includes("already exists") ||
        msgLower.includes("already registered")
      ) {
        setEmailConflict("EMAIL_ALREADY_EXISTS");
        return;
      }

      setErrorMsg(err.message || t("authExtra.register.errFailed"));
    }
  };

  return (
    <>
      {!isSubmitted && (
        <div className="login-header">
          <h1 className="login-title">{t("authExtra.register.title")}</h1>
          <p className="login-subtitle">
            {t("authExtra.register.subtitle")}
          </p>
        </div>
      )}

      {errorMsg && (
        <div className="login-error-alert">
          <AlertCircle size={16} />
          <span>{errorMsg}</span>
        </div>
      )}

      {isSubmitted ? (
        <div style={{ textAlign: "center", padding: "20px 0" }}>
          <CheckCircle2
            size={64}
            strokeWidth={1.8}
            style={{ color: "#16a34a", margin: "0 auto 16px", display: "block" }}
          />
          <h2 className="login-title" style={{ fontSize: "1.4rem" }}>{t("authExtra.register.checkInboxTitle")}</h2>
          <p className="login-subtitle" style={{ marginTop: 8 }}>
            <Trans
              i18nKey="authExtra.register.checkInboxDesc"
              values={{ email }}
              components={{ strong: <strong /> }}
            />
          </p>
          <Link
            to="/auth/login"
            className="btn-primary login-submit-btn"
            style={{
              display: "inline-flex",
              alignItems: "center",
              justifyContent: "center",
              gap: 8,
              marginTop: 24,
              textDecoration: "none",
            }}
          >
            <span>{t("authExtra.register.goToLogin")}</span>
            <ArrowRight size={18} />
          </Link>
        </div>
      ) : (
        <>
          {/* Register Form */}
          <form onSubmit={handleSubmit} className="login-form">
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
              <div className="form-group">
                <label htmlFor="reg-first-name">{t("authExtra.register.firstNameLabel")}</label>
                <div className="input-with-icon">
                  <User size={18} className="input-icon" />
                  <input
                    id="reg-first-name"
                    type="text"
                    placeholder={t("authExtra.register.firstNamePlaceholder")}
                    value={firstName}
                    onChange={(e) => setFirstName(e.target.value)}
                    required
                  />
                </div>
              </div>

              <div className="form-group">
                <label htmlFor="reg-last-name">{t("authExtra.register.lastNameLabel")}</label>
                <div className="input-with-icon">
                  <User size={18} className="input-icon" />
                  <input
                    id="reg-last-name"
                    type="text"
                    placeholder={t("authExtra.register.lastNamePlaceholder")}
                    value={lastName}
                    onChange={(e) => setLastName(e.target.value)}
                    required
                  />
                </div>
              </div>
            </div>

            <div className="form-group">
              <label htmlFor="reg-email">{t("authExtra.register.emailLabel")}</label>
              <div className="input-with-icon">
                <Mail size={18} className="input-icon" />
                <input
                  id="reg-email"
                  type="email"
                  placeholder={t("authExtra.register.emailPlaceholder")}
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (emailConflict) setEmailConflict(null);
                  }}
                  style={
                    emailConflict
                      ? {
                          borderColor: "#ef4444",
                          boxShadow: "0 0 0 3px rgba(239, 68, 68, 0.1)",
                        }
                      : undefined
                  }
                  required
                />
              </div>
            </div>

            <div className="form-group">
              <div className="form-label-row">
                <label htmlFor="reg-password">{t("authExtra.register.passwordLabel")}</label>
              </div>
              <div className="input-with-icon">
                <Lock size={18} className="input-icon" />
                <input
                  id="reg-password"
                  type={showPassword ? "text" : "password"}
                  placeholder={t("authExtra.register.passwordPlaceholder")}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
                <button
                  type="button"
                  className="password-toggle-btn"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label={t("authExtra.register.togglePasswordAria")}
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            <div className="form-group">
              <div className="form-label-row">
                <label htmlFor="reg-confirm-password">{t("authExtra.register.confirmPasswordLabel")}</label>
              </div>
              <div className="input-with-icon">
                <Lock size={18} className="input-icon" />
                <input
                  id="reg-confirm-password"
                  type={showPassword ? "text" : "password"}
                  placeholder={t("authExtra.register.confirmPasswordPlaceholder")}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  required
                />
              </div>
            </div>

            {/* Terms & Conditions (Required) + Newsletter Opt-in (Optional) */}
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                gap: 10,
                marginTop: 4,
                marginBottom: 8,
              }}
            >
              <label
                htmlFor="reg-accept-terms"
                style={{
                  display: "flex",
                  alignItems: "flex-start",
                  gap: 10,
                  fontSize: "0.84rem",
                  lineHeight: 1.45,
                  color: "#475569",
                  cursor: "pointer",
                  userSelect: "none",
                }}
              >
                <input
                  id="reg-accept-terms"
                  type="checkbox"
                  checked={acceptTerms}
                  onChange={(e) => {
                    setAcceptTerms(e.target.checked);
                    if (e.target.checked && errorMsg) setErrorMsg("");
                  }}
                  required
                  style={{
                    width: 16,
                    height: 16,
                    marginTop: 2,
                    accentColor: "#582be8",
                    flexShrink: 0,
                    cursor: "pointer",
                  }}
                />
                <span>
                  <Trans
                    i18nKey="authExtra.register.acceptTermsLabel"
                    components={{
                      terms: (
                        <Link
                          to={`/${activeLang}/terms`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="link-highlight"
                          style={{ fontWeight: 600 }}
                        />
                      ),
                      privacy: (
                        <Link
                          to={`/${activeLang}/privacy`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="link-highlight"
                          style={{ fontWeight: 600 }}
                        />
                      ),
                    }}
                  />{" "}
                  <span style={{ color: "#e53e3e", fontWeight: 700 }}>*</span>
                </span>
              </label>

              <label
                htmlFor="reg-newsletter-optin"
                style={{
                  display: "flex",
                  alignItems: "flex-start",
                  gap: 10,
                  fontSize: "0.84rem",
                  lineHeight: 1.45,
                  color: "#475569",
                  cursor: "pointer",
                  userSelect: "none",
                }}
              >
                <input
                  id="reg-newsletter-optin"
                  type="checkbox"
                  checked={newsletterOptIn}
                  onChange={(e) => setNewsletterOptIn(e.target.checked)}
                  style={{
                    width: 16,
                    height: 16,
                    marginTop: 2,
                    accentColor: "#582be8",
                    flexShrink: 0,
                    cursor: "pointer",
                  }}
                />
                <span>{t("authExtra.register.newsletterOptInLabel")}</span>
              </label>
            </div>

            {emailConflict && (
              <div className="login-error-alert" style={{ alignItems: "flex-start", marginBottom: 4 }}>
                <span style={{ lineHeight: 1.5 }}>
                  {emailConflict === "EMAIL_PENDING_VERIFICATION" ? (
                    <>
                      <Trans
                        i18nKey="authExtra.register.emailPendingInline"
                        values={{ email }}
                        components={{
                          resend: (
                            <button
                              type="button"
                              onClick={handleResendVerification}
                              disabled={resendingVerification}
                              style={{
                                background: "none",
                                border: "none",
                                padding: 0,
                                color: "inherit",
                                fontWeight: 700,
                                textDecoration: "underline",
                                cursor: resendingVerification ? "not-allowed" : "pointer",
                                font: "inherit",
                              }}
                            />
                          ),
                        }}
                      />
                      {resendSuccessMsg && (
                        <span style={{ display: "block", marginTop: 4, color: "#059669", fontWeight: 600 }}>
                          {resendSuccessMsg}
                        </span>
                      )}
                    </>
                  ) : (
                    <Trans
                      i18nKey="authExtra.register.emailExistsInline"
                      values={{ email }}
                      components={{
                        signin: (
                          <Link
                            to="/auth/login"
                            state={{ email: email.trim() }}
                            style={{ color: "inherit", fontWeight: 700, textDecoration: "underline" }}
                          />
                        ),
                        reset: (
                          <Link
                            to="/auth/forgot-password"
                            style={{ color: "inherit", fontWeight: 700, textDecoration: "underline" }}
                          />
                        ),
                      }}
                    />
                  )}
                </span>
              </div>
            )}

            <button
              type="submit"
              className="btn-primary login-submit-btn"
              disabled={isLoading}
            >
              {isLoading ? (
                <span>{t("authExtra.register.submitting")}</span>
              ) : (
                <>
                  <span>{t("authExtra.register.submitBtn")}</span>
                  <ArrowRight size={18} />
                </>
              )}
            </button>
          </form>

          <div className="login-divider">
            <span>{t("authExtra.register.orSignUpWith")}</span>
          </div>

          {/* Social Register Buttons */}
          <div className="social-login-grid">
            <button
              type="button"
              className="social-btn"
              onClick={() => navigate("/dashboard")}
            >
              <svg width="18" height="18" viewBox="0 0 24 24">
                <path
                  fill="#4285F4"
                  d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.66-5.17 3.66-9.17z"
                />
                <path
                  fill="#34A853"
                  d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.1-6.72-4.93H1.25v3.15C3.26 21.36 7.34 24 12 24z"
                />
                <path
                  fill="#FBBC05"
                  d="M5.28 14.27c-.25-.72-.38-1.49-.38-2.27s.13-1.55.38-2.27V6.58H1.25C.45 8.18 0 9.97 0 12s.45 3.82 1.25 5.42l4.03-3.15z"
                />
                <path
                  fill="#EA4335"
                  d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.34 0 3.26 2.64 1.25 6.58l4.03 3.15c.95-2.83 3.6-4.93 6.72-4.93z"
                />
              </svg>
              <span>{t("authExtra.register.google")}</span>
            </button>

            <button
              type="button"
              className="social-btn"
              onClick={() => navigate("/dashboard")}
            >
              <svg
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="currentColor"
              >
                <path d="M18.71 19.5c-.83 1.24-1.71 2.45-3.05 2.47-1.34.03-1.77-.79-3.29-.79-1.53 0-2 .77-3.27.82-1.31.05-2.3-1.32-3.14-2.53C4.25 17 2.94 12.45 4.7 9.39c.87-1.52 2.43-2.48 4.12-2.51 1.28-.02 2.5.87 3.29.87.78 0 2.26-1.07 3.81-.91.65.03 2.47.26 3.64 1.98-.09.06-2.17 1.28-2.15 3.81.03 3.02 2.65 4.03 2.68 4.04-.03.07-.42 1.44-1.38 2.83M15.97 6.42c.62-.75 1.04-1.8 0.93-2.85-.9.04-1.98.6-2.63 1.35-.57.65-1.07 1.72-.94 2.74 1.01.08 2.02-.49 2.64-1.24z" />
              </svg>
              <span>{t("authExtra.register.apple")}</span>
            </button>
          </div>

          {/* Switch to Login Link */}
          <div style={{ textAlign: "center", marginTop: 18, fontSize: "0.86rem", color: "var(--text-muted)" }}>
            {t("authExtra.register.alreadyHaveAccount")}{" "}
            <Link to="/auth/login" className="link-highlight" style={{ fontWeight: 600 }}>
              {t("authExtra.register.signInLink")}
            </Link>
          </div>
        </>
      )}
    </>
  );
}
