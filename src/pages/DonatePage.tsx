import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  ArrowRight,
  BookOpen,
  Briefcase,
  Check,
  CheckCircle2,
  Copy,
  CreditCard,
  Globe2,
  HandHeart,
  Landmark,
  Loader2,
  Lock,
  ShieldCheck,
  Sprout,
} from 'lucide-react';
import { usePageMeta, useSite } from '../context/SiteContext.tsx';
import { apiRequest } from '../lib/api.ts';

type DonationCurrency = 'NGN' | 'USD' | 'GBP';
type GivingFrequency = 'one_time' | 'monthly';

interface CurrencyConfig {
  code: DonationCurrency;
  symbol: string;
  label: string;
  presets: Array<{ amount: number; impact: string }>;
  minAmount: number;
}

const CURRENCY_CONFIGS: Record<DonationCurrency, CurrencyConfig> = {
  NGN: {
    code: 'NGN',
    symbol: '₦',
    label: 'NGN (₦)',
    minAmount: 100,
    presets: [
      { amount: 5000, impact: 'Learning booklets & writing supplies' },
      { amount: 15000, impact: 'Supports a Tsangaya learner’s welfare' },
      { amount: 50000, impact: 'Contributes to community food outreach' },
      { amount: 100000, impact: 'Advances agricultural self-reliance tools' },
      { amount: 250000, impact: 'Sponsors structured school & teacher reform' },
    ],
  },
  USD: {
    code: 'USD',
    symbol: '$',
    label: 'USD ($)',
    minAmount: 1,
    presets: [
      { amount: 15, impact: 'Qur’anic learning materials' },
      { amount: 35, impact: 'Monthly student welfare contribution' },
      { amount: 75, impact: 'Humanitarian family relief pack' },
      { amount: 150, impact: 'Agricultural empowerment seed grant' },
      { amount: 350, impact: 'Sponsors Tsangaya reform workshops' },
    ],
  },
  GBP: {
    code: 'GBP',
    symbol: '£',
    label: 'GBP (£)',
    minAmount: 1,
    presets: [
      { amount: 10, impact: 'Qur’anic learning materials' },
      { amount: 25, impact: 'Monthly student welfare contribution' },
      { amount: 60, impact: 'Humanitarian family relief pack' },
      { amount: 120, impact: 'Agricultural empowerment seed grant' },
      { amount: 250, impact: 'Sponsors Tsangaya reform workshops' },
    ],
  },
};

const CAUSES = [
  'General Institutional Support',
  'Tsangaya Education & Reform',
  'Agriculture & Food Security',
  'Trade & Enterprise Development',
  'Humanitarian Initiatives',
] as const;

const GIVING_AREAS = [
  {
    icon: BookOpen,
    title: 'Tsangaya Education & Reform',
    description:
      'Support structured Qur’anic memorization, modern learning materials, teacher welfare, and initiatives that eliminate street begging.',
  },
  {
    icon: Sprout,
    title: 'Agriculture & Food Security',
    description:
      'Empower Qur’anic learning communities and youth with sustainable farming inputs, training, and self-reliance initiatives.',
  },
  {
    icon: Briefcase,
    title: 'Trade & Enterprise Development',
    description:
      'Fund vocational skills training, ethical entrepreneurship, and livelihood programs for memorizers and host communities.',
  },
  {
    icon: HandHeart,
    title: 'Humanitarian Initiatives',
    description:
      'Extend emergency relief, welfare outreach, healthcare support, and community assistance to vulnerable families across Nigeria.',
  },
];

const TRUST_HIGHLIGHTS = [
  { icon: Lock, label: 'Secured by Paystack', detail: 'Encrypted card, bank transfer & USSD' },
  { icon: ShieldCheck, label: 'Trustee Governed', detail: 'Overseen by CQRN’s 10-member Board' },
  { icon: Globe2, label: 'Global Giving', detail: 'Accepts NGN, USD & GBP contributions' },
  { icon: CheckCircle2, label: 'Verified Receipts', detail: 'Instant reference confirmation' },
];

