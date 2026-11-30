import { ShieldCheck, Lock, Zap, Globe, Heart, ArrowLeft, ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function AboutPage() {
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
            <Heart size={14} />
            <span>OUR STORY & MISSION</span>
          </div>

          <h1 className="content-page-title">About KiddieTag</h1>
          <p className="content-page-subtitle">
            We started with one clear mission: make sure no child is ever lost without a safe, instant way back home to their family.
          </p>
        </div>

        {/* 4 Core Values Grid */}
        <div className="privacy-pillars-grid">
          <div className="pillar-card">
            <div className="pillar-icon-box purple">
              <Lock size={22} />
            </div>
            <h3>Privacy First</h3>
            <p>
              Child data is encrypted with AES-256, never sold to third parties, and stays 100% under parental control at all times.
            </p>
          </div>

          <div className="pillar-card">
            <div className="pillar-icon-box green">
              <Zap size={22} />
            </div>
            <h3>Speed Saves Lives</h3>
            <p>
              Our emergency scan portal loads in under 1 second with no app download required — because every second matters in an emergency.
            </p>
          </div>

          <div className="pillar-card">
            <div className="pillar-icon-box violet">
              <Globe size={22} />
            </div>
            <h3>Built for Everyone</h3>
            <p>
              Designed to work on any smartphone browser worldwide — simple enough for any good samaritan to use without instructions.
            </p>
          </div>

          <div className="pillar-card">
            <div className="pillar-icon-box blue">
              <ShieldCheck size={22} />
            </div>
            <h3>Verified Safety</h3>
            <p>
              Built with pediatricians, educators, and parents to ensure critical allergies and medical notes are surfaced clearly.
            </p>
          </div>
        </div>

        {/* Detailed Story Sections */}
        <div className="legal-article-card">
          <section className="legal-section">
            <h2>1. Why We Built KiddieTag</h2>
            <p>
              Whether at a crowded theme park, a busy airport, or on a school field trip, a few seconds of separation can feel like a lifetime. Traditional ID bracelets expose private home addresses or rely on someone knowing who to call.
            </p>
            <p>
              KiddiTag bridges that gap with durable wearable QR tags that connect any finder directly to a child's verified emergency contacts and critical medical alerts in a single tap.
            </p>
          </section>

          <section className="legal-section">
            <h2>2. Technology That Protects</h2>
            <p>
              From real-time GPS location alerts sent straight to the parent's dashboard to printable emergency ID cards and two-factor account security, every piece of KiddieTag is engineered for reliability when families need it most.
            </p>
          </section>

          <section className="legal-section" style={{ borderBottom: 'none', paddingBottom: 0 }}>
            <h2>3. Get in Touch</h2>
            <p>
              Have questions about partnering with KiddieTag for your school, camp, or family? We would love to hear from you.
            </p>
            <div style={{ marginTop: 18 }}>
              <Link to="/contact" className="btn btn-primary" style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
                <span>Contact Our Team</span>
                <ArrowRight size={16} />
              </Link>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
