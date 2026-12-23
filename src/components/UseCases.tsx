import {
  Backpack,
  Waves,
  Compass,
  Plane,
  ArrowRight,
  Sparkles,
  type LucideIcon,
} from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';

interface UseCasesProps {
  onOpenActivation?: () => void;
}

interface CaseItem {
  title: string;
  desc: string;
  linkText: string;
  icon: LucideIcon;
  colorClass: string;
}

export default function UseCases({ onOpenActivation: _onOpenActivation }: UseCasesProps) {
  const { t, i18n } = useTranslation();
  const navigate = useNavigate();

  const cases: CaseItem[] = [
    {
      title: t('useCases.case1Title'),
      desc: t('useCases.case1Desc'),
      linkText: t('useCases.case1Link'),
      icon: Backpack,
      colorClass: 'blue',
    },
    {
      title: t('useCases.case2Title'),
      desc: t('useCases.case2Desc'),
      linkText: t('useCases.case2Link'),
      icon: Waves,
      colorClass: 'green',
    },
    {
      title: t('useCases.case3Title'),
      desc: t('useCases.case3Desc'),
      linkText: t('useCases.case3Link'),
      icon: Compass,
      colorClass: 'purple',
    },
    {
      title: t('useCases.case4Title'),
      desc: t('useCases.case4Desc'),
      linkText: t('useCases.case4Link'),
      icon: Plane,
      colorClass: 'coral',
    },
  ];

  return (
    <section className="use-cases-section" id="use-cases">
      <div className="container">
        <div className="section-header">
          <div className="section-pill purple">
            <Sparkles size={13} />
            <span>{t('useCases.pill')}</span>
          </div>
          <h2 className="section-title">{t('useCases.title')}</h2>
          <p className="section-desc">{t('useCases.desc')}</p>
        </div>

        <div className="use-cases-grid">
          {cases.map((item, idx) => {
            const Icon = item.icon;
            return (
              <div key={idx} className="use-case-card">
                <div className={`use-case-icon-box ${item.colorClass}`}>
                  <Icon size={24} />
                </div>
                <h3 className="use-case-title">{item.title}</h3>
                <p className="use-case-desc">{item.desc}</p>
                <a
                  href={`/${i18n.language}/register`}
                  className="use-case-link"
                  onClick={(e) => {
                    e.preventDefault();
                    navigate(`/${i18n.language}/register`);
                  }}
                >
                  <span>{item.linkText}</span>
                  <ArrowRight size={14} />
                </a>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
