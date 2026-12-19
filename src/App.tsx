import { useState, useEffect, Fragment } from "react";
import { Routes, Route, useNavigate, useLocation, Navigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import WebsiteLayout from "./layout/WebsiteLayout";
import LandingPage from "./pages/LandingPage";
import PrivacyPage from "./pages/PrivacyPage";
import TermsPage from "./pages/TermsPage";
import RefundPolicyPage from "./pages/RefundPolicyPage";
import ContactPage from "./pages/ContactPage";
import AboutPage from "./pages/AboutPage";
import SupportPage from "./pages/SupportPage";
import SafeguardPage from "./pages/SafeguardPage";
import AuthLayout from "./layout/AuthLayout";
import LoginPage from "./pages/auth/login";
import RegisterPage from "./pages/auth/register";
import VerifyEmailPage from "./pages/auth/verify-email";
import ActivateAccountPage from "./pages/auth/activate-account";
import ForgotPasswordPage from "./pages/auth/forgot-password";
import ResetPasswordPage from "./pages/auth/reset-password";
import DashboardLayout from "./layout/DashboardLayout";
import DashboardPage from "./pages/DashboardPage";
import TagsPage from "./pages/dashboard/tags";
import ChildrenPage from "./pages/dashboard/children";
import ChildDetailsPage from "./pages/dashboard/children/details";
import MapPage from "./pages/dashboard/map";
import ContactsPage from "./pages/dashboard/contacts";
import SettingsPage from "./pages/dashboard/settings";
import DashboardSupportPage from "./pages/dashboard/support";
import ActivationModal from "./components/ActivationModal";
import AdminAccountsPage from "./pages/dashboard/admin/accounts";
import AdminAccountDetailsPage from "./pages/dashboard/admin/accounts/details";
import AdminSubscriptionsPage from "./pages/dashboard/admin/subscriptions";
import AdminRoute from "./components/AdminRoute";
import PublicTagProfilePage from "./pages/PublicTagProfilePage";
import {
  DEFAULT_LANGUAGE,
  SUPPORTED_LANG_CODES,
  extractLangFromPathname,
  getLanguageOption,
} from "./utils/i18nRouting";
import "@styles/pages/landing.scss";

export default function App() {
  const [isActivationOpen, setIsActivationOpen] = useState(false);
  const [activationCode, setActivationCode] = useState("");
  const navigate = useNavigate();
  const location = useLocation();
  const { i18n } = useTranslation();

  // Sync active i18n language whenever URL contains a language prefix (/en, /ar, ...)
  useEffect(() => {
    const urlLang = extractLangFromPathname(location.pathname);
    if (urlLang && i18n.language !== urlLang) {
      i18n.changeLanguage(urlLang);
    }
  }, [location.pathname, i18n]);

  // Keep <html dir="..." lang="..."> in sync with active language
  useEffect(() => {
    const langOpt = getLanguageOption(i18n.resolvedLanguage || i18n.language);
    document.documentElement.dir = langOpt.dir;
    document.documentElement.lang = langOpt.code;
  }, [i18n.language, i18n.resolvedLanguage]);

  const handleOpenActivation = (code: string = "") => {
    setActivationCode(code);
    setIsActivationOpen(true);
  };

  const handleCompleteActivation = (_data?: unknown) => {
    setIsActivationOpen(false);
    const activeLang = extractLangFromPathname(location.pathname) || getLanguageOption(i18n.language).code;
    navigate(`/${activeLang}/dashboard`);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const renderAppRoutes = (prefix = "") => (
    <Fragment key={prefix || "root"}>
      {/* Public Child Tag Emergency Profile (NFC / QR Scan) */}
      <Route path={`${prefix}/scan/:tagCode`} element={<PublicTagProfilePage />} />
      <Route path={`${prefix}/tag/:tagCode`} element={<PublicTagProfilePage />} />
      <Route path={`${prefix}/t/:tagCode`} element={<PublicTagProfilePage />} />

      {/* Public Website Pages with Common WebsiteLayout */}
      <Route element={<WebsiteLayout onOpenActivation={handleOpenActivation} />}>
        {prefix && <Route path={prefix} element={<LandingPage />} />}
        <Route path={`${prefix}/privacy`} element={<PrivacyPage />} />
        <Route path={`${prefix}/terms`} element={<TermsPage />} />
        <Route path={`${prefix}/refund`} element={<RefundPolicyPage />} />
        <Route path={`${prefix}/refund-policy`} element={<RefundPolicyPage />} />
        <Route path={`${prefix}/contact`} element={<ContactPage />} />
        <Route path={`${prefix}/about`} element={<AboutPage />} />
        <Route path={`${prefix}/support`} element={<SupportPage />} />
        <Route path={`${prefix}/safeguard`} element={<SafeguardPage />} />
      </Route>

      {/* Auth Pages with Common AuthLayout */}
      <Route
        path={`${prefix}/auth`}
        element={<AuthLayout onOpenActivation={handleOpenActivation} />}
      >
        <Route index element={<Navigate to={`${prefix}/auth/login`} replace />} />
        <Route path="login" element={<LoginPage />} />
        <Route path="register" element={<RegisterPage />} />
        <Route path="verify-email" element={<VerifyEmailPage />} />
        <Route path="activate-account" element={<ActivateAccountPage />} />
        <Route path="forgot-password" element={<ForgotPasswordPage />} />
        <Route path="reset-password" element={<ResetPasswordPage />} />
      </Route>

      {/* Direct URL shortcuts */}
      <Route path={`${prefix}/login`} element={<Navigate to={`${prefix}/auth/login`} replace />} />
      <Route path={`${prefix}/register`} element={<Navigate to={`${prefix}/auth/register`} replace />} />
      <Route element={<AuthLayout onOpenActivation={handleOpenActivation} />}>
        <Route path={`${prefix}/verify-email`} element={<VerifyEmailPage />} />
        <Route path={`${prefix}/activate-account`} element={<ActivateAccountPage />} />
      </Route>

      {/* Parent Dashboard with Common DashboardLayout */}
      <Route
        path={`${prefix}/dashboard`}
        element={<DashboardLayout onOpenActivation={handleOpenActivation} />}
      >
        <Route
          index
          element={<DashboardPage onOpenActivation={handleOpenActivation} />}
        />
        <Route path="tags" element={<TagsPage />} />
        <Route
          path="children"
          element={<ChildrenPage onOpenActivation={handleOpenActivation} />}
        />
        <Route path="children/:id" element={<ChildDetailsPage />} />
        <Route path="map" element={<MapPage />} />
        <Route path="contacts" element={<ContactsPage />} />
        <Route path="settings" element={<SettingsPage />} />
        <Route path="support" element={<DashboardSupportPage />} />
        {/* Admin Guarded Section */}
        <Route element={<AdminRoute />}>
          <Route path="admin/accounts" element={<AdminAccountsPage />} />
          <Route path="admin/accounts/:id" element={<AdminAccountDetailsPage />} />
          <Route path="admin/subscriptions" element={<AdminSubscriptionsPage />} />
        </Route>
      </Route>
    </Fragment>
  );

  return (
    <div className="app-root">
      <Routes>
        {/* Root redirects to default language (/en) */}
        <Route path="/" element={<Navigate to={`/${DEFAULT_LANGUAGE}`} replace />} />

        {/* Language-prefixed routes: /en, /ar, /en/about, /ar/dashboard, etc. */}
        {SUPPORTED_LANG_CODES.map((lang) => renderAppRoutes(`/${lang}`))}

        {/* Unprefixed routes kept for backward compatibility (e.g. printed QR /tag/:tagCode, /dashboard, /auth/login) */}
        {renderAppRoutes("")}

        {/* Fallback to default language landing page */}
        <Route path="*" element={<Navigate to={`/${DEFAULT_LANGUAGE}`} replace />} />
      </Routes>

      {/* Global Interactive Activation Modal */}
      <ActivationModal
        isOpen={isActivationOpen}
        onClose={() => setIsActivationOpen(false)}
        initialCode={activationCode}
        onCompleteActivation={handleCompleteActivation}
      />
    </div>
  );
}
