import React, { useEffect, useState } from 'react';
import {
  CheckCircle2,
  Eye,
  EyeOff,
  Lock,
  LogIn,
  LogOut,
  ShieldCheck,
  UserPlus,
  X,
} from 'lucide-react';
import { IMAGE_ASSETS } from '../data/divisions';
import type { DivisionConfig, LanguageCode } from '../types/agency';
import {
  countAccountsForScope,
  getRoleLabel,
  getUserInitials,
  type AccountRole,
  type AccountScope,
  type SafeAccountSummary,
  type SignUpInput,
  type StoredAccount,
} from '../utils/authLogic';
import { getDivisionDisplayName, pickLang } from '../utils/international';

interface AuthModalProps {
  isOpen: boolean;
  initialMode?: 'signin' | 'signup';
  targetScope: AccountScope;
  division: DivisionConfig | null;
  lang: LanguageCode;
  accounts: StoredAccount[];
  activeAccount: SafeAccountSummary | null;
  onSignIn: (
    identifier: string,
    password: string,
    scope: AccountScope
  ) => Promise<{ ok: true } | { ok: false; error: string }>;
  onSignUp: (
    input: SignUpInput
  ) => Promise<{ ok: true } | { ok: false; error: string }>;
  onSignOut: (scope: AccountScope) => void;
  onClose: () => void;
}

