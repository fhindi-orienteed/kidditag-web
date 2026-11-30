import { ShieldCheck, Lock, UserCheck, EyeOff, ArrowLeft, Mail } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function SafeguardPage() {
  return (
    <div className="content-page-wrapper">
      <div className="container">
        {/* Header */}
        <div className="content-page-header">
          <div>
            <Link to="/" className="back-link">
              <ArrowLeft size={16} />
              <span>Back to Home</span>
            </Link>
          </div>

          <div className="section-pill purple" style={{ marginTop: 14, marginBottom: 12 }}>
            <ShieldCheck size={14} />
            <span>CHILD SAFETY & PROTECTION STANDARD</span>
          </div>

          <h1 className="content-page-title">Child Safeguard Protocol</h1>
          <p className="content-page-subtitle">
            At KiddieTag, child safety is not just a feature — it is our foundation. This protocol outlines the strict safeguards we enforce to protect children's identity, data, and physical wellbeing.
          </p>
          <div className="content-page-meta">
            <span>Effective Date: November 2026</span>
            <span>•</span>
            <span>Protocol v1.0</span>
          </div>
        </div>

        {/* 4 Safeguard Pillars */}
        <div className="privacy-pillars-grid">
          <div className="pillar-card">
            <div className="pillar-icon-box purple">
              <EyeOff size={22} />
            </div>
            <h3>Data Minimisation</h3>
            <p>
              Public scan pages reveal only emergency essentials — never home addresses, school names, or private family details.
            </p>
          </div>

          <div className="pillar-card">
            <div className="pillar-icon-box green">
              <Lock size={22} />
            </div>
            <h3>End-to-End Encryption</h3>
            <p>
              All medical alerts, emergency contacts, and account credentials are encrypted with AES-256 and TLS 1.3 HTTPS.
            </p>
          </div>

          <div className="pillar-card">
            <div className="pillar-icon-box violet">
              <UserCheck size={22} />
            </div>
            <h3>Verified Guardian Control</h3>
            <p>
              Only authenticated parents with optional Two-Factor Authentication (2FA) can edit or share access to a child profile.
            </p>
          </div>

          <div className="pillar-card">
            <div className="pillar-icon-box blue">
              <ShieldCheck size={22} />
            </div>
            <h3>Anti-Scraping & Rate Limits</h3>
            <p>
              Strict IP rate limiting prevents automated scanning or enumeration attacks against tag codes.
            </p>
          </div>
        </div>

        {/* Detailed Protocol Sections */}
        <div className="legal-article-card">
          <section className="legal-section">
            <h2>1. Minimal Emergency Exposure</h2>
            <p>
              When a lost child's tag is scanned, the public page displays strictly what is needed for an immediate reunion: first name, photo, critical allergy/medical warnings, and emergency contact buttons.
            </p>
          </section>

          <section className="legal-section">
            <h2>2. Rate Limiting & Abuse Prevention</h2>
            <p>
              All public tag scan endpoints are guarded by automated IP-based rate limiters (15 requests/minute). Any suspicious scanning pattern is automatically throttled and blocked.
            </p>
          </section>

          <section className="legal-section">
            <h2>3. Right to Instant Revocation & Deletion</h2>
            <p>
              Parents can deactivate a lost tag or permanently delete their child's profile with one click inside the Parent Dashboard. Associated data is purged immediately from active systems.
            </p>
          </section>

          <section className="legal-section" style={{ borderBottom: 'none', paddingBottom: 0 }}>
            <h2>4. Reporting a Safety Concern</h2>
            <p>
              If you ever observe misuse of a KiddieTag profile or suspect a child safety concern, contact our dedicated safety officer immediately:
            </p>
            <div style={{ marginTop: 16 }}>
              <a
                href="mailto:safety@kidditag.com"
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 8,
                  color: '#7C3AED',
                  fontWeight: 600,
                  textDecoration: 'none',
                }}
              >
                <Mail size={16} />
                <span>safety@kidditag.com</span>
              </a>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
