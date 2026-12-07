import React, { useState } from 'react';
import {
  CheckCircle2,
  Sparkles,
  Lock,
} from 'lucide-react';
import { useTranslation } from 'react-i18next';
import heroVisualImg from '../assets/hero-visual.jpg';

interface HeroProps {
  onOpenActivation?: (code?: string) => void;
}

export default function Hero({ onOpenActivation }: HeroProps) {
  const [activationInput, setActivationInput] = useState('');
  const { t } = useTranslation();

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    onOpenActivation?.(activationInput);
  };

  return (
    <section className="hero-section" id="hero">
      <div className="hero-bg-media" aria-hidden="true">
        <img
          src={heroVisualImg}
          alt="KiddieTag QR safety card scanned via iPhone showing emergency profile"
          className="hero-bg-img"
        />
      </div>

      <div className="container hero-container">
        <div className="hero-grid">
          {/* Text & CTA Column */}
          <div className="hero-content">
            <div className="section-pill green">
              <Sparkles size={14} />
              <span>{t('hero.pill')}</span>
            </div>

            <h1 className="hero-headline">
              {t('hero.headline1')}{' '}
              <span className="highlight-purple">{t('hero.headline2')}</span>
            </h1>

            <p className="hero-subtitle">{t('hero.subtitle')}</p>

            <form className="hero-input-box" onSubmit={handleSubmit}>
              <input
                type="text"
                placeholder={t('hero.inputPlaceholder')}
                value={activationInput}
                onChange={(e) => setActivationInput(e.target.value)}
                id="hero-activation-input"
              />
              <button
                type="submit"
                className="btn-primary"
                id="hero-activate-btn"
                style={{ padding: '10px 22px', fontSize: '0.92rem' }}
              >
                <span>{t('hero.activateBtn')}</span>
                <span>🏷️</span>
              </button>
            </form>

            <div className="hero-trust-bullets">
              <span className="hero-trust-bullet">
                <CheckCircle2 size={16} />
                <span>{t('hero.trust1')}</span>
              </span>
              <span className="hero-trust-bullet">
                <Lock size={16} style={{ color: 'var(--brand-purple)' }} />
                <span>{t('hero.trust2')}</span>
              </span>
            </div>

            <div className="hero-social-proof">
              <div className="avatar-stack">
                <img src="https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=80&h=80&fit=crop&crop=faces" alt="Parent Avatar" />
                <img src="https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=80&h=80&fit=crop&crop=faces" alt="Parent Avatar" />
                <img src="https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=80&h=80&fit=crop&crop=faces" alt="Parent Avatar" />
                <img src="https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=80&h=80&fit=crop&crop=faces" alt="Parent Avatar" />
              </div>
              <p
                className="social-proof-text"
                dangerouslySetInnerHTML={{ __html: t('hero.socialProof') }}
              />
            </div>
          </div>

          {/* Spacer column to keep hero photo subject unobstructed */}
          <div className="hero-card-container" aria-hidden="true" />
        </div>
      </div>
    </section>
  );
}
