import { Outlet, Link, Navigate, useLocation } from "react-router-dom";
import { useTranslation } from "react-i18next";
import LoginPageDetails from "../pages/auth/details";
import type { AuthContextType } from "../pages/auth/context";
import LanguageToggle from "../components/LanguageToggle";
import Logo from "../components/Logo";
import { useAuth } from "../context/AuthContext";
import {
  buildLocalizedPath,
  extractLangFromPathname,
  getLanguageOption,
  stripLangPrefix,
} from "../utils/i18nRouting";

interface AuthLayoutProps {
  onOpenActivation?: () => void;
}

export default function AuthLayout({ onOpenActivation }: AuthLayoutProps) {
  const { t, i18n } = useTranslation();
  const { isAuthenticated } = useAuth();
  const location = useLocation();
  const activeLang =
    extractLangFromPathname(location.pathname) || getLanguageOption(i18n.language).code;
  const privacyPath = buildLocalizedPath("/privacy", activeLang);
  const termsPath = buildLocalizedPath("/terms", activeLang);
  const cookiesPath = `${privacyPath}#cookies`;

  const strippedPath = stripLangPrefix(location.pathname);
  const isGuestOnlyRoute =
    strippedPath === "/auth" ||
    strippedPath === "/auth/login" ||
    strippedPath === "/auth/register";

  if (isAuthenticated && isGuestOnlyRoute) {
    const urlLang = extractLangFromPathname(location.pathname);
    return <Navigate to={urlLang ? `/${urlLang}/dashboard` : "/dashboard"} replace />;
  }

  const contextValue: AuthContextType = {
    onOpenActivation,
  };

  return (
    <div className="login-page-wrapper">
      {/* Main Login Grid */}
      <div className="login-main-container">
        <div className="login-grid">
          {/* Left Column: Form Card */}
          <div className="login-card-container">
            <div className="login-card">
              {/* Brand and Portal Badge Header */}
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  marginBottom: 20,
                }}
              >
                <Link to="/" className="nav-brand" style={{ gap: 8 }}>
                  <Logo height={34} />
                </Link>

                <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                  <LanguageToggle />
                </div>
              </div>

              {/* Dynamic Child Route (Login, Register, etc.) */}
              <div style={{ flex: 1, display: "flex", flexDirection: "column", justifyContent: "center", overflow: "hidden" }}>
                <div key={location.pathname} className="auth-route-transition">
                  <Outlet context={contextValue} />
                </div>
              </div>
            </div>
          </div>

          {/* Right Column: Visual Showcase & Peace of Mind Panel */}
          <LoginPageDetails />
        </div>

        {/* Auth Page Footer: Copyright & Legal Links */}
        <footer
          style={{
            width: "100%",
            marginTop: 18,
            padding: "4px 8px",
            display: "flex",
            flexWrap: "wrap",
            alignItems: "center",
            justifyContent: "center",
            textAlign: "center",
            gap: "8px 20px",
            fontSize: "0.8rem",
            color: "#64748b",
            boxSizing: "border-box",
          }}
        >
          <span>{t("footer.copyright")}</span>
          <div style={{ display: "flex", alignItems: "center", gap: 16, flexWrap: "wrap" }}>
            <Link
              to={privacyPath}
              style={{ color: "#64748b", textDecoration: "none", fontWeight: 500 }}
            >
              {t("footer.privacyPolicy")}
            </Link>
            <Link
              to={termsPath}
              style={{ color: "#64748b", textDecoration: "none", fontWeight: 500 }}
            >
              {t("footer.termsOfService")}
            </Link>
            <Link
              to={cookiesPath}
              style={{ color: "#64748b", textDecoration: "none", fontWeight: 500 }}
            >
              {t("footer.cookies")}
            </Link>
          </div>
        </footer>
      </div>
    </div>
  );
}
