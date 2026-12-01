import { Outlet, Link } from "react-router-dom";
import { ShieldCheck, Sparkles } from "lucide-react";
import { useTranslation } from "react-i18next";
import LoginPageDetails from "../pages/auth/details";
import type { AuthContextType } from "../pages/auth/context";
import LanguageToggle from "../components/LanguageToggle";

interface AuthLayoutProps {
  onOpenActivation?: () => void;
}

export default function AuthLayout({ onOpenActivation }: AuthLayoutProps) {
  const { t } = useTranslation();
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
                  <div
                    className="brand-icon-box"
                    style={{ width: 34, height: 34 }}
                  >
                    <ShieldCheck size={18} strokeWidth={2.4} />
                  </div>
                  <span className="brand-name" style={{ fontSize: "1.2rem" }}>
                    KiddieTag
                  </span>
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