export function DonatePage() {
  const { site, toast, showPopup } = useSite();
  const [searchParams, setSearchParams] = useSearchParams();
  const donation = site?.settings.donation;

  const [tab, setTab] = useState<'paystack' | 'pledge'>('paystack');
  const [frequency, setFrequency] = useState<GivingFrequency>('one_time');
  const [currency, setCurrency] = useState<DonationCurrency>('NGN');
  const [selectedAmount, setSelectedAmount] = useState<number>(15000);
  const [customAmount, setCustomAmount] = useState<string>('');
  const [cause, setCause] = useState<string>('General Institutional Support');

  // Paystack donor info
  const [donorName, setDonorName] = useState('');
  const [donorEmail, setDonorEmail] = useState('');
  const [donorPhone, setDonorPhone] = useState('');
  const [dedication, setDedication] = useState('');
  const [paystackLoading, setPaystackLoading] = useState(false);
  const [paystackError, setPaystackError] = useState<string | null>(null);
  const [verifying, setVerifying] = useState(false);

  // Bank transfer pledge form
  const [pledgeName, setPledgeName] = useState('');
  const [pledgeEmail, setPledgeEmail] = useState('');
  const [pledgePhone, setPledgePhone] = useState('');
  const [pledgeAmount, setPledgeAmount] = useState('');
  const [pledgeNotes, setPledgeNotes] = useState('');
  const [website, setWebsite] = useState(''); // honeypot
  const [submittingPledge, setSubmittingPledge] = useState(false);
  const [pledgeSubmitted, setPledgeSubmitted] = useState(false);
  const [copiedField, setCopiedField] = useState<string | null>(null);

  usePageMeta(
    'Donate & Support | CQRN',
    'Support Qur’anic education, Tsangaya reform, agriculture, enterprise development, and humanitarian initiatives securely via Paystack or bank transfer.',
  );

  const currCfg = CURRENCY_CONFIGS[currency];
  const effectiveAmount = customAmount.trim()
    ? Number(customAmount.replace(/,/g, ''))
    : selectedAmount;

  const hasBankDetails = Boolean(
    donation?.bankName?.trim() && donation?.accountNumber?.trim(),
  );
  const directPaystackLink = (donation?.paystackPaymentLink || '').trim();

  // Handle redirect return from Paystack (?reference=... or ?trxref=...)
  useEffect(() => {
    const ref = (searchParams.get('reference') || searchParams.get('trxref') || '').trim();
    if (!ref) return;

    let cancelled = false;
    async function verify() {
      setVerifying(true);
      try {
        const res = await apiRequest<{
          verified: boolean;
          status: string;
          reference: string;
          amountMinor: number;
          currency: string;
          donorName: string;
          cause: string;
        }>(`/api/paystack/verify/${encodeURIComponent(ref)}`);

        if (cancelled) return;
        const formattedAmt = `${res.currency} ${(res.amountMinor / 100).toLocaleString(undefined, {
          minimumFractionDigits: 0,
          maximumFractionDigits: 2,
        })}`;

        if (res.verified) {
          showPopup({
            type: 'success',
            title: 'JazakAllahu Khayran — Donation Verified',
            message: `Thank you, ${res.donorName}. Your contribution of ${formattedAmt} toward "${res.cause}" has been confirmed through Paystack.`,
            reference: res.reference,
            referenceLabel: 'Paystack Receipt Reference',
            closeLabel: 'Close Receipt',
          });
        } else {
          showPopup({
            type: 'info',
            title: 'Payment Not Completed',
            message: `Your transaction status is currently "${res.status}". No verified charge was confirmed for ${formattedAmt}.`,
            reference: res.reference,
            referenceLabel: 'Transaction Reference',
          });
        }
      } catch (err) {
        if (cancelled) return;
        showPopup({
          type: 'error',
          title: 'Verification Pending',
          message:
            err instanceof Error
              ? err.message
              : 'We could not confirm this Paystack reference automatically. Please keep your reference and contact our Secretariat.',
          reference: ref,
          referenceLabel: 'Transaction Reference',
        });
      } finally {
        if (!cancelled) {
          setVerifying(false);
          const next = new URLSearchParams(searchParams);
          next.delete('reference');
          next.delete('trxref');
          setSearchParams(next, { replace: true });
        }
      }
    }

    void verify();
    return () => {
      cancelled = true;
    };
  }, [searchParams, setSearchParams, showPopup]);

  function handleCurrencyChange(nextCurrency: DonationCurrency) {
    setCurrency(nextCurrency);
    setSelectedAmount(CURRENCY_CONFIGS[nextCurrency].presets[1].amount);
    setCustomAmount('');
  }

  async function handleCopy(label: string, value: string) {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedField(label);
      toast(`${label} copied.`, 'success');
      window.setTimeout(() => setCopiedField(null), 2000);
    } catch {
      toast('Unable to copy automatically. Please copy the number manually.', 'error');
    }
  }

  async function handlePaystackCheckout(e: FormEvent) {
    e.preventDefault();
    setPaystackError(null);

    if (!Number.isFinite(effectiveAmount) || effectiveAmount < currCfg.minAmount) {
      setPaystackError(
        `Please enter a donation amount of at least ${currCfg.symbol}${currCfg.minAmount.toLocaleString()}.`,
      );
      return;
    }

    setPaystackLoading(true);
    try {
      const res = await apiRequest<{
        mode: 'checkout' | 'link';
        authorizationUrl: string;
        reference: string;
      }>('/api/paystack/initialize', {
        method: 'POST',
        body: JSON.stringify({
          fullName: donorName.trim(),
          email: donorEmail.trim(),
          phoneNumber: donorPhone.trim(),
          cause,
          frequency,
          currency,
          amount: effectiveAmount,
          dedication: dedication.trim(),
        }),
      });

      if (res.mode === 'checkout' && res.authorizationUrl) {
        window.location.assign(res.authorizationUrl);
        return;
      }

      if (res.mode === 'link' && res.authorizationUrl) {
        showPopup({
          type: 'success',
          title: 'Proceed to Secure Paystack Checkout',
          message:
            'Your donor reference is ready. Click below to complete your contribution on the official CQRN Paystack payment page.',
          reference: res.reference,
          referenceLabel: 'Donor Reference',
          actionLabel: 'Continue to Paystack',
          onAction: () => {
            window.location.assign(res.authorizationUrl);
          },
          closeLabel: 'Cancel',
        });
      }
    } catch (err) {
      const msg =
        err instanceof Error
          ? err.message
          : 'Unable to initialize Paystack checkout right now.';
      setPaystackError(msg);
      showPopup({
        type: 'info',
        title: 'Online Payment Setup Needed',
        message: msg,
        closeLabel: 'Understood',
      });
    } finally {
      setPaystackLoading(false);
    }
  }

  async function handlePledgeSubmit(e: FormEvent) {
    e.preventDefault();
    setSubmittingPledge(true);
    try {
      const pledgeLines = [
        `Selected Cause: ${cause}`,
        `Frequency: ${frequency === 'monthly' ? 'Monthly Giving' : 'One-Time Gift'}`,
        pledgeAmount.trim()
          ? `Pledged / Intended Amount: ${pledgeAmount.trim()}`
          : 'Pledged / Intended Amount: Not specified',
        '',
        pledgeNotes.trim() ||
          'I would like to support CQRN and request official donation confirmation details.',
      ];

      await apiRequest('/api/contact', {
        method: 'POST',
        body: JSON.stringify({
          fullName: pledgeName.trim(),
          email: pledgeEmail.trim(),
          phoneNumber: pledgePhone.trim(),
          subject: `Donation Pledge: ${cause}`,
          message: pledgeLines.join('\n'),
          website,
        }),
      });
      setPledgeSubmitted(true);
      setPledgeName('');
      setPledgeEmail('');
      setPledgePhone('');
      setPledgeAmount('');
      setPledgeNotes('');
      toast('Donation pledge received successfully.', 'success');
      showPopup({
        type: 'success',
        title: 'JazakAllahu Khayran — Pledge Received',
        message:
          'Your donation pledge has been delivered securely to the CQRN Secretariat. Our team will follow up with official confirmation details.',
        closeLabel: 'Done',
      });
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Unable to submit your pledge right now.';
      toast(msg, 'error');
      showPopup({
        type: 'error',
        title: 'Could Not Submit Pledge',
        message: msg,
      });
    } finally {
      setSubmittingPledge(false);
    }
  }

  const formattedCtaAmount =
    Number.isFinite(effectiveAmount) && effectiveAmount > 0
      ? `${currCfg.symbol}${effectiveAmount.toLocaleString(undefined, { maximumFractionDigits: 2 })}`
      : '';

  return (
    <div>
      {/* Compact Hero Banner */}
      <section className="relative bg-[#07346B] text-white overflow-hidden">
        <img
          src="/assets/aistudio/image_c2c2146b.png"
          alt="Open Holy Qur’an with digital Qur’an reference on a desk"
          referrerPolicy="no-referrer"
          className="absolute inset-0 h-full w-full object-cover object-center opacity-80"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-r from-[#040E26]/92 via-[#072B66]/74 to-[#040E26]/32"
        />
        <div className="relative mx-auto max-w-7xl px-4 py-9 sm:px-6 sm:py-11 lg:px-8 lg:py-12">
          <p className="text-xs font-semibold tracking-wider text-[#EAF4FF]/90">
            Sadaqah · Zakat · Institutional Endowment
          </p>
          <h1 className="mt-2 max-w-3xl font-display text-2xl font-bold tracking-tight sm:text-3xl lg:text-4xl">
            {donation?.headline || 'Support Qur’anic Education & Sustainable Tsangaya Reform'}
          </h1>
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-[#EAF4FF]/90 sm:text-base">
            {donation?.description ||
              'Your contribution strengthens Qur’anic memorization, modernizes the Tsangaya learning system, supports agricultural and enterprise empowerment, and advances humanitarian outreach across Nigeria.'}
          </p>
          <div className="mt-5 flex flex-wrap items-center gap-3">
            <a
              href="#give-online"
              className="cqrn-white-cta inline-flex min-h-[42px] items-center justify-center gap-2 rounded-lg bg-white px-5 py-2.5 text-sm font-bold text-[#07346B] shadow-lg transition-colors hover:bg-[#EAF4FF]"
            >
              <CreditCard className="h-4 w-4 text-[#0756A5]" />
              Donate Now with Paystack
            </a>
            <a
              href="#bank-details"
              className="inline-flex min-h-[42px] items-center justify-center rounded-lg border border-white/40 bg-[#040E26]/35 px-5 py-2.5 text-sm font-semibold text-white backdrop-blur-xs transition-colors hover:bg-white/15"
            >
              Bank Transfer Details
            </a>
          </div>
        </div>
      </section>

      {/* International Trust Bar */}
      <section className="border-b border-[#0756A5]/12 bg-white">
        <div className="mx-auto grid max-w-7xl grid-cols-1 gap-4 px-4 py-6 sm:grid-cols-2 sm:px-6 lg:grid-cols-4 lg:px-8">
          {TRUST_HIGHLIGHTS.map(({ icon: Icon, label, detail }) => (
            <div key={label} className="flex items-center gap-3">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#EAF4FF] text-[#0756A5]">
                <Icon className="h-5 w-5" strokeWidth={1.8} />
              </span>
              <div className="min-w-0">
                <p className="text-sm font-bold text-[#07346B]">{label}</p>
                <p className="text-xs text-[#687586]">{detail}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Verifying Paystack Callback Notice */}
      {verifying ? (
        <div className="mx-auto max-w-7xl px-4 pt-8 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3 rounded-xl border border-[#0756A5]/20 bg-[#EAF4FF] px-5 py-4 text-sm font-semibold text-[#07346B]">
            <Loader2 className="h-5 w-5 animate-spin text-[#0756A5]" />
            Verifying your Paystack donation receipt. Please wait a moment...
          </div>
        </div>
      ) : null}

      {/* Main International Giving Workbench */}
      <section id="give-online" className="scroll-mt-24 bg-[#F7FAFD]">
        <div className="mx-auto grid max-w-7xl grid-cols-1 gap-10 px-4 py-14 sm:px-6 lg:grid-cols-12 lg:px-8 lg:py-20">
          {/* Interactive Giving Card */}
          <div className="lg:col-span-7">
            <div className="overflow-hidden rounded-2xl border border-[#0756A5]/15 bg-white shadow-sm">
              {/* Mode Switcher */}
              <div className="grid grid-cols-2 border-b border-[#0756A5]/12 bg-[#F7FAFD] p-1.5">
                <button
                  type="button"
                  onClick={() => setTab('paystack')}
                  className={`flex min-h-[44px] items-center justify-center gap-2 rounded-xl text-sm font-bold transition-colors ${
                    tab === 'paystack'
                      ? 'bg-[#0756A5] text-white shadow-xs'
                      : 'text-[#687586] hover:text-[#07346B]'
                  }`}
                >
                  <CreditCard className="h-4 w-4" />
                  Paystack Online
                </button>
                <button
                  type="button"
                  onClick={() => setTab('pledge')}
                  className={`flex min-h-[44px] items-center justify-center gap-2 rounded-xl text-sm font-bold transition-colors ${
                    tab === 'pledge'
                      ? 'bg-[#0756A5] text-white shadow-xs'
                      : 'text-[#687586] hover:text-[#07346B]'
                  }`}
                >
                  <Landmark className="h-4 w-4" />
                  Transfer Pledge
                </button>
              </div>

              <div className="p-6 sm:p-8">
                {/* Frequency + Currency Header */}
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="inline-flex rounded-lg border border-[#0756A5]/18 bg-[#F7FAFD] p-1">
                    <button
                      type="button"
                      onClick={() => setFrequency('one_time')}
                      className={`rounded-md px-3.5 py-1.5 text-xs font-bold transition-colors ${
                        frequency === 'one_time'
                          ? 'bg-white text-[#07346B] shadow-xs'
                          : 'text-[#687586] hover:text-[#07346B]'
                      }`}
                    >
                      One-Time Gift
                    </button>
                    <button
                      type="button"
                      onClick={() => setFrequency('monthly')}
                      className={`rounded-md px-3.5 py-1.5 text-xs font-bold transition-colors ${
                        frequency === 'monthly'
                          ? 'bg-white text-[#07346B] shadow-xs'
                          : 'text-[#687586] hover:text-[#07346B]'
                      }`}
                    >
                      Monthly Support
                    </button>
                  </div>

                  {tab === 'paystack' ? (
                    <div className="inline-flex rounded-lg border border-[#0756A5]/18 bg-[#F7FAFD] p-1">
                      {(['NGN', 'USD', 'GBP'] as DonationCurrency[]).map((code) => (
                        <button
                          key={code}
                          type="button"
                          onClick={() => handleCurrencyChange(code)}
                          className={`rounded-md px-3 py-1.5 text-xs font-bold transition-colors ${
                            currency === code
                              ? 'bg-[#07346B] text-white'
                              : 'text-[#687586] hover:text-[#07346B]'
                          }`}
                        >
                          {code}
                        </button>
                      ))}
                    </div>
                  ) : null}
                </div>

                {/* Cause Selector */}
                <div className="mt-5">
                  <label htmlFor="donate-cause" className="block text-xs font-semibold text-[#202B3C]">
                    Designate Your Gift
                  </label>
                  <select
                    id="donate-cause"
                    value={cause}
                    onChange={(e) => setCause(e.target.value)}
                    className="mt-1.5 w-full rounded-lg border border-[#0756A5]/20 bg-[#F7FAFD] px-3.5 py-2.5 text-sm font-medium text-[#07346B] focus:border-[#0756A5] focus:bg-white focus:outline-none"
                  >
                    {CAUSES.map((item) => (
                      <option key={item} value={item}>
                        {item}
                      </option>
                    ))}
                  </select>
                </div>

                {tab === 'paystack' ? (
                  <form onSubmit={handlePaystackCheckout} className="mt-6 space-y-5">
                    {/* Preset Impact Amounts */}
                    <div>
                      <span className="block text-xs font-semibold text-[#202B3C]">
                        Select Amount ({currCfg.label})
                      </span>
                      <div className="mt-2 grid grid-cols-2 gap-2.5 sm:grid-cols-3">
                        {currCfg.presets.map((preset) => {
                          const isSelected = !customAmount.trim() && selectedAmount === preset.amount;
                          return (
                            <button
                              key={preset.amount}
                              type="button"
                              onClick={() => {
                                setSelectedAmount(preset.amount);
                                setCustomAmount('');
                              }}
                              className={`flex flex-col items-start rounded-xl border px-3.5 py-3 text-left transition-colors ${
                                isSelected
                                  ? 'border-[#0756A5] bg-[#EAF4FF] text-[#07346B]'
                                  : 'border-[#0756A5]/15 bg-[#F7FAFD] text-[#202B3C] hover:border-[#0756A5]/40'
                              }`}
                            >
                              <span className="font-display text-base font-bold tabular-nums">
                                {currCfg.symbol}
                                {preset.amount.toLocaleString()}
                              </span>
                              <span className="mt-0.5 text-[11px] leading-snug text-[#687586]">
                                {preset.impact}
                              </span>
                            </button>
                          );
                        })}

                        {/* Custom Amount Card */}
                        <div
                          className={`flex flex-col justify-center rounded-xl border px-3.5 py-2.5 ${
                            customAmount.trim()
                              ? 'border-[#0756A5] bg-[#EAF4FF]/60'
                              : 'border-[#0756A5]/15 bg-white'
                          }`}
                        >
                          <label htmlFor="custom-amount" className="text-[11px] font-semibold text-[#687586]">
                            Custom ({currCfg.symbol})
                          </label>
                          <input
                            id="custom-amount"
                            type="number"
                            min={currCfg.minAmount}
                            step="any"
                            value={customAmount}
                            onChange={(e) => setCustomAmount(e.target.value)}
                            placeholder="Other amount"
                            className="mt-0.5 w-full bg-transparent font-display text-base font-bold text-[#07346B] placeholder:text-sm placeholder:font-normal placeholder:text-[#687586]/70 focus:outline-none tabular-nums"
                          />
                        </div>
                      </div>
                    </div>

                    {/* Donor Information */}
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                      <div>
                        <label htmlFor="ps-name" className="block text-xs font-semibold text-[#202B3C]">
                          Full Name <span className="text-[#DC2626]">*</span>
                        </label>
                        <input
                          id="ps-name"
                          required
                          value={donorName}
                          onChange={(e) => setDonorName(e.target.value)}
                          placeholder="Your full name"
                          className="mt-1.5 w-full rounded-lg border border-[#0756A5]/20 bg-[#F7FAFD] px-3.5 py-2.5 text-sm focus:border-[#0756A5] focus:bg-white focus:outline-none"
                        />
                      </div>
                      <div>
                        <label htmlFor="ps-email" className="block text-xs font-semibold text-[#202B3C]">
                          Email for Receipt <span className="text-[#DC2626]">*</span>
                        </label>
                        <input
                          id="ps-email"
                          type="email"
                          required
                          value={donorEmail}
                          onChange={(e) => setDonorEmail(e.target.value)}
                          placeholder="you@example.com"
                          className="mt-1.5 w-full rounded-lg border border-[#0756A5]/20 bg-[#F7FAFD] px-3.5 py-2.5 text-sm focus:border-[#0756A5] focus:bg-white focus:outline-none"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                      <div>
                        <label htmlFor="ps-phone" className="block text-xs font-semibold text-[#202B3C]">
                          Phone / WhatsApp (Optional)
                        </label>
                        <input
                          id="ps-phone"
                          value={donorPhone}
                          onChange={(e) => setDonorPhone(e.target.value)}
                          placeholder="+234 ..."
                          className="mt-1.5 w-full rounded-lg border border-[#0756A5]/20 bg-[#F7FAFD] px-3.5 py-2.5 text-sm focus:border-[#0756A5] focus:bg-white focus:outline-none"
                        />
                      </div>
                      <div>
                        <label htmlFor="ps-dedication" className="block text-xs font-semibold text-[#202B3C]">
                          Dedication / Note (Optional)
                        </label>
                        <input
                          id="ps-dedication"
                          value={dedication}
                          onChange={(e) => setDedication(e.target.value)}
                          placeholder="e.g., Sadaqah Jariyah in honor of..."
                          className="mt-1.5 w-full rounded-lg border border-[#0756A5]/20 bg-[#F7FAFD] px-3.5 py-2.5 text-sm focus:border-[#0756A5] focus:bg-white focus:outline-none"
                        />
                      </div>
                    </div>

                    {paystackError ? (
                      <div className="rounded-xl border border-[#DC2626]/25 bg-[#FEF2F2] p-3.5 text-xs leading-relaxed text-[#991B1B]">
                        {paystackError}
                      </div>
                    ) : null}

                    <button
                      type="submit"
                      disabled={paystackLoading}
                      className="flex min-h-[52px] w-full items-center justify-center gap-2.5 rounded-xl bg-[#00C3F7] px-6 py-3.5 text-sm font-bold text-[#011B33] shadow-sm transition-colors hover:bg-[#01B0E0] disabled:opacity-60"
                    >
                      {paystackLoading ? (
                        <>
                          <Loader2 className="h-4 w-4 animate-spin" />
                          Connecting to Paystack...
                        </>
                      ) : (
                        <>
                          <Lock className="h-4 w-4" />
                          <span>
                            Donate {formattedCtaAmount ? `${formattedCtaAmount} ` : ''}
                            {frequency === 'monthly' ? 'Monthly ' : ''}with Paystack
                          </span>
                          <ArrowRight className="h-4 w-4" />
                        </>
                      )}
                    </button>

                    <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#687586]">
                      <span className="inline-flex items-center gap-1.5">
                        <ShieldCheck className="h-3.5 w-3.5 text-[#059669]" />
                        Visa · Mastercard · Verve · Bank Transfer · USSD · Apple Pay
                      </span>
                      {directPaystackLink ? (
                        <a
                          href={directPaystackLink}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="font-semibold text-[#0756A5] hover:underline"
                        >
                          Quick Paystack Link →
                        </a>
                      ) : null}
                    </div>
                  </form>
                ) : pledgeSubmitted ? (
                  <div className="mt-6 rounded-xl border border-[#0756A5]/20 bg-[#EAF4FF]/60 p-8 text-center">
                    <CheckCircle2 className="mx-auto h-10 w-10 text-[#0756A5]" strokeWidth={1.7} />
                    <h3 className="mt-3 font-display text-lg font-bold text-[#07346B]">
                      Thank You for Your Generosity
                    </h3>
                    <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-[#202B3C]/85">
                      Your donation pledge has been recorded securely in the CQRN Secretariat inbox. Our team will reach out using the contact details you provided.
                    </p>
                    <button
                      type="button"
                      onClick={() => setPledgeSubmitted(false)}
                      className="mt-5 inline-flex items-center justify-center rounded-lg border border-[#0756A5]/25 bg-white px-4 py-2 text-xs font-semibold text-[#07346B] hover:bg-[#F7FAFD]"
                    >
                      Submit Another Pledge
                    </button>
                  </div>
                ) : (
                  <form onSubmit={handlePledgeSubmit} className="mt-6 space-y-4">
                    <div className="hidden" aria-hidden="true">
                      <label htmlFor="donate-website">Website</label>
                      <input
                        id="donate-website"
                        type="text"
                        tabIndex={-1}
                        autoComplete="off"
                        value={website}
                        onChange={(e) => setWebsite(e.target.value)}
                      />
                    </div>

                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                      <div>
                        <label htmlFor="donor-name" className="block text-xs font-semibold text-[#202B3C]">
                          Full Name <span className="text-[#DC2626]">*</span>
                        </label>
                        <input
                          id="donor-name"
                          required
                          value={pledgeName}
                          onChange={(e) => setPledgeName(e.target.value)}
                          placeholder="Your full name"
                          className="mt-1.5 w-full rounded-lg border border-[#0756A5]/20 bg-[#F7FAFD] px-3.5 py-2.5 text-sm focus:border-[#0756A5] focus:bg-white focus:outline-none"
                        />
                      </div>
                      <div>
                        <label htmlFor="donor-email" className="block text-xs font-semibold text-[#202B3C]">
                          Email Address <span className="text-[#DC2626]">*</span>
                        </label>
                        <input
                          id="donor-email"
                          type="email"
                          required
                          value={pledgeEmail}
                          onChange={(e) => setPledgeEmail(e.target.value)}
                          placeholder="you@example.com"
                          className="mt-1.5 w-full rounded-lg border border-[#0756A5]/20 bg-[#F7FAFD] px-3.5 py-2.5 text-sm focus:border-[#0756A5] focus:bg-white focus:outline-none"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                      <div>
                        <label htmlFor="donor-phone" className="block text-xs font-semibold text-[#202B3C]">
                          Phone / WhatsApp
                        </label>
                        <input
                          id="donor-phone"
                          value={pledgePhone}
                          onChange={(e) => setPledgePhone(e.target.value)}
                          placeholder="+234 ..."
                          className="mt-1.5 w-full rounded-lg border border-[#0756A5]/20 bg-[#F7FAFD] px-3.5 py-2.5 text-sm focus:border-[#0756A5] focus:bg-white focus:outline-none"
                        />
                      </div>
                      <div>
                        <label htmlFor="donor-amount" className="block text-xs font-semibold text-[#202B3C]">
                          Intended Amount
                        </label>
                        <input
                          id="donor-amount"
                          value={pledgeAmount}
                          onChange={(e) => setPledgeAmount(e.target.value)}
                          placeholder="e.g., ₦50,000 or $100"
                          className="mt-1.5 w-full rounded-lg border border-[#0756A5]/20 bg-[#F7FAFD] px-3.5 py-2.5 text-sm focus:border-[#0756A5] focus:bg-white focus:outline-none"
                        />
                      </div>
                    </div>

                    <div>
                      <label htmlFor="donor-notes" className="block text-xs font-semibold text-[#202B3C]">
                        Transfer Reference or Message
                      </label>
                      <textarea
                        id="donor-notes"
                        rows={4}
                        value={pledgeNotes}
                        onChange={(e) => setPledgeNotes(e.target.value)}
                        placeholder="Include any questions, dedication note, or bank transfer reference for confirmation."
                        className="mt-1.5 w-full rounded-lg border border-[#0756A5]/20 bg-[#F7FAFD] px-3.5 py-2.5 text-sm focus:border-[#0756A5] focus:bg-white focus:outline-none"
                      />
                    </div>

                    <button
                      type="submit"
                      disabled={submittingPledge}
                      className="inline-flex min-h-[46px] w-full items-center justify-center rounded-lg bg-[#0756A5] px-6 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#07346B] disabled:opacity-60 sm:w-auto"
                    >
                      {submittingPledge ? 'Submitting Pledge...' : 'Submit Donation Pledge'}
                    </button>
                  </form>
                )}
              </div>
            </div>
          </div>

          {/* Right Column: Official Bank Details & Accountability */}
          <div id="bank-details" className="scroll-mt-24 lg:col-span-5 space-y-6">
            <div className="rounded-2xl border border-[#0756A5]/15 bg-white p-7 sm:p-8 shadow-xs">
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-[#EAF4FF] text-[#0756A5]">
                  <Landmark className="h-5 w-5" strokeWidth={1.8} />
                </div>
                <div>
                  <p className="text-xs font-semibold text-[#0756A5]">Direct Transfer</p>
                  <h2 className="font-display text-xl font-bold text-[#07346B]">
                    Official Bank Account Details
                  </h2>
                </div>
              </div>

              {hasBankDetails ? (
                <dl className="mt-6 space-y-3.5 text-sm">
                  <div className="rounded-lg border border-[#0756A5]/10 bg-[#F7FAFD] p-3.5">
                    <dt className="text-[11px] font-medium text-[#687586]">Bank Name</dt>
                    <dd className="mt-0.5 font-display font-bold text-[#07346B]">
                      {donation?.bankName}
                    </dd>
                  </div>
                  <div className="rounded-lg border border-[#0756A5]/10 bg-[#F7FAFD] p-3.5">
                    <dt className="text-[11px] font-medium text-[#687586]">Account Name</dt>
                    <dd className="mt-0.5 font-semibold text-[#202B3C]">
                      {donation?.accountName || 'Centre for Qur’anic Reciters, Nigeria'}
                    </dd>
                  </div>
                  <div className="flex items-center justify-between gap-3 rounded-lg border border-[#0756A5]/20 bg-[#EAF4FF]/60 p-3.5">
                    <div>
                      <dt className="text-[11px] font-medium text-[#0756A5]">
                        Account Number ({donation?.currency || 'NGN'})
                      </dt>
                      <dd className="mt-0.5 font-mono text-lg font-bold tracking-wide text-[#07346B] tabular-nums">
                        {donation?.accountNumber}
                      </dd>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleCopy('Account number', donation?.accountNumber || '')}
                      className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[#0756A5]/25 bg-white px-3 text-xs font-semibold text-[#07346B] hover:bg-[#0756A5] hover:text-white transition-colors"
                    >
                      {copiedField === 'Account number' ? (
                        <Check className="h-3.5 w-3.5" />
                      ) : (
                        <Copy className="h-3.5 w-3.5" />
                      )}
                      {copiedField === 'Account number' ? 'Copied' : 'Copy'}
                    </button>
                  </div>
                  {donation?.sortCodeOrSwift ? (
                    <div className="rounded-lg border border-[#0756A5]/10 bg-[#F7FAFD] p-3.5">
                      <dt className="text-[11px] font-medium text-[#687586]">
                        Sort Code / SWIFT / IBAN
                      </dt>
                      <dd className="mt-0.5 font-mono font-semibold text-[#202B3C] tabular-nums">
                        {donation.sortCodeOrSwift}
                      </dd>
                    </div>
                  ) : null}
                </dl>
              ) : (
                <div className="mt-6 rounded-xl border border-[#0756A5]/15 bg-[#F7FAFD] p-5">
                  <div className="flex items-start gap-3">
                    <ShieldCheck className="h-5 w-5 shrink-0 mt-0.5 text-[#0756A5]" />
                    <div className="text-sm leading-relaxed text-[#687586]">
                      <p className="font-semibold text-[#07346B]">
                        Verified Bank Details Pending Publication
                      </p>
                      <p className="mt-1.5">
                        For donor safety, CQRN only displays official institutional account details entered and verified in the Administrator Dashboard (Page Management → Donation &amp; Official Bank Details).
                      </p>
                    </div>
                  </div>
                </div>
              )}

              {donation?.instructions ? (
                <p className="mt-5 text-xs leading-relaxed text-[#687586]">
                  {donation.instructions}
                </p>
              ) : null}
            </div>

            <div className="rounded-2xl border border-[#0756A5]/12 bg-white p-6 text-xs leading-relaxed text-[#687586]">
              <p className="font-display text-sm font-bold text-[#07346B]">
                Transparency &amp; Institutional Governance
              </p>
              <p className="mt-2">
                All funds entrusted to the Centre for Qur’anic Reciters, Nigeria are guided by our ten-member Board of Trustees and directed strictly toward Qur’anic education, Tsangaya reform, self-reliance, and humanitarian outreach.
              </p>
              <Link
                to="/board-of-trustees"
                className="mt-3 inline-flex items-center gap-1 font-semibold text-[#0756A5] hover:underline"
              >
                View Board of Trustees &amp; Certificates
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Four Impact Areas */}
      <section className="border-t border-[#0756A5]/10 bg-white">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold tracking-wider text-[#0756A5]">
              Where Your Support Goes
            </p>
            <h2 className="mt-2 font-display text-2xl font-bold tracking-tight text-[#07346B] sm:text-3xl">
              Official Impact Areas
            </h2>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {GIVING_AREAS.map((area) => {
              const Icon = area.icon;
              return (
                <div
                  key={area.title}
                  className="flex flex-col rounded-xl border border-[#0756A5]/12 bg-[#F7FAFD] p-6"
                >
                  <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-[#EAF4FF] text-[#0756A5]">
                    <Icon className="h-5 w-5" strokeWidth={1.8} />
                  </div>
                  <h3 className="mt-4 font-display text-base font-bold text-[#07346B]">
                    {area.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#687586]">
                    {area.description}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
}
