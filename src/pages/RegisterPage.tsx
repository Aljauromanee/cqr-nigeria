import { useState } from 'react';
import type { FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, FileUp, Printer, Upload } from 'lucide-react';
import { usePageMeta, useSite } from '../context/SiteContext.tsx';
import { apiRequest, formatDate } from '../lib/api.ts';
import { NIGERIAN_STATES } from '../types/cqrn.ts';

interface ReceiptData {
  referenceNumber: string;
  fullName: string;
  stateOfOrigin: string;
  institutionName: string;
  submittedAt: string;
  status: string;
}

const MEMORIZATION_OPTIONS = [
  'Complete Qur’an Memorization (Hafiz / 60 Hizb)',
  'Partial Memorization (30–59 Hizb)',
  'Partial Memorization (10–29 Hizb)',
  'Beginner / Less than 10 Hizb',
  'Recitation & Tajwid Scholar / Learner',
];

export function RegisterPage() {
  const { toast, showPopup } = useSite();
  usePageMeta(
    'Candidate Registration | CQRN',
    'Register online as a candidate with the Centre for Qur’anic Reciters, Nigeria (CQRN).',
  );

  const [fullName, setFullName] = useState('');
  const [gender, setGender] = useState<'Male' | 'Female'>('Male');
  const [dateOfBirth, setDateOfBirth] = useState('');
  const [nationality, setNationality] = useState('Nigerian');
  const [stateOfOrigin, setStateOfOrigin] = useState('');
  const [lga, setLga] = useState('');
  const [residentialAddress, setResidentialAddress] = useState('');

  const [phoneNumber, setPhoneNumber] = useState('');
  const [email, setEmail] = useState('');
  const [guardianName, setGuardianName] = useState('');
  const [guardianPhone, setGuardianPhone] = useState('');

  const [institutionName, setInstitutionName] = useState('');
  const [institutionState, setInstitutionState] = useState('');
  const [teacherName, setTeacherName] = useState('');
  const [memorizationStatus, setMemorizationStatus] = useState(MEMORIZATION_OPTIONS[0]);
  const [yearsOfLearning, setYearsOfLearning] = useState('1');
  const [additionalInfo, setAdditionalInfo] = useState('');

  const [passportFile, setPassportFile] = useState<File | null>(null);
  const [supportingFile, setSupportingFile] = useState<File | null>(null);
  const [website, setWebsite] = useState(''); // honeypot

  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [receipt, setReceipt] = useState<ReceiptData | null>(null);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setErrorMsg(null);

    if (passportFile && !['image/jpeg', 'image/png', 'image/webp'].includes(passportFile.type)) {
      setErrorMsg('Passport photograph must be a JPG, PNG, or WebP image.');
      return;
    }
    if (passportFile && passportFile.size > 5 * 1024 * 1024) {
      setErrorMsg('Passport photograph must be 5 MB or smaller.');
      return;
    }
    if (
      supportingFile &&
      !['image/jpeg', 'image/png', 'image/webp', 'application/pdf'].includes(supportingFile.type)
    ) {
      setErrorMsg('Supporting document must be a PDF, JPG, PNG, or WebP file.');
      return;
    }
    if (supportingFile && supportingFile.size > 5 * 1024 * 1024) {
      setErrorMsg('Supporting document must be 5 MB or smaller.');
      return;
    }

    const formData = new FormData();
    formData.append('fullName', fullName);
    formData.append('gender', gender);
    formData.append('dateOfBirth', dateOfBirth);
    formData.append('nationality', nationality);
    formData.append('stateOfOrigin', stateOfOrigin);
    formData.append('lga', lga);
    formData.append('residentialAddress', residentialAddress);
    formData.append('phoneNumber', phoneNumber);
    formData.append('email', email);
    formData.append('guardianName', guardianName);
    formData.append('guardianPhone', guardianPhone);
    formData.append('institutionName', institutionName);
    formData.append('institutionState', institutionState);
    formData.append('teacherName', teacherName);
    formData.append('memorizationStatus', memorizationStatus);
    formData.append('yearsOfLearning', yearsOfLearning);
    formData.append('additionalInfo', additionalInfo);
    formData.append('website', website);
    if (passportFile) formData.append('passportPhoto', passportFile);
    if (supportingFile) formData.append('supportingDoc', supportingFile);

    setSubmitting(true);
    try {
      const data = await apiRequest<ReceiptData>('/api/candidates', {
        method: 'POST',
        body: formData,
      });
      setReceipt(data);
      toast('Registration submitted successfully.', 'success');
      showPopup({
        type: 'success',
        title: 'Registration Confirmed',
        message: `Thank you, ${data.fullName}. Your application has been recorded and is now Pending review by CQRN administrators.`,
        reference: data.referenceNumber,
        referenceLabel: 'Candidate Reference Number',
        actionLabel: 'Print Slip',
        onAction: () => window.print(),
        closeLabel: 'View Summary',
      });
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Unable to submit registration.';
      setErrorMsg(msg);
      toast(msg, 'error');
      showPopup({
        type: 'error',
        title: 'Registration Not Submitted',
        message: msg,
      });
    } finally {
      setSubmitting(false);
    }
  }

  if (receipt) {
    return (
      <div className="bg-[#F7FAFD] py-14 sm:py-20">
        <div className="mx-auto max-w-2xl px-4 sm:px-6">
          <div className="rounded-2xl border border-[#0756A5]/15 bg-white p-8 sm:p-10">
            <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-[#EAF4FF] text-[#0756A5]">
              <CheckCircle2 className="h-6 w-6" />
            </div>
            <h1 className="mt-5 font-display text-2xl font-bold text-[#07346B] sm:text-3xl">
              Registration Submitted
            </h1>
            <p className="mt-2 text-sm leading-relaxed text-[#687586]">
              Thank you for registering with the Centre for Qur’anic Reciters, Nigeria (CQRN). Please keep your unique reference number for future correspondence.
            </p>

            <dl className="mt-7 divide-y divide-[#0756A5]/12 rounded-xl border border-[#0756A5]/15 bg-[#F7FAFD] px-6 text-sm">
              <div className="flex items-center justify-between gap-4 py-4">
                <dt className="text-[#687586]">Reference Number</dt>
                <dd className="font-mono text-base font-semibold text-[#07346B] tabular-nums">
                  {receipt.referenceNumber}
                </dd>
              </div>
              <div className="flex items-center justify-between gap-4 py-3.5">
                <dt className="text-[#687586]">Full Name</dt>
                <dd className="font-semibold text-[#202B3C]">{receipt.fullName}</dd>
              </div>
              <div className="flex items-center justify-between gap-4 py-3.5">
                <dt className="text-[#687586]">State of Origin</dt>
                <dd className="text-[#202B3C]">{receipt.stateOfOrigin}</dd>
              </div>
              <div className="flex items-center justify-between gap-4 py-3.5">
                <dt className="text-[#687586]">Institution</dt>
                <dd className="text-right text-[#202B3C]">{receipt.institutionName}</dd>
              </div>
              <div className="flex items-center justify-between gap-4 py-3.5">
                <dt className="text-[#687586]">Submitted Date</dt>
                <dd className="text-[#202B3C]">{formatDate(receipt.submittedAt)}</dd>
              </div>
              <div className="flex items-center justify-between gap-4 py-3.5">
                <dt className="text-[#687586]">Application Status</dt>
                <dd className="font-semibold text-[#0756A5]">{receipt.status}</dd>
              </div>
            </dl>

            <div className="mt-8 flex flex-wrap items-center gap-3 no-print">
              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-[#0756A5] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#07346B]"
              >
                <Printer className="h-4 w-4" />
                Print Confirmation Slip
              </button>
              <Link
                to="/"
                className="inline-flex min-h-[44px] items-center rounded-lg border border-[#0756A5]/25 px-5 py-2.5 text-sm font-semibold text-[#07346B] hover:bg-[#EAF4FF]"
              >
                Return Home
              </Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div>
      {/* Header */}
      <section className="bg-[#07346B] text-white cqrn-lattice-dark">
        <div className="mx-auto max-w-4xl px-4 py-14 sm:px-6 lg:px-8">
          <p className="text-xs font-semibold tracking-wider text-[#EAF4FF]/80">
            Online Application
          </p>
          <h1 className="mt-3 font-display text-3xl font-bold tracking-tight sm:text-4xl">
            Candidate Registration
          </h1>
          <p className="mt-3 max-w-2xl text-base leading-relaxed text-[#EAF4FF]/85">
            Complete the form below with accurate personal, contact, and Qur’anic education details. No online payment is required for this registration.
          </p>
        </div>
      </section>

      <section className="bg-[#F7FAFD] py-12 sm:py-16">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
          {errorMsg ? (
            <div className="mb-6 rounded-xl border border-[#DC2626]/30 bg-[#FEF2F2] p-4 text-sm text-[#7F1D1D]">
              {errorMsg}
            </div>
          ) : null}

          <form onSubmit={handleSubmit} className="space-y-8">
            <div className="hidden" aria-hidden="true">
              <label htmlFor="reg-website">Website</label>
              <input
                id="reg-website"
                name="website"
                value={website}
                onChange={(e) => setWebsite(e.target.value)}
                tabIndex={-1}
                autoComplete="off"
              />
            </div>

            {/* 1. Personal Information */}
            <section className="rounded-xl border border-[#0756A5]/12 bg-white p-6 sm:p-8">
              <h2 className="font-display text-lg font-bold text-[#07346B]">
                1. Personal Information
              </h2>
              <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <label htmlFor="reg-fullname" className="block text-sm font-semibold text-[#202B3C]">
                    Full Name <span className="text-[#DC2626]">*</span>
                  </label>
                  <input
                    id="reg-fullname"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Surname, First Name, Other Name"
                    className="mt-1.5 w-full rounded-lg border border-[#0756A5]/20 bg-[#F7FAFD] px-3.5 py-2.5 text-sm focus:border-[#0756A5] focus:bg-white focus:outline-none"
                  />
                </div>

                <div>
                  <label htmlFor="reg-gender" className="block text-sm font-semibold text-[#202B3C]">
                    Gender <span className="text-[#DC2626]">*</span>
                  </label>
                  <select
                    id="reg-gender"
                    required
                    value={gender}
                    onChange={(e) => setGender(e.target.value as 'Male' | 'Female')}
                    className="mt-1.5 w-full rounded-lg border border-[#0756A5]/20 bg-[#F7FAFD] px-3.5 py-2.5 text-sm focus:border-[#0756A5] focus:bg-white focus:outline-none"
                  >
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                  </select>
                </div>

                <div>
                  <label htmlFor="reg-dob" className="block text-sm font-semibold text-[#202B3C]">
                    Date of Birth <span className="text-[#DC2626]">*</span>
                  </label>
                  <input
                    id="reg-dob"
                    type="date"
                    required
                    value={dateOfBirth}
                    onChange={(e) => setDateOfBirth(e.target.value)}
                    className="mt-1.5 w-full rounded-lg border border-[#0756A5]/20 bg-[#F7FAFD] px-3.5 py-2.5 text-sm focus:border-[#0756A5] focus:bg-white focus:outline-none"
                  />
                </div>

                <div>
                  <label htmlFor="reg-nationality" className="block text-sm font-semibold text-[#202B3C]">
                    Nationality <span className="text-[#DC2626]">*</span>
                  </label>
                  <input
                    id="reg-nationality"
                    required
                    value={nationality}
                    onChange={(e) => setNationality(e.target.value)}
                    className="mt-1.5 w-full rounded-lg border border-[#0756A5]/20 bg-[#F7FAFD] px-3.5 py-2.5 text-sm focus:border-[#0756A5] focus:bg-white focus:outline-none"
                  />
                </div>

                <div>
                  <label htmlFor="reg-state" className="block text-sm font-semibold text-[#202B3C]">
                    State of Origin <span className="text-[#DC2626]">*</span>
                  </label>
                  <select
                    id="reg-state"
                    required
                    value={stateOfOrigin}
                    onChange={(e) => setStateOfOrigin(e.target.value)}
                    className="mt-1.5 w-full rounded-lg border border-[#0756A5]/20 bg-[#F7FAFD] px-3.5 py-2.5 text-sm focus:border-[#0756A5] focus:bg-white focus:outline-none"
                  >
                    <option value="">Select state...</option>
                    {NIGERIAN_STATES.map((st) => (
                      <option key={st} value={st}>
                        {st}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor="reg-lga" className="block text-sm font-semibold text-[#202B3C]">
                    Local Government Area <span className="text-[#DC2626]">*</span>
                  </label>
                  <input
                    id="reg-lga"
                    required
                    value={lga}
                    onChange={(e) => setLga(e.target.value)}
                    placeholder="Enter LGA"
                    className="mt-1.5 w-full rounded-lg border border-[#0756A5]/20 bg-[#F7FAFD] px-3.5 py-2.5 text-sm focus:border-[#0756A5] focus:bg-white focus:outline-none"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label htmlFor="reg-address" className="block text-sm font-semibold text-[#202B3C]">
                    Residential Address <span className="text-[#DC2626]">*</span>
                  </label>
                  <input
                    id="reg-address"
                    required
                    value={residentialAddress}
                    onChange={(e) => setResidentialAddress(e.target.value)}
                    placeholder="Street, town/city, and state"
                    className="mt-1.5 w-full rounded-lg border border-[#0756A5]/20 bg-[#F7FAFD] px-3.5 py-2.5 text-sm focus:border-[#0756A5] focus:bg-white focus:outline-none"
                  />
                </div>
              </div>
            </section>

            {/* 2. Contact Information */}
            <section className="rounded-xl border border-[#0756A5]/12 bg-white p-6 sm:p-8">
              <h2 className="font-display text-lg font-bold text-[#07346B]">
                2. Contact Information
              </h2>
              <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2">
                <div>
                  <label htmlFor="reg-phone" className="block text-sm font-semibold text-[#202B3C]">
                    Phone Number <span className="text-[#DC2626]">*</span>
                  </label>
                  <input
                    id="reg-phone"
                    type="tel"
                    required
                    value={phoneNumber}
                    onChange={(e) => setPhoneNumber(e.target.value)}
                    placeholder="+234 ..."
                    className="mt-1.5 w-full rounded-lg border border-[#0756A5]/20 bg-[#F7FAFD] px-3.5 py-2.5 text-sm focus:border-[#0756A5] focus:bg-white focus:outline-none"
                  />
                </div>
                <div>
                  <label htmlFor="reg-email" className="block text-sm font-semibold text-[#202B3C]">
                    Email Address <span className="text-[#DC2626]">*</span>
                  </label>
                  <input
                    id="reg-email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="name@example.com"
                    className="mt-1.5 w-full rounded-lg border border-[#0756A5]/20 bg-[#F7FAFD] px-3.5 py-2.5 text-sm focus:border-[#0756A5] focus:bg-white focus:outline-none"
                  />
                </div>
                <div>
                  <label htmlFor="reg-guardian-name" className="block text-sm font-semibold text-[#202B3C]">
                    Parent / Guardian Name <span className="text-xs font-normal text-[#687586]">(where applicable)</span>
                  </label>
                  <input
                    id="reg-guardian-name"
                    value={guardianName}
                    onChange={(e) => setGuardianName(e.target.value)}
                    className="mt-1.5 w-full rounded-lg border border-[#0756A5]/20 bg-[#F7FAFD] px-3.5 py-2.5 text-sm focus:border-[#0756A5] focus:bg-white focus:outline-none"
                  />
                </div>
                <div>
                  <label htmlFor="reg-guardian-phone" className="block text-sm font-semibold text-[#202B3C]">
                    Parent / Guardian Phone <span className="text-xs font-normal text-[#687586]">(where applicable)</span>
                  </label>
                  <input
                    id="reg-guardian-phone"
                    type="tel"
                    value={guardianPhone}
                    onChange={(e) => setGuardianPhone(e.target.value)}
                    placeholder="+234 ..."
                    className="mt-1.5 w-full rounded-lg border border-[#0756A5]/20 bg-[#F7FAFD] px-3.5 py-2.5 text-sm focus:border-[#0756A5] focus:bg-white focus:outline-none"
                  />
                </div>
              </div>
            </section>

            {/* 3. Qur'anic Information */}
            <section className="rounded-xl border border-[#0756A5]/12 bg-white p-6 sm:p-8">
              <h2 className="font-display text-lg font-bold text-[#07346B]">
                3. Qur’anic Information
              </h2>
              <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <label htmlFor="reg-inst" className="block text-sm font-semibold text-[#202B3C]">
                    Name of Qur’anic School or Institution <span className="text-[#DC2626]">*</span>
                  </label>
                  <input
                    id="reg-inst"
                    required
                    value={institutionName}
                    onChange={(e) => setInstitutionName(e.target.value)}
                    className="mt-1.5 w-full rounded-lg border border-[#0756A5]/20 bg-[#F7FAFD] px-3.5 py-2.5 text-sm focus:border-[#0756A5] focus:bg-white focus:outline-none"
                  />
                </div>
                <div>
                  <label htmlFor="reg-inst-state" className="block text-sm font-semibold text-[#202B3C]">
                    State of Institution <span className="text-[#DC2626]">*</span>
                  </label>
                  <select
                    id="reg-inst-state"
                    required
                    value={institutionState}
                    onChange={(e) => setInstitutionState(e.target.value)}
                    className="mt-1.5 w-full rounded-lg border border-[#0756A5]/20 bg-[#F7FAFD] px-3.5 py-2.5 text-sm focus:border-[#0756A5] focus:bg-white focus:outline-none"
                  >
                    <option value="">Select state...</option>
                    {NIGERIAN_STATES.map((st) => (
                      <option key={st} value={st}>
                        {st}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label htmlFor="reg-teacher" className="block text-sm font-semibold text-[#202B3C]">
                    Teacher’s Name <span className="text-[#DC2626]">*</span>
                  </label>
                  <input
                    id="reg-teacher"
                    required
                    value={teacherName}
                    onChange={(e) => setTeacherName(e.target.value)}
                    className="mt-1.5 w-full rounded-lg border border-[#0756A5]/20 bg-[#F7FAFD] px-3.5 py-2.5 text-sm focus:border-[#0756A5] focus:bg-white focus:outline-none"
                  />
                </div>
                <div>
                  <label htmlFor="reg-mem" className="block text-sm font-semibold text-[#202B3C]">
                    Qur’an Memorization Status <span className="text-[#DC2626]">*</span>
                  </label>
                  <select
                    id="reg-mem"
                    required
                    value={memorizationStatus}
                    onChange={(e) => setMemorizationStatus(e.target.value)}
                    className="mt-1.5 w-full rounded-lg border border-[#0756A5]/20 bg-[#F7FAFD] px-3.5 py-2.5 text-sm focus:border-[#0756A5] focus:bg-white focus:outline-none"
                  >
                    {MEMORIZATION_OPTIONS.map((opt) => (
                      <option key={opt} value={opt}>
                        {opt}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label htmlFor="reg-years" className="block text-sm font-semibold text-[#202B3C]">
                    Years of Qur’anic Learning <span className="text-[#DC2626]">*</span>
                  </label>
                  <input
                    id="reg-years"
                    type="number"
                    min={0}
                    max={80}
                    required
                    value={yearsOfLearning}
                    onChange={(e) => setYearsOfLearning(e.target.value)}
                    className="mt-1.5 w-full rounded-lg border border-[#0756A5]/20 bg-[#F7FAFD] px-3.5 py-2.5 text-sm tabular-nums focus:border-[#0756A5] focus:bg-white focus:outline-none"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label htmlFor="reg-additional" className="block text-sm font-semibold text-[#202B3C]">
                    Additional Information <span className="text-xs font-normal text-[#687586]">(optional)</span>
                  </label>
                  <textarea
                    id="reg-additional"
                    rows={3}
                    value={additionalInfo}
                    onChange={(e) => setAdditionalInfo(e.target.value)}
                    placeholder="Any relevant notes about your Qur’anic education or background..."
                    className="mt-1.5 w-full rounded-lg border border-[#0756A5]/20 bg-[#F7FAFD] px-3.5 py-2.5 text-sm focus:border-[#0756A5] focus:bg-white focus:outline-none"
                  />
                </div>
              </div>
            </section>

            {/* 4. Supporting Documents */}
            <section className="rounded-xl border border-[#0756A5]/12 bg-white p-6 sm:p-8">
              <h2 className="font-display text-lg font-bold text-[#07346B]">
                4. Supporting Documents
              </h2>
              <p className="mt-1 text-xs text-[#687586]">
                Approved formats: JPG, PNG, WebP for passport photographs; PDF, JPG, PNG, WebP for supporting documents (maximum 5 MB per file).
              </p>

              <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2">
                <label className="flex cursor-pointer flex-col items-center justify-center rounded-xl border border-dashed border-[#0756A5]/30 bg-[#F7FAFD] p-6 text-center transition-colors hover:bg-[#EAF4FF]">
                  <Upload className="h-6 w-6 text-[#0756A5]" />
                  <span className="mt-2 text-sm font-semibold text-[#07346B]">
                    Passport Photograph
                  </span>
                  <span className="mt-1 text-xs text-[#687586]">
                    {passportFile ? passportFile.name : 'Click to choose JPG, PNG, or WebP'}
                  </span>
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    className="sr-only"
                    onChange={(e) => setPassportFile(e.target.files?.[0] || null)}
                  />
                </label>

                <label className="flex cursor-pointer flex-col items-center justify-center rounded-xl border border-dashed border-[#0756A5]/30 bg-[#F7FAFD] p-6 text-center transition-colors hover:bg-[#EAF4FF]">
                  <FileUp className="h-6 w-6 text-[#0756A5]" />
                  <span className="mt-2 text-sm font-semibold text-[#07346B]">
                    Supporting Document (optional)
                  </span>
                  <span className="mt-1 text-xs text-[#687586]">
                    {supportingFile ? supportingFile.name : 'Click to choose PDF or image'}
                  </span>
                  <input
                    type="file"
                    accept="application/pdf,image/jpeg,image/png,image/webp"
                    className="sr-only"
                    onChange={(e) => setSupportingFile(e.target.files?.[0] || null)}
                  />
                </label>
              </div>
            </section>

            <div className="flex flex-wrap items-center justify-between gap-4">
              <p className="text-xs text-[#687586]">
                By submitting, you confirm that all information provided is accurate and agree to the{' '}
                <Link to="/privacy" className="text-[#0756A5] hover:underline">
                  Privacy Policy
                </Link>
                .
              </p>
              <button
                type="submit"
                disabled={submitting}
                className="inline-flex min-h-[48px] items-center justify-center rounded-lg bg-[#0756A5] px-8 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#07346B] disabled:opacity-60"
              >
                {submitting ? 'Submitting Registration...' : 'Submit Registration'}
              </button>
            </div>
          </form>
        </div>
      </section>
    </div>
  );
}
