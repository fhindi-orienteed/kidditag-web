import { Star, CheckCircle, Sparkles } from 'lucide-react';
import { useTranslation } from 'react-i18next';

interface ReviewItem {
  quote: string;
  author: string;
  location: string;
  tag: string;
  initials: string;
}

export default function Testimonials() {
  const { t } = useTranslation();

  const reviews: ReviewItem[] = [
    {
      quote: t('testimonials.rev1Quote'),
      author: t('testimonials.rev1Author'),
      location: t('testimonials.rev1Loc'),
      tag: t('testimonials.rev1Tag'),
      initials: 'LM',
    },
    {
      quote: t('testimonials.rev2Quote'),
      author: t('testimonials.rev2Author'),
      location: t('testimonials.rev2Loc'),
      tag: t('testimonials.rev2Tag'),
      initials: 'DR',
    },
    {
      quote: t('testimonials.rev3Quote'),
      author: t('testimonials.rev3Author'),
      location: t('testimonials.rev3Loc'),
      tag: t('testimonials.rev3Tag'),
      initials: 'PS',
    },
  ];

  return (
    <section className="testimonials-section" id="reviews">
      <div className="container">
        <div className="testimonials-header-row">
          <div>
            <div className="section-pill purple">
              <Sparkles size={13} />
              <span>{t('testimonials.pill')}</span>
            </div>
            <h2 className="section-title" style={{ marginBottom: 0 }}>
              {t('testimonials.title')}
            </h2>
          </div>

          <div className="testimonials-rating-badge">
            <div className="stars-row">
              {[...Array(5)].map((_, i) => (
                <Star key={i} size={18} fill="currentColor" stroke="none" />
              ))}
            </div>
            <span dangerouslySetInnerHTML={{ __html: t('testimonials.ratingText') }} />
          </div>
        </div>

        <div className="testimonials-grid">
          {reviews.map((rev, idx) => (
            <div key={idx} className="testimonial-card">
              <div className="card-stars">
                {[...Array(5)].map((_, i) => (
                  <Star key={i} size={16} fill="currentColor" stroke="none" />
                ))}
              </div>

              <p className="testimonial-quote">{rev.quote}</p>

              <div className="testimonial-author-row">
                <div className="author-avatar">{rev.initials}</div>
                <div className="author-info">
                  <h5>{rev.author} ({rev.location})</h5>
                  <p>
                    <CheckCircle size={13} />
                    <span>{rev.tag}</span>
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
