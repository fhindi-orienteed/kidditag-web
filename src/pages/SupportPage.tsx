import { useState } from 'react';
import { Link } from 'react-router-dom';

const faqs = [
  {
    q: "How do I activate my KiddiTag?",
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
  const [openIndex, setOpenIndex] = useState<number | null>(null);

  return (
    <div className="min-h-screen bg-white">
      {/* Hero */}
      <section className="bg-gradient-to-br from-green-600 to-green-800 text-white py-20 px-6 text-center">
        <div className="max-w-3xl mx-auto">
          <h1 className="text-4xl md:text-5xl font-bold mb-4">Support Center</h1>
          <p className="text-xl text-green-100">
            We're here to help. Find answers, guides, and contact our team.
          </p>
        </div>
      </section>

      {/* Quick Links */}
      <section className="py-12 px-6 max-w-4xl mx-auto">
        <div className="grid md:grid-cols-3 gap-6">
          {[
            { icon: '🚀', title: 'Getting Started', desc: 'Set up your account, add your child, and activate your first tag.' },
            { icon: '🔧', title: 'Managing Tags', desc: 'Link, unlink, replace, or deactivate your KiddiTags at any time.' },
            { icon: '👨‍👩‍👧', title: 'Emergency Profiles', desc: 'Update medical info, contacts, and photos quickly and easily.' },
          ].map((item) => (
            <div key={item.title} className="border border-gray-200 rounded-xl p-6 hover:shadow-md transition-shadow">
              <div className="text-3xl mb-3">{item.icon}</div>
              <h3 className="font-bold text-gray-900 mb-2">{item.title}</h3>
              <p className="text-sm text-gray-500 leading-relaxed">{item.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* FAQ */}
      <section className="bg-gray-50 py-16 px-6">
        <div className="max-w-3xl mx-auto">
          <h2 className="text-3xl font-bold text-gray-900 text-center mb-10">Frequently Asked Questions</h2>
          <div className="space-y-3">
            {faqs.map((faq, i) => (
              <div key={i} className="bg-white rounded-xl border border-gray-200 overflow-hidden">
                <button
                  onClick={() => setOpenIndex(openIndex === i ? null : i)}
                  className="w-full text-left px-6 py-4 font-semibold text-gray-900 flex justify-between items-center hover:bg-gray-50 transition-colors"
                >
                  <span>{faq.q}</span>
                  <span className="text-blue-600 text-xl">{openIndex === i ? '−' : '+'}</span>
                </button>
                {openIndex === i && (
                  <div className="px-6 pb-4 text-gray-600 leading-relaxed text-sm">
                    {faq.a}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Contact CTA */}
      <section className="py-16 px-6 max-w-3xl mx-auto text-center">
        <h2 className="text-2xl font-bold text-gray-900 mb-4">Still need help?</h2>
        <p className="text-gray-500 mb-6">
          Our support team is available and happy to assist you with any question.
        </p>
        <Link
          to="/contact"
          className="inline-block bg-green-600 text-white px-8 py-3 rounded-xl font-semibold hover:bg-green-700 transition-colors"
        >
          Contact Support
        </Link>
      </section>
    </div>
  );
}
