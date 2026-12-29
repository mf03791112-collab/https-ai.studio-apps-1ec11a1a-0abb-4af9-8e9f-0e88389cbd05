import type { DivisionId, LanguageCode } from '../types/agency';
import { pickLang } from './international';

export type AccountScope = 'global' | DivisionId;
export type AccountRole = 'customer' | 'staff' | 'manager';

export interface StoredAccount {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  role: AccountRole;
  scope: AccountScope;
  passwordSaltHex: string;
  passwordHashHex: string;
  createdAt: string;
  lastLoginAt: string;
}

export interface SafeAccountSummary {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  role: AccountRole;
  scope: AccountScope;
  createdAt: string;
  lastLoginAt: string;
}

export type ActiveSessionsMap = Partial<Record<AccountScope, string>>;

export interface SignUpInput {
  fullName: string;
  email: string;
  phone: string;
  password: string;
  confirmPassword: string;
  role: AccountRole;
  scope: AccountScope;
}

export interface ValidationResult {
  valid: boolean;
  error?: string;
}

const PBKDF2_ITERATIONS = 100_000;
const KEY_LENGTH_BITS = 256;

function getSubtleCrypto(): SubtleCrypto {
  const c = globalThis.crypto;
  if (!c || !c.subtle) {
    throw new Error('Web Crypto API is unavailable in this environment.');
  }
  return c.subtle;
}

export function bytesToHex(bytes: Uint8Array): string {
  return Array.from(bytes)
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

export function hexToBytes(hex: string): Uint8Array {
  const clean = hex.trim();
  if (clean.length % 2 !== 0 || !/^[0-9a-fA-F]*$/.test(clean)) {
    throw new Error('Invalid hex string');
  }
  const out = new Uint8Array(clean.length / 2);
  for (let i = 0; i < out.length; i += 1) {
    out[i] = parseInt(clean.slice(i * 2, i * 2 + 2), 16);
  }
  return out;
}

export function generateSaltHex(byteLength = 16): string {
  const buf = new Uint8Array(byteLength);
  globalThis.crypto.getRandomValues(buf);
  return bytesToHex(buf);
}

export async function hashPasswordWithSalt(
  password: string,
  saltHex: string
): Promise<string> {
  const subtle = getSubtleCrypto();
  const enc = new TextEncoder();
  const keyMaterial = await subtle.importKey(
    'raw',
    enc.encode(password),
    'PBKDF2',
    false,
    ['deriveBits']
  );
  const saltBytes = hexToBytes(saltHex);
  const saltBuffer = saltBytes.buffer.slice(
    saltBytes.byteOffset,
    saltBytes.byteOffset + saltBytes.byteLength
  ) as ArrayBuffer;
  const derived = await subtle.deriveBits(
    {
      name: 'PBKDF2',
      salt: saltBuffer,
      iterations: PBKDF2_ITERATIONS,
      hash: 'SHA-256',
    },
    keyMaterial,
    KEY_LENGTH_BITS
  );
  return bytesToHex(new Uint8Array(derived));
}

export function constantTimeEqualHex(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i += 1) {
    diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  return diff === 0;
}

export function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

export function normalizePhone(phone: string): string {
  return phone.replace(/[^\d+]/g, '');
}

export function validateSignUpInput(
  input: SignUpInput,
  lang: LanguageCode = 'so'
): ValidationResult {
  if (input.fullName.trim().length < 2) {
    return {
      valid: false,
      error: pickLang(lang, {
        so: 'Fadlan geli magacaaga oo buuxa (ugu yaraan 2 xaraf).',
        en: 'Please enter your full name (at least 2 characters).',
        ar: 'يرجى إدخال اسمك الكامل (حرفين على الأقل).',
        tr: 'Lütfen adınızı ve soyadınızı girin (en az 2 karakter).',
      }),
    };
  }
  const email = normalizeEmail(input.email);
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return {
      valid: false,
      error: pickLang(lang, {
        so: 'Fadlan geli email sax ah (tusaale: magac@domain.com).',
        en: 'Please enter a valid email address.',
        ar: 'يرجى إدخال بريد إلكتروني صحيح.',
        tr: 'Lütfen geçerli bir e-posta adresi girin.',
      }),
    };
  }
  const phoneDigits = normalizePhone(input.phone).replace(/\D/g, '');
  if (phoneDigits.length < 6) {
    return {
      valid: false,
      error: pickLang(lang, {
        so: 'Fadlan geli lambar telefoon sax ah.',
        en: 'Please enter a valid phone number.',
        ar: 'يرجى إدخال رقم هاتف صحيح.',
        tr: 'Lütfen geçerli bir telefon numarası girin.',
      }),
    };
  }
  if (input.password.length < 8) {
    return {
      valid: false,
      error: pickLang(lang, {
        so: 'Password-ku waa inuu noqdaa ugu yaraan 8 xaraf ama lambar.',
        en: 'Password must be at least 8 characters long.',
        ar: 'يجب أن تتكون كلمة المرور من ٨ أحرف على الأقل.',
        tr: 'Şifre en az 8 karakter olmalıdır.',
      }),
    };
  }
  if (input.password !== input.confirmPassword) {
    return {
      valid: false,
      error: pickLang(lang, {
        so: 'Labada password isma laha. Fadlan dib u hubi.',
        en: 'Passwords do not match. Please check again.',
        ar: 'كلمتا المرور غير متطابقتين.',
        tr: 'Şifreler eşleşmiyor.',
      }),
    };
  }
  return { valid: true };
}

