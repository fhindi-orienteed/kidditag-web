import { MapPin, Shield, ShieldCheck, Smartphone } from "lucide-react";
import { useTranslation } from "react-i18next";

export default function LoginPageDetails() {
  const { t } = useTranslation();

  return (
    <div className="login-showcase-panel">
      <div className="showcase-glow-orb"></div>

      <div className="showcase-content">
        <div
          className="section-pill green"
          style={{
            background: "rgba(16, 185, 129, 0.2)",
            color: "#34d399",
            border: "1px solid rgba(52, 211, 153, 0.4)",
          }}
        >
          <ShieldCheck size={14} />
          <span>{t("auth.showcasePill")}</span>
        </div>

        <h2 className="showcase-title">{t("auth.showcaseTitle")}</h2>

        <p className="showcase-desc">{t("auth.showcaseDesc")}</p>

        {/* Feature Pill Highlights */}
        <div className="showcase-features-list">
          <div className="showcase-feature-item">
            <div className="feature-icon-box">
              <MapPin size={18} />
            </div>
            <div>
              <h4>{t("auth.feat1Title")}</h4>
              <p>{t("auth.feat1Desc")}</p>
            </div>
          </div>

          <div className="showcase-feature-item">
            <div className="feature-icon-box">
              <Shield size={18} />
            </div>
            <div>
              <h4>{t("auth.feat2Title")}</h4>
              <p>{t("auth.feat2Desc")}</p>
            </div>
          </div>

          <div className="showcase-feature-item">
            <div className="feature-icon-box">
              <Smartphone size={18} />
            </div>
            <div>
              <h4>{t("auth.feat3Title")}</h4>
              <p>{t("auth.feat3Desc")}</p>
            </div>
          </div>
        </div>

        {/* Live Scan Notification Card preview */}
        <div className="showcase-preview-pill">
          <p className="showcase-preview-title">{t("auth.previewTitle")}</p>
          <p className="showcase-preview-desc">{t("auth.previewDesc")}</p>
        </div>
      </div>
    </div>
  );
}