export const AuthModal: React.FC<AuthModalProps> = ({
  isOpen,
  initialMode = 'signin',
  targetScope,
  division,
  lang,
  accounts,
  activeAccount,
  onSignIn,
  onSignUp,
  onSignOut,
  onClose,
}) => {
  const [mode, setMode] = useState<'signin' | 'signup' | 'profile'>(
    activeAccount ? 'profile' : initialMode
  );
  const [identifier, setIdentifier] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [role, setRole] = useState<AccountRole>('customer');
  const [signupScope, setSignupScope] = useState<AccountScope>(targetScope);
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    setErrorMsg(null);
    setShowPassword(false);
    setLoginPassword('');
    setPassword('');
    setConfirmPassword('');
    setSignupScope(targetScope);
    setMode(activeAccount ? 'profile' : initialMode);
  }, [isOpen, targetScope, initialMode, activeAccount]);

  if (!isOpen) return null;

  const isGlobal = targetScope === 'global' || !division;
  const accentBg = isGlobal ? 'bg-slate-900' : division.accentBgClass;
  const accentText = isGlobal ? 'text-sky-700' : division.accentTextClass;
  const accentBorder = isGlobal ? 'border-slate-200' : division.accentBorderClass;
  const scopeTitle = isGlobal
    ? pickLang(lang, {
        so: 'Akoonka Guud ee Al Jazeera',
        en: 'Al Jazeera Agency Account',
        ar: 'الحساب العام للوكالة',
        tr: 'Al Jazeera Genel Hesabı',
      })
    : `${division.numberLabel} · ${getDivisionDisplayName(division, lang)}`;
  const scopeCode = isGlobal ? 'GLOBAL · 7 DIVISIONS' : division.accountCode;
  const scopeAccountCount = countAccountsForScope(accounts, targetScope);

  const handleSignInSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSubmitting(true);
    try {
      const res = await onSignIn(identifier, loginPassword, targetScope);
      if (!res.ok) {
        setErrorMsg(res.error);
      } else {
        onClose();
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleSignUpSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSubmitting(true);
    try {
      const res = await onSignUp({
        fullName,
        email,
        phone,
        role,
        scope: signupScope,
        password,
        confirmPassword,
      });
      if (!res.ok) {
        setErrorMsg(res.error);
      } else {
        onClose();
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/65 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label={scopeTitle}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-lg overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl">
        {/* Themed Header */}
        <div
          className={`relative px-5 py-4 text-white ${accentBg}`}
          style={!isGlobal && division ? { backgroundColor: division.accentHex } : undefined}
        >
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <img
                src={IMAGE_ASSETS.brandLogo}
                alt="Al Jazeera Travel Agency"
                referrerPolicy="no-referrer"
                className="h-12 w-[72px] shrink-0 rounded-lg bg-white object-contain p-1 ring-1 ring-amber-300/80 shadow-xs"
              />
              <div className="min-w-0">
                <p className="font-mono text-[10px] font-semibold uppercase tracking-wider text-white/80">
                  {scopeCode}
                </p>
                <h2 className="truncate font-display text-lg font-bold leading-snug text-white">
                  {scopeTitle}
                </h2>
              </div>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close authentication modal"
              className="rounded-lg p-1.5 text-white/80 hover:bg-white/15 hover:text-white"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>

        <div className="p-5 sm:p-6">
          {/* Active Profile Banner + Mode Switcher */}
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-1 rounded-lg bg-slate-100 p-1">
              {activeAccount && (
                <button
                  type="button"
                  onClick={() => {
                    setMode('profile');
                    setErrorMsg(null);
                  }}
                  className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-semibold transition-colors ${
                    mode === 'profile'
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <ShieldCheck className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
                  <span>{pickLang(lang, { so: 'Akoonkayga', en: 'Account', ar: 'حسابي', tr: 'Hesabım' })}</span>
                </button>
              )}
              <button
                type="button"
                onClick={() => {
                  setMode('signin');
                  setErrorMsg(null);
                }}
                className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-semibold transition-colors ${
                  mode === 'signin'
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <LogIn className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Sign In</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setMode('signup');
                  setErrorMsg(null);
                }}
                className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-semibold transition-colors ${
                  mode === 'signup'
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <UserPlus className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Sign Up</span>
              </button>
            </div>

            <span className="font-mono text-[11px] font-medium text-slate-500">
              {scopeAccountCount}{' '}
              {pickLang(lang, {
                so: scopeAccountCount === 1 ? 'akoon' : 'akoonno',
                en: scopeAccountCount === 1 ? 'account' : 'accounts',
                ar: 'حساب',
                tr: 'hesap',
              })}
            </span>
          </div>

          {errorMsg && (
            <div
              role="alert"
              className="mb-4 rounded-lg border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-800"
            >
              {errorMsg}
            </div>
          )}

          {/* PROFILE VIEW */}
          {mode === 'profile' && activeAccount && (
            <div className="space-y-4">
              <div className={`rounded-xl border p-4 ${accentBorder} bg-slate-50/70`}>
                <div className="flex items-center gap-3.5">
                  <div
                    className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-full font-display text-base font-bold text-white ${accentBg}`}
                  >
                    {getUserInitials(activeAccount.fullName)}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="truncate font-display text-base font-bold text-slate-900">
                        {activeAccount.fullName}
                      </p>
                      <span className="inline-flex items-center gap-1 rounded-md bg-emerald-100 px-2 py-0.5 text-[10px] font-semibold text-emerald-800">
                        <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
                        {getRoleLabel(activeAccount.role, lang)}
                      </span>
                    </div>
                    <p className="mt-0.5 truncate text-xs text-slate-600">
                      {activeAccount.email} · {activeAccount.phone}
                    </p>
                  </div>
                </div>

                <dl className="mt-4 grid grid-cols-2 gap-3 border-t border-slate-200/80 pt-3 text-xs">
                  <div>
                    <dt className="text-[10px] font-medium text-slate-500">
                      {pickLang(lang, { so: 'Aagga Akoonka', en: 'Access Scope', ar: 'نطاق الصلاحية', tr: 'Erişim Kapsamı' })}
                    </dt>
                    <dd className="mt-0.5 font-mono font-semibold text-slate-900">
                      {activeAccount.scope === 'global'
                        ? pickLang(lang, {
                            so: 'Dhammaan 7-da Qaybood',
                            en: 'All 7 Divisions',
                            ar: 'جميع الأقسام (٧)',
                            tr: 'Tüm 7 Bölüm',
                          })
                        : scopeCode}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-[10px] font-medium text-slate-500">
                      {pickLang(lang, { so: 'Galitaankii Ugu Dambeeyay', en: 'Last Sign In', ar: 'آخر دخول', tr: 'Son Giriş' })}
                    </dt>
                    <dd className="mt-0.5 font-mono font-semibold text-slate-900">
                      {activeAccount.lastLoginAt.slice(0, 10)}
                    </dd>
                  </div>
                </dl>
              </div>

              <div className="flex flex-wrap items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => {
                    onSignOut(activeAccount.scope === 'global' ? 'global' : targetScope);
                    setMode('signin');
                  }}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-rose-200 bg-rose-50 px-4 py-2 text-xs font-semibold text-rose-800 hover:bg-rose-100"
                >
                  <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{pickLang(lang, { so: 'Ka Bax (Sign Out)', en: 'Sign Out', ar: 'تسجيل الخروج', tr: 'Çıkış Yap' })}</span>
                </button>
              </div>
            </div>
          )}

          {/* SIGN IN FORM */}
          {mode === 'signin' && (
            <form onSubmit={handleSignInSubmit} className="space-y-3.5">
              <div>
                <label
                  htmlFor="auth-login-identifier"
                  className="mb-1 block text-xs font-semibold text-slate-700"
                >
                  {pickLang(lang, {
                    so: 'Email ama Lambarka Telefoonka',
                    en: 'Email or Phone Number',
                    ar: 'البريد الإلكتروني أو رقم الهاتف',
                    tr: 'E-posta veya Telefon Numarası',
                  })}
                </label>
                <input
                  id="auth-login-identifier"
                  type="text"
                  autoComplete="username"
                  value={identifier}
                  onChange={(e) => setIdentifier(e.target.value)}
                  placeholder="magac@domain.com / 0634474215"
                  required
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-sky-600 focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="auth-login-password"
                  className="mb-1 block text-xs font-semibold text-slate-700"
                >
                  Password
                </label>
                <div className="relative">
                  <input
                    id="auth-login-password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="current-password"
                    value={loginPassword}
                    onChange={(e) => setLoginPassword(e.target.value)}
                    placeholder="••••••••"
                    required
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 pr-10 text-sm text-slate-900 focus:border-sky-600 focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((v) => !v)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    className="absolute right-2.5 top-2.5 text-slate-400 hover:text-slate-700"
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className={`flex w-full items-center justify-center gap-2 rounded-lg px-4 py-2.5 text-sm font-semibold text-white transition-opacity hover:opacity-95 disabled:opacity-60 ${accentBg}`}
              >
                <LogIn className="h-4 w-4" aria-hidden="true" />
                <span>
                  {submitting
                    ? pickLang(lang, { so: 'Waa la hubinayaa...', en: 'Verifying...', ar: 'جارٍ التحقق...', tr: 'Doğrulanıyor...' })
                    : pickLang(lang, { so: 'Gal (Sign In)', en: 'Sign In', ar: 'تسجيل الدخول', tr: 'Giriş Yap' })}
                </span>
              </button>

              <p className="text-center text-xs text-slate-500">
                {pickLang(lang, {
                  so: 'Akoon ma lihid? ',
                  en: "Don't have an account? ",
                  ar: 'ليس لديك حساب؟ ',
                  tr: 'Hesabınız yok mu? ',
                })}
                <button
                  type="button"
                  onClick={() => {
                    setMode('signup');
                    setErrorMsg(null);
                  }}
                  className={`font-semibold underline underline-offset-2 ${accentText}`}
                >
                  Sign Up
                </button>
              </p>
            </form>
          )}

          {/* SIGN UP FORM */}
          {mode === 'signup' && (
            <form onSubmit={handleSignUpSubmit} className="space-y-3">
              <div>
                <label
                  htmlFor="auth-signup-name"
                  className="mb-1 block text-xs font-semibold text-slate-700"
                >
                  {pickLang(lang, { so: 'Magaca oo Buuxa', en: 'Full Name', ar: 'الاسم الكامل', tr: 'Ad Soyad' })}
                </label>
                <input
                  id="auth-signup-name"
                  type="text"
                  autoComplete="name"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="tusaale: Maxamed Cali Yuusuf"
                  required
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-sky-600 focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="auth-signup-email"
                    className="mb-1 block text-xs font-semibold text-slate-700"
                  >
                    Email
                  </label>
                  <input
                    id="auth-signup-email"
                    type="email"
                    autoComplete="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="magac@domain.com"
                    required
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-sky-600 focus:outline-none"
                  />
                </div>
                <div>
                  <label
                    htmlFor="auth-signup-phone"
                    className="mb-1 block text-xs font-semibold text-slate-700"
                  >
                    {pickLang(lang, { so: 'Telefoonka', en: 'Phone', ar: 'الهاتف', tr: 'Telefon' })}
                  </label>
                  <input
                    id="auth-signup-phone"
                    type="tel"
                    autoComplete="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="0634474215"
                    required
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-sky-600 focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="auth-signup-role"
                    className="mb-1 block text-xs font-semibold text-slate-700"
                  >
                    {pickLang(lang, { so: 'Nooca Akoonka', en: 'Account Role', ar: 'نوع الحساب', tr: 'Hesap Rolü' })}
                  </label>
                  <select
                    id="auth-signup-role"
                    value={role}
                    onChange={(e) => setRole(e.target.value as AccountRole)}
                    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-sky-600 focus:outline-none"
                  >
                    <option value="customer">{getRoleLabel('customer', lang)}</option>
                    <option value="staff">{getRoleLabel('staff', lang)}</option>
                    <option value="manager">{getRoleLabel('manager', lang)}</option>
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="auth-signup-scope"
                    className="mb-1 block text-xs font-semibold text-slate-700"
                  >
                    {pickLang(lang, { so: 'Aagga Fasaxa', en: 'Account Scope', ar: 'نطاق الدخول', tr: 'Erişim Alanı' })}
                  </label>
                  <select
                    id="auth-signup-scope"
                    value={signupScope}
                    onChange={(e) => setSignupScope(e.target.value as AccountScope)}
                    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-sky-600 focus:outline-none"
                  >
                    {!isGlobal && division && (
                      <option value={division.id}>
                        {division.numberLabel} · {division.accountCode}
                      </option>
                    )}
                    <option value="global">
                      {pickLang(lang, {
                        so: 'Dhammaan 7-da Qaybood (Global)',
                        en: 'All 7 Divisions (Global)',
                        ar: 'جميع الأقسام (٧)',
                        tr: 'Tüm 7 Bölüm (Genel)',
                      })}
                    </option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="auth-signup-password"
                    className="mb-1 block text-xs font-semibold text-slate-700"
                  >
                    Password (min 8)
                  </label>
                  <input
                    id="auth-signup-password"
                    type="password"
                    autoComplete="new-password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    minLength={8}
                    required
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-sky-600 focus:outline-none"
                  />
                </div>
                <div>
                  <label
                    htmlFor="auth-signup-confirm"
                    className="mb-1 block text-xs font-semibold text-slate-700"
                  >
                    {pickLang(lang, { so: 'Ku celi Password-ka', en: 'Confirm Password', ar: 'تأكيد كلمة المرور', tr: 'Şifreyi Onayla' })}
                  </label>
                  <input
                    id="auth-signup-confirm"
                    type="password"
                    autoComplete="new-password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="••••••••"
                    minLength={8}
                    required
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-sky-600 focus:outline-none"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className={`flex w-full items-center justify-center gap-2 rounded-lg px-4 py-2.5 text-sm font-semibold text-white transition-opacity hover:opacity-95 disabled:opacity-60 ${accentBg}`}
              >
                <UserPlus className="h-4 w-4" aria-hidden="true" />
                <span>
                  {submitting
                    ? pickLang(lang, { so: 'Waa la diiwaangelinayaa...', en: 'Creating account...', ar: 'جارٍ الإنشاء...', tr: 'Oluşturuluyor...' })
                    : pickLang(lang, { so: 'Sameyso Akoon (Sign Up)', en: 'Create Account', ar: 'إنشاء حساب', tr: 'Hesap Oluştur' })}
                </span>
              </button>
            </form>
          )}

          {/* Honest Local Security Footnote */}
          <div className="mt-4 flex items-start gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-[11px] leading-relaxed text-slate-500">
            <Lock className="mt-0.5 h-3.5 w-3.5 shrink-0 text-slate-400" aria-hidden="true" />
            <span>
              {pickLang(lang, {
                so: 'Akoonnadani waxay ku kaydsan yihiin qalabkan (browser) iyadoo password-ka lagu sireeyo PBKDF2-SHA256. Qayb walba waxay leedahay aqoonsi u gaar ah.',
                en: 'Accounts are stored locally in this browser with PBKDF2-SHA256 salted password hashing. Each division supports its own isolated sign-in.',
                ar: 'تُحفظ الحسابات محليًا في هذا المتصفح باستخدام تشفير PBKDF2-SHA256، مع دعم دخول مستقل لكل قسم.',
                tr: 'Hesaplar bu tarayıcıda PBKDF2-SHA256 şifreleme ile yerel olarak saklanır; her bölüm bağımsız giriş destekler.',
              })}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};