export function validateSignInInput(
  identifier: string,
  password: string,
  lang: LanguageCode = 'so'
): ValidationResult {
  if (!identifier.trim()) {
    return {
      valid: false,
      error: pickLang(lang, {
        so: 'Fadlan geli email-kaaga ama lambarka telefoonka.',
        en: 'Please enter your email or phone number.',
        ar: 'يرجى إدخال البريد الإلكتروني أو رقم الهاتف.',
        tr: 'Lütfen e-posta adresinizi veya telefon numaranızı girin.',
      }),
    };
  }
  if (!password) {
    return {
      valid: false,
      error: pickLang(lang, {
        so: 'Fadlan geli password-kaaga.',
        en: 'Please enter your password.',
        ar: 'يرجى إدخال كلمة المرور.',
        tr: 'Lütfen şifrenizi girin.',
      }),
    };
  }
  return { valid: true };
}

export function canAccountAccessScope(
  account: Pick<StoredAccount, 'scope'>,
  targetScope: AccountScope
): boolean {
  if (account.scope === 'global') return true;
  if (targetScope === 'global') return false;
  return account.scope === targetScope;
}

export function toSafeAccountSummary(account: StoredAccount): SafeAccountSummary {
  return {
    id: account.id,
    fullName: account.fullName,
    email: account.email,
    phone: account.phone,
    role: account.role,
    scope: account.scope,
    createdAt: account.createdAt,
    lastLoginAt: account.lastLoginAt,
  };
}

export function resolveActiveAccount(
  accounts: StoredAccount[],
  sessions: ActiveSessionsMap,
  targetScope: AccountScope
): SafeAccountSummary | null {
  const directId = sessions[targetScope];
  if (directId) {
    const direct = accounts.find(
      (a) => a.id === directId && canAccountAccessScope(a, targetScope)
    );
    if (direct) return toSafeAccountSummary(direct);
  }
  if (targetScope !== 'global') {
    const globalId = sessions.global;
    if (globalId) {
      const globalAcc = accounts.find(
        (a) => a.id === globalId && a.scope === 'global'
      );
      if (globalAcc) return toSafeAccountSummary(globalAcc);
    }
  }
  return null;
}

export function countAccountsForScope(
  accounts: StoredAccount[],
  targetScope: AccountScope
): number {
  if (targetScope === 'global') return accounts.length;
  return accounts.filter((a) => canAccountAccessScope(a, targetScope)).length;
}

export async function registerAccount(
  existingAccounts: StoredAccount[],
  input: SignUpInput,
  lang: LanguageCode = 'so'
): Promise<
  | { ok: true; account: StoredAccount; accounts: StoredAccount[] }
  | { ok: false; error: string }
> {
  const validation = validateSignUpInput(input, lang);
  if (!validation.valid) {
    return { ok: false, error: validation.error || 'Invalid input' };
  }

  const email = normalizeEmail(input.email);
  const phone = normalizePhone(input.phone);

  const duplicate = existingAccounts.find((a) => {
    const sameEmail = a.email === email;
    if (!sameEmail) return false;
    return a.scope === input.scope || a.scope === 'global' || input.scope === 'global';
  });

  if (duplicate) {
    return {
      ok: false,
      error: pickLang(lang, {
        so: 'Email-kan hore ayaa loogu diiwaangeliyay akoon qaybtan ah. Fadlan isticmaal Sign In.',
        en: 'This email is already registered for this scope. Please Sign In instead.',
        ar: 'هذا البريد مسجل بالفعل لهذا القسم. يرجى تسجيل الدخول.',
        tr: 'Bu e-posta zaten kayıtlı. Lütfen giriş yapın.',
      }),
    };
  }

  const saltHex = generateSaltHex();
  const passwordHashHex = await hashPasswordWithSalt(input.password, saltHex);
  const nowIso = new Date().toISOString();

  const account: StoredAccount = {
    id: `acc-${input.scope}-${Date.now()}`,
    fullName: input.fullName.trim(),
    email,
    phone,
    role: input.role,
    scope: input.scope,
    passwordSaltHex: saltHex,
    passwordHashHex,
    createdAt: nowIso,
    lastLoginAt: nowIso,
  };

  return {
    ok: true,
    account,
    accounts: [account, ...existingAccounts],
  };
}

