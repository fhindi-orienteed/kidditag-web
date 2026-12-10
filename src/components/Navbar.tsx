import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { Menu, X, ChevronRight } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import LanguageToggle from './LanguageToggle';
import Logo from './Logo';

interface NavbarProps {
  onOpenActivation?: () => void;
}

export default function Navbar({ onOpenActivation }: NavbarProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const { t } = useTranslation();

  const scrollToSection = (e: React.MouseEvent<HTMLAnchorElement>, id: string) => {
    e.preventDefault();
    if (location.pathname !== '/') {
      navigate('/');
      setTimeout(() => {
        const el = document.getElementById(id);
        if (el) el.scrollIntoView({ behavior: 'smooth' });
      }, 150);
    } else {
      const el = document.getElementById(id);
      if (el) el.scrollIntoView({ behavior: 'smooth' });
    }
    setMobileMenuOpen(false);
  };

  return (
    <header className="navbar-wrapper">
      <div className="container">
        <nav className="navbar" aria-label="Main Navigation">
          {/* Brand Logo */}
          <Link to="/" className="nav-brand">
            <Logo height={50} />
          </Link>

          {/* Desktop Nav Links */}
          <ul className="nav-links">
            <li>
              <a href="#how-it-works" className="nav-link" onClick={(e) => scrollToSection(e, 'how-it-works')}>
                {t('nav.howItWorks')}
              </a>
            </li>
            <li>
              <a href="#scan-demo" className="nav-link" onClick={(e) => scrollToSection(e, 'scan-demo')}>
                {t('nav.demo')}
              </a>
            </li>
            <li>
              <a href="#reviews" className="nav-link" onClick={(e) => scrollToSection(e, 'reviews')}>
                {t('nav.reviews')}
              </a>
            </li>
            <li>
              <a href="#use-cases" className="nav-link" onClick={(e) => scrollToSection(e, 'use-cases')}>
                {t('nav.forGroups')}
              </a>
            </li>
            <li>
              <a href="#pricing" className="nav-link" onClick={(e) => scrollToSection(e, 'pricing')}>
                {t('nav.pricing')}
              </a>
            </li>
            <li>
              <a href="#faq" className="nav-link" onClick={(e) => scrollToSection(e, 'faq')}>
                {t('nav.faq')}
              </a>
            </li>
          </ul>

          {/* Nav Actions */}
          <div className="nav-actions">
            {/* Language Toggle */}
            <LanguageToggle />

            {onOpenActivation && (
              <button
                type="button"
                className="nav-login-btn"
                id="nav-register-tag-btn"
                onClick={() => onOpenActivation()}
                style={{ background: 'none', border: '1px solid var(--border-card)', cursor: 'pointer' }}
              >
                {t('nav.registerTag')}
              </button>
            )}

            <Link to="/auth/login" className="nav-cta-btn" id="nav-login-btn">
              <span>{t('nav.login')}</span>
            </Link>

            {/* Mobile Hamburger Button */}
            <button
              className="mobile-menu-btn"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              aria-label="Toggle mobile menu"
            >
              {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
          </div>
        </nav>
      </div>

      {/* Mobile Drawer */}
      <div className={`mobile-nav-drawer ${mobileMenuOpen ? 'open' : ''}`}>
        <ul className="mobile-nav-links">
          <li><a href="#how-it-works" className="nav-link" onClick={(e) => scrollToSection(e, 'how-it-works')}>{t('nav.howItWorks')}</a></li>
          <li><a href="#scan-demo" className="nav-link" onClick={(e) => scrollToSection(e, 'scan-demo')}>{t('nav.demo')}</a></li>
          <li><a href="#reviews" className="nav-link" onClick={(e) => scrollToSection(e, 'reviews')}>{t('nav.reviews')}</a></li>
          <li><a href="#use-cases" className="nav-link" onClick={(e) => scrollToSection(e, 'use-cases')}>{t('nav.forGroupsSchools')}</a></li>
          <li><a href="#pricing" className="nav-link" onClick={(e) => scrollToSection(e, 'pricing')}>{t('nav.pricingPlans')}</a></li>
          <li><a href="#faq" className="nav-link" onClick={(e) => scrollToSection(e, 'faq')}>{t('nav.frequentlyAskedQuestions')}</a></li>
        </ul>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', marginTop: '10px' }}>
          <Link to="/auth/login" className="btn-primary" onClick={() => setMobileMenuOpen(false)}>
            <span>{t('nav.loginToDashboard')}</span>
            <ChevronRight size={16} />
          </Link>
          <button className="btn-secondary" onClick={() => { setMobileMenuOpen(false); onOpenActivation?.(); }}>
            {t('nav.registerTag')}
          </button>
          <LanguageToggle showFullLabel />
        </div>
      </div>
    </header>
  );
}
