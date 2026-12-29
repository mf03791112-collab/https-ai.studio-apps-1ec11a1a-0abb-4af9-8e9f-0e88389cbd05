import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  authenticateAccount,
  canAccountAccessScope,
  countAccountsForScope,
  generateSaltHex,
  getUserInitials,
  hashPasswordWithSalt,
  registerAccount,
  resolveActiveAccount,
  validateSignUpInput,
  type ActiveSessionsMap,
} from './authLogic';

describe('authLogic pure helpers', () => {
  it('hashes passwords securely using salted PBKDF2-SHA256', async () => {
    const saltA = generateSaltHex();
    const saltB = generateSaltHex();
    const hashA1 = await hashPasswordWithSalt('StrongPass2026!', saltA);
    const hashA2 = await hashPasswordWithSalt('StrongPass2026!', saltA);
    const hashB = await hashPasswordWithSalt('StrongPass2026!', saltB);

    assert.equal(hashA1, hashA2);
    assert.notEqual(hashA1, hashB);
    assert.equal(hashA1.length, 64);
  });

  it('validates sign-up inputs and rejects weak passwords or bad emails', () => {
    const badEmail = validateSignUpInput(
      {
        fullName: 'Amina Hassan',
        email: 'not-an-email',
        phone: '0634474215',
        password: 'Password123',
        confirmPassword: 'Password123',
        role: 'customer',
        scope: 'booking-hotel',
      },
      'en'
    );
    assert.equal(badEmail.valid, false);

    const shortPass = validateSignUpInput(
      {
        fullName: 'Amina Hassan',
        email: 'amina@example.com',
        phone: '0634474215',
        password: 'short',
        confirmPassword: 'short',
        role: 'customer',
        scope: 'booking-hotel',
      },
      'en'
    );
    assert.equal(shortPass.valid, false);

    const mismatch = validateSignUpInput(
      {
        fullName: 'Amina Hassan',
        email: 'amina@example.com',
        phone: '0634474215',
        password: 'Password123',
        confirmPassword: 'Password999',
        role: 'customer',
        scope: 'booking-hotel',
      },
      'en'
    );
    assert.equal(mismatch.valid, false);
  });

  it('registers division-scoped accounts, prevents duplicates, and strictly isolates access', async () => {
    const regHotel = await registerAccount(
      [],
      {
        fullName: 'Xasan Warsame',
        email: 'xasan@hotel.example',
        phone: '+252634474215',
        password: 'HotelUser2026!',
        confirmPassword: 'HotelUser2026!',
        role: 'manager',
        scope: 'booking-hotel',
      },
      'en'
    );
    assert.equal(regHotel.ok, true);
    if (!regHotel.ok) return;

    // Duplicate email in same division must fail
    const dup = await registerAccount(
      regHotel.accounts,
      {
        fullName: 'Xasan Duplicate',
        email: 'XASAN@hotel.example',
        phone: '0634474216',
        password: 'HotelUser2026!',
        confirmPassword: 'HotelUser2026!',
        role: 'customer',
        scope: 'booking-hotel',
      },
      'en'
    );
    assert.equal(dup.ok, false);

    // Same email can sign into booking-hotel with valid password
    const okSignIn = await authenticateAccount(
      regHotel.accounts,
      'xasan@hotel.example',
      'HotelUser2026!',
      'booking-hotel',
      'en'
    );
    assert.equal(okSignIn.ok, true);

    // Phone sign-in also works for booking-hotel
    const okPhone = await authenticateAccount(
      regHotel.accounts,
      '252634474215',
      'HotelUser2026!',
      'booking-hotel',
      'en'
    );
    assert.equal(okPhone.ok, true);

    // Wrong password fails
    const badPass = await authenticateAccount(
      regHotel.accounts,
      'xasan@hotel.example',
      'WrongPass!',
      'booking-hotel',
      'en'
    );
    assert.equal(badPass.ok, false);

    // Strict isolation: booking-hotel account CANNOT sign into hajj-umrah
    const wrongDiv = await authenticateAccount(
      regHotel.accounts,
      'xasan@hotel.example',
      'HotelUser2026!',
      'hajj-umrah',
      'en'
    );
    assert.equal(wrongDiv.ok, false);

    // Global account can access all 7 divisions
    const regGlobal = await registerAccount(
      regHotel.accounts,
      {
        fullName: 'Agency Admin',
        email: 'admin@aljazeera.example',
        phone: '0634474215',
        password: 'GlobalAdmin2026!',
        confirmPassword: 'GlobalAdmin2026!',
        role: 'manager',
        scope: 'global',
      },
      'en'
    );
    assert.equal(regGlobal.ok, true);
    if (!regGlobal.ok) return;

    assert.equal(canAccountAccessScope(regGlobal.account, 'hajj-umrah'), true);
    assert.equal(canAccountAccessScope(regGlobal.account, 'booking-hotel'), true);
    assert.equal(countAccountsForScope(regGlobal.accounts, 'booking-hotel'), 2);
    assert.equal(countAccountsForScope(regGlobal.accounts, 'hajj-umrah'), 1);

    // Session resolution favors division-specific session over global
    const sessions: ActiveSessionsMap = {
      global: regGlobal.account.id,
      'booking-hotel': regHotel.account.id,
    };
    assert.equal(
      resolveActiveAccount(regGlobal.accounts, sessions, 'booking-hotel')?.email,
      'xasan@hotel.example'
    );
    assert.equal(
      resolveActiveAccount(regGlobal.accounts, sessions, 'cargo')?.email,
      'admin@aljazeera.example'
    );
    assert.equal(getUserInitials('Xasan Warsame'), 'XW');
  });
});
