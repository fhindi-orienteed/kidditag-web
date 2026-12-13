import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { Menu, X, ChevronRight } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import LanguageToggle from './LanguageToggle';
import Logo from './Logo';
import { useAuth } from '../context/AuthContext';
import { getLanguageOption, stripLangPrefix } from '../utils/i18nRouting';

interface NavbarProps {
  onOpenActivation?: () => void;
}

export default function Navbar({ onOpenActivation: _onOpenActivation }: NavbarProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const { t, i18n } = useTranslation();
  const { isAuthenticated } = useAuth();
  const activeLang = getLanguageOption(i18n.resolvedLanguage || i18n.language).code;
  const homePath = `/${activeLang}`;
  const dashboardPath = `/${activeLang}/dashboard`;
  const loginPath = `/${activeLang}/auth/login`;
  const dashboardLabel = activeLang === 'ar' ? 'لوحة التحكم' : 'Dashboard';

  const scrollToSection = (e: React.MouseEvent<HTMLAnchorElement>, id: string) => {
    e.preventDefault();
    if (stripLangPrefix(location.pathname) !== '/') {
      navigate(homePath);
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
          <Link to={homePath} className="nav-brand">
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

            {isAuthenticated ? (
              <Link to={dashboardPath} className="nav-cta-btn" id="nav-dashboard-btn">
                <span>{dashboardLabel}</span>
              </Link>
            ) : (
              <Link to={loginPath} className="nav-cta-btn" id="nav-login-btn">
                <span>{t('nav.login')}</span>
              </Link>
            )}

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
          <Link
            to={isAuthenticated ? dashboardPath : loginPath}
            className="btn-primary"
            onClick={() => setMobileMenuOpen(false)}
          >
            <span>{isAuthenticated ? dashboardLabel : t('nav.loginToDashboard')}</span>
            <ChevronRight size={16} />
          </Link>
          <LanguageToggle showFullLabel />
        </div>
      </div>
    </header>
  );
}
