import { RotateCcw, ArrowLeft, ArrowRight, ShieldCheck, Mail } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { getLanguageOption } from '../utils/i18nRouting';

export default function RefundPolicyPage() {
  const { i18n } = useTranslation();
  const activeLang = getLanguageOption(i18n.resolvedLanguage || i18n.language).code;
  const isArabic = activeLang === 'ar';

  return (
    <div className="content-page-wrapper">
      <div className="container">
        <div className="content-page-header">
          <div>
            <Link to={`/${activeLang}`} className="back-link">
              {isArabic ? <ArrowRight size={16} /> : <ArrowLeft size={16} />}
              <span>{isArabic ? 'العودة إلى الرئيسية' : 'Back to Home'}</span>
            </Link>
          </div>

          <div className="section-pill purple" style={{ marginTop: 12, marginBottom: 12 }}>
            <RotateCcw size={14} />
            <span>{isArabic ? 'سياسة الاسترداد والإلغاء' : 'REFUND & CANCELLATION POLICY'}</span>
          </div>

          <h1 className="content-page-title">
            {isArabic ? 'سياسة الاسترداد' : 'Refund Policy'}
          </h1>
          <p className="content-page-subtitle">
            {isArabic
              ? 'نلتزم برضا عائلتك الكامل. توضح هذه السياسة كيفية طلب استرداد الأموال أو إلغاء اشتراكك في KiddieTag بشفافية ووضوح.'
              : 'Your family’s satisfaction matters to us. This policy explains our 14-day refund guarantee, subscription cancellations, and how refunds are processed.'}
          </p>
          <div className="content-page-meta">
            <span>{isArabic ? 'آخر تحديث: ديسمبر 2026' : 'Last updated: December 2026'}</span>
            <span>•</span>
            <span>{isArabic ? 'ينطبق على جميع اشتراكات KiddieTag' : 'Applies to all KiddieTag subscriptions & plans'}</span>
          </div>
        </div>

        <div className="terms-notice-card">
          <div className="terms-notice-icon">
            <ShieldCheck size={24} />
          </div>
          <div>
            <h4>{isArabic ? 'ضمان استرداد الأموال خلال 14 يوماً' : '14-Day Money-Back Guarantee'}</h4>
            <p>
              {isArabic
                ? 'يمكنك طلب استرداد كامل المبلغ خلال 14 يوماً من تاريخ الشراء الأول لأي باقة مدفوعة دون أي تعقيدات.'
                : 'All new paid KiddieTag subscriptions (Monthly and Yearly) are eligible for a full refund within 14 days of the initial purchase date.'}
            </p>
          </div>
        </div>

        <div className="legal-article-card">
          <section className="legal-section">
            <h2>{isArabic ? '1. أهلية استرداد الأموال' : '1. Refund Eligibility'}</h2>
            <p>
              {isArabic
                ? 'إذا لم تكن راضياً تماماً عن باقة KiddieTag المدفوعة، يحق لك طلب استرداد كامل خلال 14 يوماً تقويمياً من تاريخ عملية الشراء. تنطبق هذه السياسة على خطط Family و Advance الشهرية والسنوية.'
                : 'If you are not completely satisfied with your paid KiddieTag subscription (Family or Advance, Monthly or Yearly), you may request a full refund within 14 calendar days of your transaction date.'}
            </p>
          </section>

          <section className="legal-section">
            <h2>{isArabic ? '2. معالجة المدفوعات والاسترداد عبر Paddle' : '2. Payment Processing & Merchant of Record'}</h2>
            <p>
              {isArabic
                ? 'تتم معالجة جميع المدفوعات عبر الإنترنت والضرائب وطلبات الاسترداد بأمان من خلال شريكنا Paddle.com باعتباره التاجر المسجل (Merchant of Record). عند الموافقة على الاسترداد، يُعاد المبلغ إلى وسيلة الدفع الأصلية خلال 5 إلى 10 أيام عمل حسب البنك أو مزود البطاقة.'
                : 'Our online order process is conducted by our online reseller Paddle.com. Paddle.com is the Merchant of Record for all our orders, handling payment processing, invoicing, taxes, and refunds. Approved refunds are returned to your original payment method within 5–10 business days depending on your bank or card issuer.'}
            </p>
          </section>

          <section className="legal-section">
            <h2>{isArabic ? '3. إلغاء الاشتراك والتجديد التلقائي' : '3. Subscription Cancellation & Renewals'}</h2>
            <ul>
              <li>
                {isArabic
                  ? 'يمكنك إلغاء اشتراكك في أي وقت من خلال صفحة الإعدادات ← الاشتراك في لوحة التحكم أو عبر رابط إدارة الاشتراك في فاتورتك.'
                  : 'You may cancel your subscription at any time from Settings → Subscription in your dashboard or via the subscription management link in your Paddle receipt.'}
              </li>
              <li>
                {isArabic
                  ? 'عند الإلغاء، يتوقف التجديد التلقائي فوراً وتستمر في الاستفادة من ميزات باقتك حتى نهاية فترة الفوترة المدفوعة الحالية.'
                  : 'Canceling stops future automatic renewals immediately, and your account retains full access to paid features until the end of the current paid billing cycle.'}
              </li>
              <li>
                {isArabic
                  ? 'إذا تم تجديد اشتراكك السنوي بالخطأ، يرجى التواصل معنا خلال 14 يوماً من تاريخ التجديد لمراجعة طلب الاسترداد.'
                  : 'If an annual subscription renews unintentionally, contact us within 14 days of the renewal charge and we will gladly assist with a refund.'}
              </li>
            </ul>
          </section>

          <section className="legal-section">
            <h2>{isArabic ? '4. كيفية طلب استرداد الأموال' : '4. How to Request a Refund'}</h2>
            <p>
              {isArabic
                ? 'لطلب استرداد الأموال، يرجى إرسال بريد إلكتروني إلى فريق الدعم يتضمن البريد الإلكتروني المسجل في حسابك ورقم الفاتورة أو الطلب (من إيصال Paddle). نرد على جميع الطلبات خلال يوم عمل واحد.'
                : 'To request a refund, please email our support team with your account email address and your order/invoice number from your Paddle receipt. We review and respond to all refund requests within 1 business day.'}
            </p>
            <div className="contact-callout-box">
              <Mail size={18} />
              <span>
                {isArabic ? 'البريد الإلكتروني للدعم والاسترداد: ' : 'Support & Refunds Email: '}
                <strong>support@kidditag.app</strong>
              </span>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
