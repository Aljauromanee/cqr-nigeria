import { usePageMeta } from '../context/SiteContext.tsx';

export function PrivacyPolicyPage() {
  usePageMeta(
    'Privacy Policy | CQRN',
    'Privacy Policy describing how the Centre for Qur’anic Reciters, Nigeria (CQRN) collects and protects personal information.',
  );

  return (
    <div>
      <section className="bg-[#07346B] text-white cqrn-lattice-dark">
        <div className="mx-auto max-w-4xl px-4 py-14 sm:px-6 lg:px-8">
          <h1 className="font-display text-3xl font-bold tracking-tight sm:text-4xl">
            Privacy Policy
          </h1>
          <p className="mt-3 text-sm text-[#EAF4FF]/80">
            Centre for Qur’anic Reciters, Nigeria (CQRN)
          </p>
        </div>
      </section>

      <section className="bg-white">
        <div className="mx-auto max-w-4xl space-y-6 px-4 py-14 text-[15px] leading-relaxed text-[#202B3C]/90 sm:px-6 lg:px-8">
          <p>
            The Centre for Qur’anic Reciters, Nigeria (CQRN) respects the privacy of visitors, prospective candidates, parents, guardians, and institutional partners who use this website.
          </p>
          <h2 className="font-display text-xl font-bold text-[#07346B]">1. Information We Collect</h2>
          <p>
            We collect information you voluntarily provide when submitting a candidate registration, contact inquiry, or blog comment. This may include names, contact details, state of origin, educational institution details, and uploaded supporting documents.
          </p>
          <h2 className="font-display text-xl font-bold text-[#07346B]">2. How We Use Information</h2>
          <p>
            Submitted information is used solely to review candidate registrations, respond to institutional inquiries, moderate public comments, and coordinate CQRN educational and community initiatives. Visitor email addresses submitted with blog comments are never displayed publicly.
          </p>
          <h2 className="font-display text-xl font-bold text-[#07346B]">3. Data Protection &amp; Access</h2>
          <p>
            Candidate records and contact inquiries are restricted to authorized CQRN administrators. We apply access controls, password hashing, input validation, and file-type verification to safeguard stored information.
          </p>
          <h2 className="font-display text-xl font-bold text-[#07346B]">4. Requests and Corrections</h2>
          <p>
            To request correction or removal of your submitted personal records, please contact the Centre through the official Contact page.
          </p>
        </div>
      </section>
    </div>
  );
}

export function TermsPage() {
  usePageMeta(
    'Terms and Conditions | CQRN',
    'Terms and Conditions governing the use of the Centre for Qur’anic Reciters, Nigeria (CQRN) official website.',
  );

  return (
    <div>
      <section className="bg-[#07346B] text-white cqrn-lattice-dark">
        <div className="mx-auto max-w-4xl px-4 py-14 sm:px-6 lg:px-8">
          <h1 className="font-display text-3xl font-bold tracking-tight sm:text-4xl">
            Terms and Conditions
          </h1>
          <p className="mt-3 text-sm text-[#EAF4FF]/80">
            Centre for Qur’anic Reciters, Nigeria (CQRN)
          </p>
        </div>
      </section>

      <section className="bg-white">
        <div className="mx-auto max-w-4xl space-y-6 px-4 py-14 text-[15px] leading-relaxed text-[#202B3C]/90 sm:px-6 lg:px-8">
          <p>
            By accessing or using the official website of the Centre for Qur’anic Reciters, Nigeria (CQRN), you agree to abide by these Terms and Conditions.
          </p>
          <h2 className="font-display text-xl font-bold text-[#07346B]">1. Accurate Submissions</h2>
          <p>
            Candidates, parents, and guardians submitting registration forms agree to provide truthful, accurate, and complete information along with genuine supporting documents.
          </p>
          <h2 className="font-display text-xl font-bold text-[#07346B]">2. Community Comments</h2>
          <p>
            All comments submitted on CQRN blog publications are subject to moderation prior to public display. The Centre reserves the right to reject or remove inappropriate, abusive, or irrelevant submissions.
          </p>
          <h2 className="font-display text-xl font-bold text-[#07346B]">3. Institutional Content</h2>
          <p>
            Official articles, logos, photographs, and institutional publications displayed on this platform belong to CQRN or their respective authorized contributors and may not be misrepresented or reused without permission.
          </p>
          <h2 className="font-display text-xl font-bold text-[#07346B]">4. Updates to Terms</h2>
          <p>
            CQRN may update these terms periodically to reflect operational, legal, or institutional changes. Continued use of the website constitutes acceptance of the current terms.
          </p>
        </div>
      </section>
    </div>
  );
}
