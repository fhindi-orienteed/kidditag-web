import {
  Tag,
  ShieldCheck,
  BellRing,
  ArrowRight,
  Sparkles,
  type LucideIcon,
} from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';

interface HowItWorksProps {
  onOpenActivation?: () => void;
}

interface StepItem {
  step: string;
  title: string;
  desc: string;
  linkText: string;
  icon: LucideIcon;
  colorClass: string;
}

export default function HowItWorks({ onOpenActivation: _onOpenActivation }: HowItWorksProps) {
  const { t, i18n } = useTranslation();
  const navigate = useNavigate();

  const steps: StepItem[] = [
    {
      step: t('howItWorks.step1.step'),
      title: t('howItWorks.step1.title'),
      desc: t('howItWorks.step1.desc'),
      linkText: t('howItWorks.step1.link'),
      icon: Tag,
      colorClass: 'purple',
    },
    {
      step: t('howItWorks.step2.step'),
      title: t('howItWorks.step2.title'),
      desc: t('howItWorks.step2.desc'),
      linkText: t('howItWorks.step2.link'),
      icon: ShieldCheck,
      colorClass: 'green',
    },
    {
      step: t('howItWorks.step3.step'),
      title: t('howItWorks.step3.title'),
      desc: t('howItWorks.step3.desc'),
      linkText: t('howItWorks.step3.link'),
      icon: BellRing,
      colorClass: 'violet',
    },
  ];

  return (
    <section className="how-it-works-section" id="how-it-works">
      <div className="container">
        <div className="section-header">
          <div className="section-pill purple">
            <Sparkles size={13} />
            <span>{t('howItWorks.pill')}</span>
          </div>
          <h2 className="section-title">{t('howItWorks.title')}</h2>
          <p className="section-desc">{t('howItWorks.desc')}</p>
        </div>

        <div className="steps-grid">
          {steps.map((item, idx) => {
            const Icon = item.icon;
            return (
              <div key={idx} className="step-card">
                <div className={`step-icon-box ${item.colorClass}`}>
                  <Icon size={26} />
                </div>
                <span className="step-pill">{item.step}</span>
                <h3 className="step-title">{item.title}</h3>
                <p className="step-desc">{item.desc}</p>
                <a
                  href={`/${i18n.language}/register`}
                  className="step-link"
                  onClick={(e) => {
                    e.preventDefault();
                    navigate(`/${i18n.language}/register`);
                  }}
                >
                  <span>{item.linkText}</span>
                  <ArrowRight size={15} />
                </a>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
