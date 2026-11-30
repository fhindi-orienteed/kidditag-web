import { Link } from 'react-router-dom';

export default function AboutPage() {
  return (
    <div className="min-h-screen bg-white">
      {/* Hero */}
      <section className="bg-gradient-to-br from-blue-600 to-blue-800 text-white py-20 px-6 text-center">
        <div className="max-w-3xl mx-auto">
          <h1 className="text-4xl md:text-5xl font-bold mb-4">About KiddiTag</h1>
          <p className="text-xl text-blue-100 leading-relaxed">
            We started with one mission: make sure no child is ever lost without a way home.
          </p>
        </div>
      </section>

      {/* Mission */}
      <section className="py-16 px-6 max-w-4xl mx-auto">
        <div className="grid md:grid-cols-2 gap-12 items-center">
          <div>
            <h2 className="text-3xl font-bold text-gray-900 mb-4">Our Mission</h2>
            <p className="text-gray-600 leading-relaxed mb-4">
              KiddiTag is a smart child safety platform designed for the real world — 
              crowded markets, busy parks, school trips, and everywhere in between. 
              With a single scan of a wearable QR tag, any good samaritan can immediately 
              reach a child's emergency contacts without an app, login, or delay.
            </p>
            <p className="text-gray-600 leading-relaxed">
              We believe every child deserves to be safe, and every parent deserves peace of mind.
            </p>
          </div>
          <div className="bg-blue-50 rounded-2xl p-8 text-center">
            <div className="text-5xl mb-4">🏷️</div>
            <div className="text-4xl font-bold text-blue-600 mb-2">1 Scan</div>
            <div className="text-gray-600">connects a lost child to their family instantly</div>
          </div>
        </div>
      </section>

      {/* Values */}
      <section className="bg-gray-50 py-16 px-6">
        <div className="max-w-4xl mx-auto">
          <h2 className="text-3xl font-bold text-gray-900 text-center mb-12">Our Core Values</h2>
          <div className="grid md:grid-cols-3 gap-8">
            {[
              { icon: '🔒', title: 'Privacy First', desc: 'Child data is encrypted, never sold, and always under parental control.' },
              { icon: '⚡', title: 'Speed Saves Lives', desc: 'Our scan page loads in under 1 second — because every second matters in an emergency.' },
              { icon: '🌍', title: 'Built for Everyone', desc: 'Simple enough for any adult to use, powerful enough for any emergency.' },
            ].map((v) => (
              <div key={v.title} className="bg-white rounded-xl p-6 shadow-sm text-center">
                <div className="text-4xl mb-3">{v.icon}</div>
                <h3 className="text-lg font-bold text-gray-900 mb-2">{v.title}</h3>
                <p className="text-gray-500 text-sm leading-relaxed">{v.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Team */}
      <section className="py-16 px-6 max-w-4xl mx-auto text-center">
        <h2 className="text-3xl font-bold text-gray-900 mb-4">Built with Heart</h2>
        <p className="text-gray-600 leading-relaxed max-w-2xl mx-auto mb-8">
          KiddiTag was built by a passionate team of engineers and parents who believe technology 
          should protect what matters most. We are committed to continuous improvement, 
          transparent practices, and child-first design in every decision we make.
        </p>
        <Link
          to="/contact"
          className="inline-block bg-blue-600 text-white px-8 py-3 rounded-xl font-semibold hover:bg-blue-700 transition-colors"
        >
          Get in Touch
        </Link>
      </section>
    </div>
  );
}
