export default function SafeguardPage() {
  return (
    <div className="min-h-screen bg-white">
      {/* Hero */}
      <section className="bg-gradient-to-br from-purple-700 to-purple-900 text-white py-20 px-6 text-center">
        <div className="max-w-3xl mx-auto">
          <h1 className="text-4xl md:text-5xl font-bold mb-4">Child Safeguard Protocol</h1>
          <p className="text-xl text-purple-100 leading-relaxed">
            Our commitment to protecting every child who uses KiddiTag — in platform, in data, and in practice.
          </p>
        </div>
      </section>

      {/* Intro */}
      <section className="py-14 px-6 max-w-3xl mx-auto">
        <p className="text-gray-600 leading-relaxed text-lg mb-6">
          At KiddiTag, child safety is not a feature — it is our foundation. This protocol outlines the 
          concrete measures we take to protect children's data, identity, and wellbeing at every level 
          of our platform.
        </p>
        <p className="text-gray-500 text-sm">Last updated: November 2026</p>
      </section>

      {/* Sections */}
      <section className="bg-gray-50 py-14 px-6">
        <div className="max-w-3xl mx-auto space-y-10">

          {/* 1 */}
          <div>
            <div className="flex items-center gap-3 mb-4">
              <div className="w-9 h-9 bg-purple-100 text-purple-700 rounded-full flex items-center justify-center font-bold">1</div>
              <h2 className="text-xl font-bold text-gray-900">Data Minimisation</h2>
            </div>
            <p className="text-gray-600 leading-relaxed">
              We collect only the information strictly necessary to provide the emergency identification service. 
              No tracking, no behavioral profiling, and no data monetisation — ever. 
              Parents choose exactly what is visible on the public scan profile.
            </p>
          </div>

          {/* 2 */}
          <div>
            <div className="flex items-center gap-3 mb-4">
              <div className="w-9 h-9 bg-purple-100 text-purple-700 rounded-full flex items-center justify-center font-bold">2</div>
              <h2 className="text-xl font-bold text-gray-900">Encrypted Storage & Transmission</h2>
            </div>
            <p className="text-gray-600 leading-relaxed">
              All child profile data, emergency contacts, and medical information is encrypted at rest 
              using AES-256 and in transit via TLS 1.3 / HTTPS. 
              Passwords are hashed with bcrypt and never stored in plain text.
            </p>
          </div>

          {/* 3 */}
          <div>
            <div className="flex items-center gap-3 mb-4">
              <div className="w-9 h-9 bg-purple-100 text-purple-700 rounded-full flex items-center justify-center font-bold">3</div>
              <h2 className="text-xl font-bold text-gray-900">Parental Consent & Control</h2>
            </div>
            <p className="text-gray-600 leading-relaxed">
              Only verified parents and guardians with an active account can create, edit, or delete a child profile. 
              The share-code system ensures that only trusted individuals with the unique code 
              can be linked as a secondary guardian.
            </p>
          </div>

          {/* 4 */}
          <div>
            <div className="flex items-center gap-3 mb-4">
              <div className="w-9 h-9 bg-purple-100 text-purple-700 rounded-full flex items-center justify-center font-bold">4</div>
              <h2 className="text-xl font-bold text-gray-900">Emergency Access — No Account Required</h2>
            </div>
            <p className="text-gray-600 leading-relaxed">
              The public scan page is intentionally minimal. It shows only what is needed in an emergency: 
              the child's first name, photo, and parent contact numbers. 
              Sensitive details such as home address, school, and full medical history are never displayed publicly.
            </p>
          </div>

          {/* 5 */}
          <div>
            <div className="flex items-center gap-3 mb-4">
              <div className="w-9 h-9 bg-purple-100 text-purple-700 rounded-full flex items-center justify-center font-bold">5</div>
              <h2 className="text-xl font-bold text-gray-900">Rate Limiting & Anti-Abuse</h2>
            </div>
            <p className="text-gray-600 leading-relaxed">
              All scan endpoints are protected by IP-based rate limiting to prevent automated scraping 
              or enumeration attacks. Suspicious activity is logged and flagged for review.
            </p>
          </div>

          {/* 6 */}
          <div>
            <div className="flex items-center gap-3 mb-4">
              <div className="w-9 h-9 bg-purple-100 text-purple-700 rounded-full flex items-center justify-center font-bold">6</div>
              <h2 className="text-xl font-bold text-gray-900">Right to Deletion</h2>
            </div>
            <p className="text-gray-600 leading-relaxed">
              Parents can permanently delete their child's profile and all associated data at any time 
              from within the Parent Dashboard. All data is purged from our systems within 30 days of deletion.
            </p>
          </div>

          {/* 7 */}
          <div>
            <div className="flex items-center gap-3 mb-4">
              <div className="w-9 h-9 bg-purple-100 text-purple-700 rounded-full flex items-center justify-center font-bold">7</div>
              <h2 className="text-xl font-bold text-gray-900">Reporting a Concern</h2>
            </div>
            <p className="text-gray-600 leading-relaxed">
              If you observe a misuse of a KiddiTag profile, a data concern, or any child safety issue 
              related to our platform, please contact us immediately at{' '}
              <a href="mailto:safety@kidditag.com" className="text-purple-600 underline font-medium">
                safety@kidditag.com
              </a>
              . We treat all reports with the highest urgency.
            </p>
          </div>

        </div>
      </section>

      {/* Footer note */}
      <section className="py-10 px-6 max-w-3xl mx-auto text-center">
        <p className="text-sm text-gray-400">
          This protocol is reviewed and updated regularly. For questions, contact us at{' '}
          <a href="mailto:safety@kidditag.com" className="text-purple-600">safety@kidditag.com</a>.
        </p>
      </section>
    </div>
  );
}
