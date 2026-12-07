import {
  FerrisWheel,
  Tent,
  GraduationCap,
  ShieldCheck,
  type LucideIcon,
} from "lucide-react";
import { useTranslation } from "react-i18next";

interface TrustPartner {
  icon: LucideIcon;
  label: string;
}

export default function TrustLogos() {
  const { t } = useTranslation();

  const trustPartners: TrustPartner[] = [
    { icon: FerrisWheel, label: t("trust.item1") },
    { icon: Tent, label: t("trust.item2") },
    { icon: GraduationCap, label: t("trust.item3") },
    { icon: ShieldCheck, label: t("trust.item4") },
  ];

  return (
    <section className="partners-section">
      <div className="container">
        <p className="partners-title">{t("trust.title")}</p>

        <div className="partners-grid">
          {trustPartners.map((item, idx) => {
            const Icon = item.icon;
            return (
              <div key={idx} className="partner-item">
                <div className="partner-icon-circle">
                  <Icon size={36} strokeWidth={1.8} />
                </div>
                <span>{item.label}</span>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