export async function authenticateAccount(
  accounts: StoredAccount[],
  identifier: string,
  password: string,
  targetScope: AccountScope,
  lang: LanguageCode = 'so'
): Promise<
  | { ok: true; account: StoredAccount; updatedAccounts: StoredAccount[] }
  | { ok: false; error: string }
> {
  const validation = validateSignInInput(identifier, password, lang);
  if (!validation.valid) {
    return { ok: false, error: validation.error || 'Invalid credentials' };
  }

  const cleanEmail = normalizeEmail(identifier);
  const cleanPhoneDigits = normalizePhone(identifier).replace(/\D/g, '');

  // Prefer matching scoped account for targetScope, then global
  const candidates = accounts.filter((a) => {
    const emailMatch = a.email === cleanEmail;
    const storedPhoneDigits = normalizePhone(a.phone).replace(/\D/g, '');
    const phoneMatch = cleanPhoneDigits.length >= 6 && storedPhoneDigits === cleanPhoneDigits;
    return emailMatch || phoneMatch;
  });

  if (candidates.length === 0) {
    return {
      ok: false,
      error: pickLang(lang, {
        so: 'Akoon lama helin. Fadlan hubi email-ka/telefoonka ama sameyso Sign Up.',
        en: 'No account found with that email or phone. Please Sign Up first.',
        ar: 'لم يتم العثور على حساب بهذه البيانات. يرجى إنشاء حساب أولاً.',
        tr: 'Bu e-posta veya telefonla hesap bulunamadı. Lütfen kayıt olun.',
      }),
    };
  }

  const authorizedCandidates = candidates.filter((a) =>
    canAccountAccessScope(a, targetScope)
  );

  if (authorizedCandidates.length === 0) {
    return {
      ok: false,
      error: pickLang(lang, {
        so: 'Akoonkaagu ma laha fasaxa qaybtan gaarka ah. Fadlan u samee akoon qaybtan ah.',
        en: 'This account does not have access to this specific division. Create an account for this division or use a global account.',
        ar: 'هذا الحساب ليس لديه صلاحية لهذا القسم المحدد.',
        tr: 'Bu hesabın bu bölüme erişim yetkisi yok.',
      }),
    };
  }

  for (const candidate of authorizedCandidates) {
    const computedHash = await hashPasswordWithSalt(password, candidate.passwordSaltHex);
    if (constantTimeEqualHex(computedHash, candidate.passwordHashHex)) {
      const nowIso = new Date().toISOString();
      const updatedAccount: StoredAccount = { ...candidate, lastLoginAt: nowIso };
      const updatedAccounts = accounts.map((a) =>
        a.id === candidate.id ? updatedAccount : a
      );
      return { ok: true, account: updatedAccount, updatedAccounts };
    }
  }

  return {
    ok: false,
    error: pickLang(lang, {
      so: 'Password-ku waa khalad. Fadlan dib u isku day.',
      en: 'Incorrect password. Please try again.',
      ar: 'كلمة المرور غير صحيحة.',
      tr: 'Şifre hatalı. Lütfen tekrar deneyin.',
    }),
  };
}

export function getRoleLabel(role: AccountRole, lang: LanguageCode): string {
  if (role === 'manager') {
    return pickLang(lang, {
      so: 'Maamule',
      en: 'Manager',
      ar: 'مدير',
      tr: 'Yönetici',
    });
  }
  if (role === 'staff') {
    return pickLang(lang, {
      so: 'Shaqaale / Wakiil',
      en: 'Staff / Agent',
      ar: 'موظف / وكيل',
      tr: 'Personel / Acente',
    });
  }
  return pickLang(lang, {
    so: 'Macmiil',
    en: 'Customer',
    ar: 'عميل',
    tr: 'Müşteri',
  });
}

export function getUserInitials(fullName: string): string {
  const parts = fullName.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'AJ';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}
