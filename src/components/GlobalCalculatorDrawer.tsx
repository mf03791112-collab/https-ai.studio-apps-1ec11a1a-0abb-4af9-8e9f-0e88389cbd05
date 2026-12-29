import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ArrowLeftRight,
  Calculator,
  Check,
  Copy,
  Delete,
  History,
  Receipt,
  X,
} from 'lucide-react';
import type { DivisionConfig, LanguageCode, MainSection } from '../types/agency';
import {
  computeTripEstimate,
  convertBetweenCurrencies,
  evaluateExpression,
  formatCalcNumber,
} from '../utils/calculatorLogic';
import {
  CURRENCIES,
  CURRENCY_LIST,
  getDivisionDisplayName,
  pickLang,
  type CurrencyCode,
} from '../utils/international';

type CalcTab = 'standard' | 'currency' | 'trip';

interface HistoryEntry {
  expr: string;
  result: string;
}

interface GlobalCalculatorDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  lang: LanguageCode;
  currency: CurrencyCode;
  activeSection: MainSection;
  activeDivision: DivisionConfig;
}

export const GlobalCalculatorDrawer: React.FC<GlobalCalculatorDrawerProps> = ({
  isOpen,
  onClose,
  lang,
  currency,
  activeSection,
  activeDivision,
}) => {
  const [tab, setTab] = useState<CalcTab>('standard');

  // Standard calculator state
  const [expr, setExpr] = useState<string>('');
  const [lastResult, setLastResult] = useState<string>('0');
  const [calcError, setCalcError] = useState<string | null>(null);
  const [history, setHistory] = useState<HistoryEntry[]>([]);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  // Currency converter state
  const [convAmount, setConvAmount] = useState<string>('100');
  const [fromCurrency, setFromCurrency] = useState<CurrencyCode>('USD');
  const [toCurrency, setToCurrency] = useState<CurrencyCode>(
    currency === 'USD' ? 'TRY' : currency
  );

  // Trip / service estimator state
  const [unitPrice, setUnitPrice] = useState<string>('120');
  const [qty, setQty] = useState<string>('2');
  const [days, setDays] = useState<string>('3');
  const [discountPct, setDiscountPct] = useState<string>('0');
  const [feePct, setFeePct] = useState<string>('0');
  const [estCurrency, setEstCurrency] = useState<CurrencyCode>(currency);

  useEffect(() => {
    setEstCurrency(currency);
  }, [currency]);

  const contextLabel = useMemo(() => {
    if (activeSection === 'divisions') return getDivisionDisplayName(activeDivision, lang);
    if (activeSection === 'turkey') {
      return pickLang(lang, {
        so: 'Turkiga All-Inclusive',
        en: 'Turkey All-Inclusive',
        ar: 'تركيا الشاملة',
        tr: 'Türkiye Her Şey Dahil',
      });
    }
    if (activeSection === 'radar') {
      return pickLang(lang, {
        so: 'Radar-ka Diyaaradaha',
        en: 'Live Flight Radar',
        ar: 'رادار الطيران',
        tr: 'Uçuş Radarı',
      });
    }
    if (activeSection === 'marhaba') {
      return pickLang(lang, {
        so: 'Marhaba Service (VIP)',
        en: 'Marhaba Service',
        ar: 'خدمة مرحبا',
        tr: 'Marhaba Hizmeti',
      });
    }
    if (activeSection === 'countries') {
      return pickLang(lang, {
        so: 'Waddamada Caalamka',
        en: 'World Countries',
        ar: 'دول العالم',
        tr: 'Dünya Ülkeleri',
      });
    }
    if (activeSection === 'cards') return 'Mastercard & Visa';
    if (activeSection === 'accounts') {
      return pickLang(lang, {
        so: 'Xisaabaadka (7)',
        en: 'Agency Accounts',
        ar: 'الحسابات',
        tr: 'Hesaplar',
      });
    }
    if (activeSection === 'advertising') {
      return pickLang(lang, {
        so: 'Xayeysiiska & Brand',
        en: 'Advertising & Brand',
        ar: 'الإعلانات',
        tr: 'Reklam',
      });
    }
    if (activeSection === 'global-setup') return 'Domain & SEO';
    return 'Al Jazeera Travel';
  }, [activeDivision, activeSection, lang]);

  const livePreview = useMemo(() => {
    if (!expr.trim()) return null;
    const res = evaluateExpression(expr);
    return res.ok ? res.formatted : null;
  }, [expr]);

  const copyText = (text: string, key: string) => {
    try {
      void navigator.clipboard?.writeText(text);
    } catch {
      // Ignore clipboard failures in restricted frames
    }
    setCopiedKey(key);
    window.setTimeout(() => setCopiedKey(null), 1600);
  };

  const appendToken = useCallback((token: string) => {
    setCalcError(null);
    setExpr((prev) => prev + token);
  }, []);

  const handleBackspace = useCallback(() => {
    setCalcError(null);
    setExpr((prev) => prev.slice(0, -1));
  }, []);

  const handleClear = useCallback(() => {
    setExpr('');
    setLastResult('0');
    setCalcError(null);
  }, []);

  const handleEvaluate = useCallback(() => {
    if (!expr.trim()) return;
    const res = evaluateExpression(expr);
    if (!res.ok) {
      setCalcError(
        res.error === 'Cannot divide by zero'
          ? pickLang(lang, {
              so: 'Eber laguma qaybin karo',
              en: 'Cannot divide by zero',
              ar: 'لا يمكن القسمة على صفر',
              tr: 'Sıfıra bölünemez',
            })
          : pickLang(lang, {
              so: 'Xisaabtu ma saxna',
              en: 'Invalid expression',
              ar: 'صيغة غير صحيحة',
              tr: 'Geçersiz işlem',
            })
      );
      return;
    }
    setCalcError(null);
    setLastResult(res.formatted);
    setHistory((prev) => [{ expr, result: res.formatted }, ...prev].slice(0, 8));
    setExpr(String(res.value));
  }, [expr, lang]);

  // Keyboard support when standard tab is open
  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
        return;
      }
      if (tab !== 'standard') return;
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'SELECT' || target.tagName === 'TEXTAREA')) {
        return;
      }
      if ((e.key >= '0' && e.key <= '9') || e.key === '.' || e.key === '(' || e.key === ')' || e.key === '%') {
        e.preventDefault();
        appendToken(e.key);
      } else if (e.key === '+') {
        e.preventDefault();
        appendToken('+');
      } else if (e.key === '-') {
        e.preventDefault();
        appendToken('−');
      } else if (e.key === '*') {
        e.preventDefault();
        appendToken('×');
      } else if (e.key === '/') {
        e.preventDefault();
        appendToken('÷');
      } else if (e.key === 'Enter' || e.key === '=') {
        e.preventDefault();
        handleEvaluate();
      } else if (e.key === 'Backspace') {
        e.preventDefault();
        handleBackspace();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [appendToken, handleBackspace, handleEvaluate, isOpen, onClose, tab]);

  const numericConvAmount = Number(convAmount) || 0;
  const convertedResult = convertBetweenCurrencies(
    numericConvAmount,
    fromCurrency,
    toCurrency
  );

  const estimate = useMemo(
    () =>
      computeTripEstimate({
        unitPrice: Number(unitPrice) || 0,
        quantity: Number(qty) || 0,
        days: Number(days) || 0,
        discountPercent: Number(discountPct) || 0,
        feePercent: Number(feePct) || 0,
        currency: estCurrency,
      }),
    [days, discountPct, estCurrency, feePct, qty, unitPrice]
  );

  if (!isOpen) return null;

  const estSymbol = CURRENCIES[estCurrency].symbol;
  const formatEst = (n: number) => `${estSymbol}${formatCalcNumber(Number(n.toFixed(2)))}`;

  const keypadButtons: Array<{
    label: string;
    token?: string;
    action?: 'clear' | 'backspace' | 'equals' | 'parens';
    variant: 'num' | 'op' | 'fn' | 'eq';
  }> = [
    { label: 'C', action: 'clear', variant: 'fn' },
    { label: '( )', action: 'parens', variant: 'fn' },
    { label: '%', token: '%', variant: 'fn' },
    { label: '÷', token: '÷', variant: 'op' },
    { label: '7', token: '7', variant: 'num' },
    { label: '8', token: '8', variant: 'num' },
    { label: '9', token: '9', variant: 'num' },
    { label: '×', token: '×', variant: 'op' },
    { label: '4', token: '4', variant: 'num' },
    { label: '5', token: '5', variant: 'num' },
    { label: '6', token: '6', variant: 'num' },
    { label: '−', token: '−', variant: 'op' },
    { label: '1', token: '1', variant: 'num' },
    { label: '2', token: '2', variant: 'num' },
    { label: '3', token: '3', variant: 'num' },
    { label: '+', token: '+', variant: 'op' },
    { label: '0', token: '0', variant: 'num' },
    { label: '.', token: '.', variant: 'num' },
    { label: 'BS', action: 'backspace', variant: 'fn' },
    { label: '=', action: 'equals', variant: 'eq' },
  ];

  const handleParens = () => {
    const opens = (expr.match(/\(/g) ?? []).length;
    const closes = (expr.match(/\)/g) ?? []).length;
    appendToken(opens > closes ? ')' : '(');
  };

  return (
    <div
      className="fixed inset-0 z-[1200] flex items-end justify-end sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label={pickLang(lang, {
        so: 'Xisaabiyaha Al Jazeera',
        en: 'Al Jazeera Calculator',
        ar: 'حاسبة الجزيرة',
        tr: 'Al Jazeera Hesap Makinesi',
      })}
    >
      {/* Subtle Backdrop */}
      <div
        className="fixed inset-0 bg-slate-950/55 backdrop-blur-xs"
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Calculator Panel */}
      <div className="relative z-10 flex max-h-[92vh] w-full flex-col overflow-hidden rounded-t-2xl border border-slate-700/80 bg-[#0b1326] text-white shadow-2xl sm:max-w-[390px] sm:rounded-2xl">
        {/* Header */}
        <div className="flex items-center justify-between gap-2 border-b border-slate-800 bg-[#0f1a33] px-4 py-3.5">
          <div className="flex min-w-0 items-center gap-2.5">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-amber-400 text-slate-950">
              <Calculator className="h-4 w-4" aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <h2 className="truncate font-display text-sm font-bold text-white">
                {pickLang(lang, {
                  so: 'Xisaabiyaha Caalamiga ah',
                  en: 'Calculator & Estimator',
                  ar: 'الحاسبة ومقدّر التكاليف',
                  tr: 'Hesap Makinesi & Fiyat',
                })}
              </h2>
              <p className="truncate text-[11px] text-amber-300/90">{contextLabel}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={pickLang(lang, { so: 'Xidh xisaabiyaha', en: 'Close calculator' })}
            className="rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-slate-800 hover:text-white"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        {/* Mode Switch Tabs */}
        <div className="grid grid-cols-3 gap-1 border-b border-slate-800 bg-[#091124] p-2 text-[11px] font-semibold">
          <button
            type="button"
            onClick={() => setTab('standard')}
            className={`inline-flex items-center justify-center gap-1.5 rounded-lg py-2 transition-colors ${
              tab === 'standard'
                ? 'bg-sky-600 text-white'
                : 'text-slate-300 hover:bg-slate-800/80 hover:text-white'
            }`}
          >
            <Calculator className="h-3.5 w-3.5" aria-hidden="true" />
            <span>
              {pickLang(lang, { so: 'Xisaabiye', en: 'Calc', ar: 'حاسبة', tr: 'Hesap' })}
            </span>
          </button>
          <button
            type="button"
            onClick={() => setTab('currency')}
            className={`inline-flex items-center justify-center gap-1.5 rounded-lg py-2 transition-colors ${
              tab === 'currency'
                ? 'bg-emerald-600 text-white'
                : 'text-slate-300 hover:bg-slate-800/80 hover:text-white'
            }`}
          >
            <ArrowLeftRight className="h-3.5 w-3.5" aria-hidden="true" />
            <span>
              {pickLang(lang, { so: 'Sarifka', en: 'Currency', ar: 'العملات', tr: 'Döviz' })}
            </span>
          </button>
          <button
            type="button"
            onClick={() => setTab('trip')}
            className={`inline-flex items-center justify-center gap-1.5 rounded-lg py-2 transition-colors ${
              tab === 'trip'
                ? 'bg-amber-500 text-slate-950'
                : 'text-slate-300 hover:bg-slate-800/80 hover:text-white'
            }`}
          >
            <Receipt className="h-3.5 w-3.5" aria-hidden="true" />
            <span>
              {pickLang(lang, { so: 'Qiimaha', en: 'Cost Est.', ar: 'التكلفة', tr: 'Teklif' })}
            </span>
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-4">
          {/* TAB 1: Standard Calculator */}
          {tab === 'standard' && (
            <div className="space-y-3.5">
              {/* Screen */}
              <div className="rounded-xl border border-slate-800 bg-[#060c18] p-3.5 text-right">
                <p className="min-h-[20px] break-all font-mono text-xs text-slate-400">
                  {expr || '0'}
                </p>
                <div className="mt-1 flex items-end justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => copyText(livePreview ?? lastResult, 'calc')}
                    title={pickLang(lang, { so: 'Nuqul ka qaad', en: 'Copy result' })}
                    className="inline-flex items-center gap-1 rounded-md border border-slate-700 bg-slate-900 px-2 py-1 text-[10px] font-semibold text-slate-300 hover:bg-slate-800 hover:text-white"
                  >
                    {copiedKey === 'calc' ? (
                      <>
                        <Check className="h-3 w-3 text-emerald-400" aria-hidden="true" />
                        <span className="text-emerald-300">OK</span>
                      </>
                    ) : (
                      <>
                        <Copy className="h-3 w-3" aria-hidden="true" />
                        <span>{pickLang(lang, { so: 'Nuqul', en: 'Copy' })}</span>
                      </>
                    )}
                  </button>
                  <p className="truncate font-mono text-3xl font-bold tabular-nums text-white">
                    {calcError ? (
                      <span className="text-sm font-semibold text-rose-400">{calcError}</span>
                    ) : (
                      livePreview ?? lastResult
                    )}
                  </p>
                </div>
              </div>

              {/* Keypad */}
              <div className="grid grid-cols-4 gap-2">
                {keypadButtons.map((btn) => {
                  const base =
                    btn.variant === 'eq'
                      ? 'bg-amber-400 text-slate-950 font-bold hover:bg-amber-300'
                      : btn.variant === 'op'
                      ? 'bg-sky-600/25 text-sky-300 border border-sky-500/30 font-bold hover:bg-sky-600/40'
                      : btn.variant === 'fn'
                      ? 'bg-slate-800/90 text-slate-200 font-semibold hover:bg-slate-700'
                      : 'bg-slate-900 border border-slate-800 text-white font-semibold hover:bg-slate-800';
                  return (
                    <button
                      key={btn.label}
                      type="button"
                      onClick={() => {
                        if (btn.action === 'clear') handleClear();
                        else if (btn.action === 'backspace') handleBackspace();
                        else if (btn.action === 'equals') handleEvaluate();
                        else if (btn.action === 'parens') handleParens();
                        else if (btn.token) appendToken(btn.token);
                      }}
                      aria-label={btn.action === 'backspace' ? 'Backspace' : btn.label}
                      className={`flex h-12 items-center justify-center rounded-xl font-mono text-base transition-colors active:scale-95 ${base}`}
                    >
                      {btn.action === 'backspace' ? (
                        <Delete className="h-4 w-4" aria-hidden="true" />
                      ) : (
                        btn.label
                      )}
                    </button>
                  );
                })}
              </div>

              {/* History */}
              {history.length > 0 && (
                <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-2.5">
                  <div className="mb-1.5 flex items-center justify-between text-[10px] font-semibold text-slate-400">
                    <span className="inline-flex items-center gap-1">
                      <History className="h-3 w-3" aria-hidden="true" />
                      {pickLang(lang, {
                        so: 'Taariikhda Xisaabta',
                        en: 'Recent Calculations',
                        ar: 'العمليات الأخيرة',
                        tr: 'Son İşlemler',
                      })}
                    </span>
                    <button
                      type="button"
                      onClick={() => setHistory([])}
                      className="text-slate-500 hover:text-slate-300"
                    >
                      {pickLang(lang, { so: 'Tirtir', en: 'Clear' })}
                    </button>
                  </div>
                  <div className="max-h-24 space-y-1 overflow-y-auto">
                    {history.map((h, i) => (
                      <button
                        key={`${h.expr}-${i}`}
                        type="button"
                        onClick={() => {
                          setExpr(h.result.replace(/,/g, ''));
                          setCalcError(null);
                        }}
                        className="flex w-full items-center justify-between rounded-md px-2 py-1 text-left font-mono text-[11px] hover:bg-slate-800"
                      >
                        <span className="truncate text-slate-400">{h.expr}</span>
                        <span className="ml-2 shrink-0 font-bold text-emerald-300">
                          = {h.result}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Quick Transfer to Currency Converter */}
              <button
                type="button"
                onClick={() => {
                  const clean = (livePreview ?? lastResult).replace(/,/g, '');
                  if (!Number.isNaN(Number(clean)) && Number(clean) >= 0) {
                    setConvAmount(clean);
                    setTab('currency');
                  }
                }}
                className="flex w-full items-center justify-center gap-2 rounded-xl border border-emerald-500/30 bg-emerald-500/10 py-2 text-xs font-semibold text-emerald-300 transition-colors hover:bg-emerald-500/20"
              >
                <ArrowLeftRight className="h-3.5 w-3.5" aria-hidden="true" />
                <span>
                  {pickLang(lang, {
                    so: 'U beddel lacag kale (Sarif)',
                    en: 'Convert this result to another currency',
                    ar: 'تحويل النتيجة إلى عملة أخرى',
                    tr: 'Bu sonucu başka dövize çevir',
                  })}
                </span>
              </button>
            </div>
          )}

          {/* TAB 2: Multi-Currency Converter */}
          {tab === 'currency' && (
            <div className="space-y-4">
              <div>
                <label className="text-[11px] font-semibold text-slate-400">
                  {pickLang(lang, { so: 'Cadadka Lacagta', en: 'Amount', ar: 'المبلغ', tr: 'Tutar' })}
                </label>
                <div className="mt-1.5 flex gap-2">
                  <input
                    type="number"
                    min="0"
                    step="any"
                    value={convAmount}
                    onChange={(e) => setConvAmount(e.target.value)}
                    className="min-w-0 flex-1 rounded-xl border border-slate-700 bg-slate-900 px-3 py-2.5 font-mono text-base font-bold text-white focus:border-emerald-500 focus:outline-none"
                  />
                  <select
                    value={fromCurrency}
                    onChange={(e) => setFromCurrency(e.target.value as CurrencyCode)}
                    aria-label="Source currency"
                    className="w-28 rounded-xl border border-slate-700 bg-slate-900 px-2.5 py-2.5 font-mono text-xs font-bold text-white focus:border-emerald-500 focus:outline-none"
                  >
                    {CURRENCY_LIST.map((c) => (
                      <option key={c.code} value={c.code}>
                        {c.code}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Quick Amount Buttons */}
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {['50', '100', '250', '500', '1000', '2500'].map((amt) => (
                    <button
                      key={amt}
                      type="button"
                      onClick={() => setConvAmount(amt)}
                      className="rounded-md border border-slate-700 bg-slate-900 px-2.5 py-1 font-mono text-[11px] font-semibold text-slate-300 hover:border-emerald-500/60 hover:text-white"
                    >
                      {amt}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex justify-center">
                <button
                  type="button"
                  onClick={() => {
                    const prevFrom = fromCurrency;
                    setFromCurrency(toCurrency);
                    setToCurrency(prevFrom);
                  }}
                  className="inline-flex items-center gap-1.5 rounded-full border border-slate-700 bg-slate-800 px-3.5 py-1.5 text-xs font-semibold text-slate-200 hover:bg-slate-700"
                >
                  <ArrowLeftRight className="h-3.5 w-3.5 text-emerald-400" aria-hidden="true" />
                  <span>{pickLang(lang, { so: 'Beddel', en: 'Swap' })}</span>
                </button>
              </div>

              <div>
                <label className="text-[11px] font-semibold text-slate-400">
                  {pickLang(lang, {
                    so: 'Natiijada Sarifka',
                    en: 'Converted Result',
                    ar: 'الناتج المحوّل',
                    tr: 'Çevrilen Tutar',
                  })}
                </label>
                <div className="mt-1.5 flex items-center justify-between gap-2 rounded-xl border border-emerald-500/40 bg-emerald-950/35 p-3.5">
                  <div>
                    <p className="font-mono text-2xl font-bold tabular-nums text-emerald-200">
                      {CURRENCIES[toCurrency].symbol}
                      {convertedResult.toLocaleString('en-US', {
                        minimumFractionDigits: 2,
                        maximumFractionDigits: 2,
                      })}
                    </p>
                    <p className="mt-0.5 font-mono text-[10px] text-emerald-300/75">
                      1 {fromCurrency} ≈{' '}
                      {convertBetweenCurrencies(1, fromCurrency, toCurrency).toFixed(4)} {toCurrency}
                    </p>
                  </div>
                  <select
                    value={toCurrency}
                    onChange={(e) => setToCurrency(e.target.value as CurrencyCode)}
                    aria-label="Target currency"
                    className="w-24 rounded-lg border border-emerald-500/40 bg-slate-950/70 px-2 py-2 font-mono text-xs font-bold text-white focus:outline-none"
                  >
                    {CURRENCY_LIST.map((c) => (
                      <option key={c.code} value={c.code}>
                        {c.code}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* All 6 Currency Breakdown */}
              <div className="grid grid-cols-2 gap-2 pt-1">
                {CURRENCY_LIST.map((c) => {
                  const val = convertBetweenCurrencies(numericConvAmount, fromCurrency, c.code);
                  return (
                    <div
                      key={c.code}
                      className="rounded-lg border border-slate-800 bg-slate-900/70 px-3 py-2"
                    >
                      <p className="text-[10px] font-semibold text-slate-400">{c.label}</p>
                      <p className="font-mono text-sm font-bold tabular-nums text-white">
                        {c.symbol}
                        {val.toLocaleString('en-US', {
                          minimumFractionDigits: c.code === 'TRY' ? 0 : 2,
                          maximumFractionDigits: c.code === 'TRY' ? 0 : 2,
                        })}
                      </p>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* TAB 3: Trip / Service Cost Estimator */}
          {tab === 'trip' && (
            <div className="space-y-3">
              <div className="grid grid-cols-2 gap-2.5">
                <div className="col-span-2 flex items-end gap-2">
                  <div className="flex-1">
                    <label className="text-[11px] font-semibold text-slate-400">
                      {pickLang(lang, {
                        so: 'Qiimaha Hal Xabbo / Qofkiiba',
                        en: 'Unit Price (per person / night)',
                        ar: 'سعر الوحدة',
                        tr: 'Birim Fiyat',
                      })}
                    </label>
                    <input
                      type="number"
                      min="0"
                      step="any"
                      value={unitPrice}
                      onChange={(e) => setUnitPrice(e.target.value)}
                      className="mt-1 w-full rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 font-mono text-sm font-bold text-white focus:border-amber-400 focus:outline-none"
                    />
                  </div>
                  <select
                    value={estCurrency}
                    onChange={(e) => setEstCurrency(e.target.value as CurrencyCode)}
                    aria-label="Estimate currency"
                    className="w-24 rounded-xl border border-slate-700 bg-slate-900 px-2 py-2 font-mono text-xs font-bold text-white focus:border-amber-400 focus:outline-none"
                  >
                    {CURRENCY_LIST.map((c) => (
                      <option key={c.code} value={c.code}>
                        {c.code}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="text-[11px] font-semibold text-slate-400">
                    {pickLang(lang, {
                      so: 'Tirada Dadka / Qty',
                      en: 'Travelers / Qty',
                      ar: 'العدد / المسافرون',
                      tr: 'Kişi / Adet',
                    })}
                  </label>
                  <input
                    type="number"
                    min="0"
                    step="1"
                    value={qty}
                    onChange={(e) => setQty(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 font-mono text-sm font-bold text-white focus:border-amber-400 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="text-[11px] font-semibold text-slate-400">
                    {pickLang(lang, {
                      so: 'Maalmo / Habeenno',
                      en: 'Days / Nights',
                      ar: 'الأيام / الليالي',
                      tr: 'Gün / Gece',
                    })}
                  </label>
                  <input
                    type="number"
                    min="0"
                    step="1"
                    value={days}
                    onChange={(e) => setDays(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 font-mono text-sm font-bold text-white focus:border-amber-400 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="text-[11px] font-semibold text-slate-400">
                    {pickLang(lang, {
                      so: 'Qiimo-dhimis (%)',
                      en: 'Discount (%)',
                      ar: 'الخصم (%)',
                      tr: 'İndirim (%)',
                    })}
                  </label>
                  <input
                    type="number"
                    min="0"
                    max="100"
                    step="any"
                    value={discountPct}
                    onChange={(e) => setDiscountPct(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 font-mono text-sm font-bold text-white focus:border-amber-400 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="text-[11px] font-semibold text-slate-400">
                    {pickLang(lang, {
                      so: 'Khidmad / Canshuur (%)',
                      en: 'Fee / Tax (%)',
                      ar: 'الرسوم / الضريبة (%)',
                      tr: 'Komisyon / Vergi (%)',
                    })}
                  </label>
                  <input
                    type="number"
                    min="0"
                    max="100"
                    step="any"
                    value={feePct}
                    onChange={(e) => setFeePct(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 font-mono text-sm font-bold text-white focus:border-amber-400 focus:outline-none"
                  />
                </div>
              </div>

              {/* Summary Breakdown */}
              <div className="space-y-1.5 rounded-xl border border-amber-400/35 bg-amber-950/25 p-3.5 text-xs">
                <div className="flex justify-between text-slate-300">
                  <span>{pickLang(lang, { so: 'Wadarta Hore', en: 'Subtotal' })}</span>
                  <span className="font-mono tabular-nums">{formatEst(estimate.subtotal)}</span>
                </div>
                {estimate.discountAmount > 0 && (
                  <div className="flex justify-between text-emerald-300">
                    <span>
                      {pickLang(lang, { so: 'Qiimo-dhimis', en: 'Discount' })} ({discountPct}%)
                    </span>
                    <span className="font-mono tabular-nums">
                      -{formatEst(estimate.discountAmount)}
                    </span>
                  </div>
                )}
                {estimate.feeAmount > 0 && (
                  <div className="flex justify-between text-amber-200">
                    <span>
                      {pickLang(lang, { so: 'Khidmad / Canshuur', en: 'Fee / Tax' })} ({feePct}%)
                    </span>
                    <span className="font-mono tabular-nums">
                      +{formatEst(estimate.feeAmount)}
                    </span>
                  </div>
                )}
                <div className="flex items-baseline justify-between border-t border-white/15 pt-2">
                  <span className="font-bold text-white">
                    {pickLang(lang, { so: 'Wadarta Guud', en: 'Grand Total' })}
                  </span>
                  <div className="text-right">
                    <p className="font-mono text-2xl font-bold tabular-nums text-amber-300">
                      {formatEst(estimate.total)}
                    </p>
                    {estCurrency !== 'USD' && (
                      <p className="font-mono text-[10px] text-slate-300">
                        ≈ ${formatCalcNumber(Number(estimate.totalUsd.toFixed(2)))} USD
                      </p>
                    )}
                  </div>
                </div>
                <div className="flex justify-between pt-0.5 text-[11px] text-slate-400">
                  <span>{pickLang(lang, { so: 'Qofkiiba / Hal xabbo', en: 'Per traveler / unit' })}</span>
                  <span className="font-mono tabular-nums">{formatEst(estimate.perUnit)}</span>
                </div>
              </div>

              <button
                type="button"
                onClick={() => {
                  const quote = `${contextLabel}: ${qty} × ${days} @ ${formatEst(
                    Number(unitPrice) || 0
                  )} = ${formatEst(estimate.total)}${
                    estCurrency !== 'USD'
                      ? ` (~$${estimate.totalUsd.toFixed(2)} USD)`
                      : ''
                  }`;
                  copyText(quote, 'quote');
                }}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-amber-400 py-2.5 text-xs font-bold text-slate-950 transition-colors hover:bg-amber-300"
              >
                {copiedKey === 'quote' ? (
                  <>
                    <Check className="h-4 w-4" aria-hidden="true" />
                    <span>{pickLang(lang, { so: 'Waa la nuqulay!', en: 'Quote copied!' })}</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-4 w-4" aria-hidden="true" />
                    <span>{pickLang(lang, { so: 'Nuqul Xisaabta Qiimaha', en: 'Copy Quote Summary' })}</span>
                  </>
                )}
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
