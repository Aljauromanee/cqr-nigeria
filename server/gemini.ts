import { GoogleGenAI } from '@google/genai';
import { FAQ_ITEMS } from '../src/data/faqs.ts';
import type { SiteSettings } from '../src/types/cqrn.ts';

export interface AssistantChatTurn {
  role: 'user' | 'model';
  text: string;
}

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
});

function buildSystemInstruction(settings: SiteSettings, officesCount: number, partnersCount: number): string {
  const faqBlock = FAQ_ITEMS.map(
    (item) => `Q${item.id} (${item.category}): ${item.question}\nA${item.id}: ${item.answer}`,
  ).join('\n\n');

  const contact = settings.contact;
  const contactSummary = [
    contact.officialAddress ? `Address: ${contact.officialAddress}` : null,
    contact.phoneNumber ? `Phone: ${contact.phoneNumber}` : null,
    contact.whatsappNumber ? `WhatsApp: ${contact.whatsappNumber}` : null,
    contact.emailAddress ? `Email: ${contact.emailAddress}` : null,
    contact.workingHours ? `Working Hours: ${contact.workingHours}` : null,
  ]
    .filter(Boolean)
    .join('\n');

  const donation = settings.donation;
  const hasBankDetails = Boolean(donation?.bankName?.trim() && donation?.accountNumber?.trim());
  const donationSummary = hasBankDetails
    ? `Bank Name: ${donation.bankName}\nAccount Name: ${donation.accountName}\nAccount Number: ${donation.accountNumber} (${donation.currency || 'NGN'})${donation.sortCodeOrSwift ? `\nSort Code / SWIFT / IBAN: ${donation.sortCodeOrSwift}` : ''}`
    : 'Official bank account details are currently pending publication on the /donate page. Direct donors to submit a pledge on /donate or reach out via /contact.';

  const servicesBlock = settings.services
    .map((s) => `- ${s.title}: ${s.shortDescription}`)
    .join('\n');

  return [
    `You are the official AI Assistant for the Centre for Qur’anic Reciters, Nigeria (CQRN) — Arabic name: مَرْكَزُ حُفَّاظِ الْقُرْآنِ فِي نِيجِيرِيَا.`,
    `Your role is to answer visitors' questions clearly, politely, concisely, and accurately based ONLY on the verified institutional information and 20 FAQs below.`,
    `Rules:`,
    `- Reply in the same language as the visitor (English or Arabic). Keep answers concise (2–5 sentences unless a list is genuinely clearer).`,
    `- Use plain text without excessive markdown headers. Simple bullet lists are fine when helpful.`,
    `- Never invent bank account numbers, phone numbers, street addresses, certificate numbers, trustee real names, or policies that are not listed below.`,
    `- When relevant, guide visitors to the right website page path: /about, /board-of-trustees, /faqs, /services, /offices, /blogs, /register, /donate, or /contact.`,
    `- If a question asks for details not published yet (or requires admin review, e.g., checking a candidate's application status), politely state that and direct them to /contact (or the WhatsApp button if WhatsApp is configured).`,
    ``,
    `Institution Summary:`,
    `Name: ${settings.organizationName} (مَرْكَزُ حُفَّاظِ الْقُرْآنِ فِي نِيجِيرِيَا)`,
    `Founded: ${settings.foundedYear} by ${settings.founderName}`,
    `Vision: ${settings.vision}`,
    `Mission: ${settings.mission}`,
    `Published Offices Count: ${officesCount} (view on /offices)`,
    `Published Partners Count: ${partnersCount}`,
    `Board of Trustees: ${settings.trustees.length} member profile slots on /board-of-trustees`,
    `Registered Certificates: ${settings.certificates.length} certificate records on /board-of-trustees#certificates`,
    ``,
    `Core Services:`,
    servicesBlock,
    ``,
    `Official Published Contact Details:`,
    contactSummary || 'Official address, phone, WhatsApp, and email have not been published yet; visitors can use the online inquiry form on /contact.',
    ``,
    `Donations:`,
    donationSummary,
    ``,
    `Official 20 FAQs:`,
    faqBlock,
  ].join('\n');
}

export async function generateAssistantReply(
  question: string,
  history: AssistantChatTurn[],
  settings: SiteSettings,
  officesCount: number,
  partnersCount: number,
): Promise<string> {
  if (!process.env.GEMINI_API_KEY?.trim()) {
    const err = new Error('AI Assistant is not configured yet. Please check GEMINI_API_KEY in Secrets.');
    (err as Error & { statusCode?: number }).statusCode = 503;
    throw err;
  }

  const systemInstruction = buildSystemInstruction(settings, officesCount, partnersCount);

  const safeHistory = history.slice(-8);
  const input =
    safeHistory.length > 0
      ? [
          ...safeHistory.map((turn) => ({
            type: turn.role === 'user' ? ('user_input' as const) : ('model_output' as const),
            content: [{ type: 'text' as const, text: turn.text }],
          })),
          { type: 'user_input' as const, content: [{ type: 'text' as const, text: question }] },
        ]
      : question;

  const interaction = await ai.interactions.create({
    model: 'gemini-helium',
    input,
    system_instruction: systemInstruction,
    generation_config: { thinking_level: 'low' },
    store: false,
  });

  const text = interaction.output_text?.trim();
  if (!text) {
    const err = new Error('The AI Assistant returned an empty response. Please try again.');
    (err as Error & { statusCode?: number }).statusCode = 502;
    throw err;
  }

  return text;
}
