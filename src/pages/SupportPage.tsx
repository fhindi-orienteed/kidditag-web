import { useState } from 'react';
import { LifeBuoy, Rocket, Tag, Users, ArrowLeft, Plus, Minus, ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';

const faqs = [
  {
    q: "How do I activate my KiddieTag?",
    a: "Log in to your Parent Dashboard, go to Smart Tags, and enter the unique code printed on your tag. The tag will be linked to your child profile instantly.",
  },
  {
    q: "What happens when someone scans my child tag?",
    a: "The scanner sees a simple, clean emergency profile with the child name, photo, medical notes, and your contact numbers — no app download needed.",
  },
  {
    q: "Is my child data safe?",
    a: "Yes. All data is encrypted in transit and at rest. We never sell or share personal data with third parties. You are always in full control of what is visible on the scan page.",
  },
  {
    q: "Can I update the emergency information at any time?",
    a: "Absolutely. Log in to the Parent Dashboard and update any detail — contacts, medical info, or photo — instantly. Changes reflect on the scan page immediately.",
  },
  {
    q: "What if the tag is lost or damaged?",
    a: "Contact our support team and we will help you deactivate the old tag and issue a replacement. Your child profile data is always safely stored in your account.",
  },
  {
    q: "Does KiddiTag work without internet?",
    a: "The QR scan requires an internet connection on the scanner device to display the emergency profile. The tag itself is a physical label and needs no battery.",
  },
];

export default function SupportPage() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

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

          <div className="section-pill green" style={{ marginTop: 14, marginBottom: 12 }}>
            <LifeBuoy size={14} />
            <span>24/7 PARENT HELP DESK</span>
          </div>

          <h1 className="content-page-title">Support Center</h1>
          <p className="content-page-subtitle">
            We are here to help. Find quick guides, answers to common questions, and direct support for your family.
          </p>
        </div>

        {/* 3 Support Categories */}
        <div className="privacy-pillars-grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))' }}>
          <div className="pillar-card">
            <div className="pillar-icon-box purple">
              <Rocket size={22} />
            </div>
            <h3>Getting Started</h3>
            <p>
              Create your parent account, add your child's profile, and activate your first wearable QR tag in under 2 minutes.
            </p>
          </div>

          <div className="pillar-card">
            <div className="pillar-icon-box green">
              <Tag size={22} />
            </div>
            <h3>Managing Smart Tags</h3>
            <p>
              Link, unlink, print backup emergency badges, or deactivate lost tags instantly from your dashboard.
            </p>
          </div>

          <div className="pillar-card">
            <div className="pillar-icon-box blue">
              <Users size={22} />
            </div>
            <h3>Emergency Profiles</h3>
            <p>
              Keep allergies, blood type, medical instructions, and emergency contact phone numbers up to date anytime.
            </p>
          </div>
        </div>

        {/* FAQ Accordion Card */}
        <div className="legal-article-card">
          <section className="legal-section">
            <h2>Frequently Asked Questions</h2>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12, marginTop: 18 }}>
              {faqs.map((faq, i) => {
                const isOpen = openIndex === i;
                return (
                  <div
                    key={i}
                    style={{
                      border: '1px solid #E5E7EB',
                      borderRadius: 14,
                      overflow: 'hidden',
                      background: isOpen ? '#F9FAFB' : '#FFFFFF',
                    }}
                  >
                    <button
                      onClick={() => setOpenIndex(isOpen ? null : i)}
                      style={{
                        width: '100%',
                        textAlign: 'left',
                        padding: '16px 20px',
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        background: 'transparent',
                        border: 'none',
                        cursor: 'pointer',
                        fontWeight: 600,
                        fontSize: '0.98rem',
                        color: '#111827',
                      }}
                    >
                      <span>{faq.q}</span>
                      {isOpen ? <Minus size={18} color="#7C3AED" /> : <Plus size={18} color="#7C3AED" />}
                    </button>
                    {isOpen && (
                      <div style={{ padding: '0 20px 16px 20px', color: '#4B5563', fontSize: '0.92rem', lineHeight: 1.6 }}>
                        {faq.a}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </section>

          <section className="legal-section" style={{ borderBottom: 'none', paddingBottom: 0 }}>
            <h2>Still Need Help?</h2>
            <p>
              Our support team is available around the clock to assist you with tag replacements, account recovery, or urgent requests.
            </p>
            <div style={{ marginTop: 18 }}>
              <Link to="/contact" className="btn btn-primary" style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
                <span>Contact Support Team</span>
                <ArrowRight size={16} />
              </Link>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
