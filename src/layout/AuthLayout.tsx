import { Outlet, Link, Navigate, useLocation } from "react-router-dom";
import { Sparkles } from "lucide-react";
import { useTranslation } from "react-i18next";
import LoginPageDetails from "../pages/auth/details";
import type { AuthContextType } from "../pages/auth/context";
import LanguageToggle from "../components/LanguageToggle";
import Logo from "../components/Logo";
import { useAuth } from "../context/AuthContext";
import { extractLangFromPathname, stripLangPrefix } from "../utils/i18nRouting";

interface AuthLayoutProps {
  onOpenActivation?: () => void;
}

export default function AuthLayout({ onOpenActivation }: AuthLayoutProps) {
  const { t } = useTranslation();
  const { isAuthenticated } = useAuth();
  const location = useLocation();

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
                  <div
                    className="section-pill purple"
                    style={{ marginBottom: 0 }}
                  >
                    <Sparkles size={13} />
                    <span>{t("auth.portalBadge")}</span>
                  </div>
                </div>
              </div>

              {/* Dynamic Child Route (Login, Register, etc.) */}
              <Outlet context={contextValue} />

              {/* Tag Activation Quick Link */}
              <div className="login-card-footer">
                <p>
                  {t("auth.haveNewTag")}{" "}
                  <button
                    type="button"
                    className="link-highlight"
                    onClick={() => {
                      if (onOpenActivation) onOpenActivation();
                    }}
                  >
                    {t("auth.activateWithoutLogin")}
                  </button>
                </p>
              </div>
            </div>
          </div>

          {/* Right Column: Visual Showcase & Peace of Mind Panel */}
          <LoginPageDetails />
        </div>
      </div>
    </div>
  );
}
