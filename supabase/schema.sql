-- ============================================================================
-- Centre for Qur'anic Reciters, Nigeria (CQRN)
-- مَرْكَزُ حُفَّاظِ الْقُرْآنِ فِي نِيجِيرِيَا
-- Production PostgreSQL Schema for Supabase
-- ============================================================================
-- HOW TO USE:
-- 1. Create a Supabase project at https://supabase.com
-- 2. Open SQL Editor -> New Query
-- 3. Paste this entire script and click "Run"
-- 4. Copy your Project URL, anon key, and service_role key into your server
--    environment variables (SUPABASE_URL, SUPABASE_ANON_KEY,
--    SUPABASE_SERVICE_ROLE_KEY). Never expose SUPABASE_SERVICE_ROLE_KEY to
--    the browser.
-- ============================================================================

create extension if not exists "pgcrypto";

-- Helper trigger function for updated_at columns
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = timezone('utc', now());
  return new;
end;
$$;

-- ----------------------------------------------------------------------------
-- 1. Admin Profiles (linked to Supabase Auth users)
-- ----------------------------------------------------------------------------
create table if not exists public.admin_profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  email text not null unique,
  full_name text not null default 'CQRN Administrator',
  role text not null default 'admin' check (role in ('super_admin', 'admin', 'editor')),
  is_active boolean not null default true,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create or replace function public.is_cqrn_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.admin_profiles
    where id = auth.uid()
      and is_active = true
      and role in ('super_admin', 'admin', 'editor')
  );
$$;

drop trigger if exists trg_admin_profiles_updated_at on public.admin_profiles;
create trigger trg_admin_profiles_updated_at
  before update on public.admin_profiles
  for each row execute function public.set_updated_at();

-- ----------------------------------------------------------------------------
-- 2. Site Settings (single row id = 1)
-- ----------------------------------------------------------------------------
create table if not exists public.site_settings (
  id integer primary key default 1 check (id = 1),
  organization_name text not null default 'Centre for Qur’anic Reciters, Nigeria',
  arabic_name text not null default 'مَرْكَزُ حُفَّاظِ الْقُرْآنِ فِي نِيجِيرِيَا',
  short_name text not null default 'CQRN',
  tagline text not null default 'Official Institutional Website',
  logo_media_url text not null default '/assets/aistudio/cqr-nigeria-Logol__1__94b3514f.png',
  hero_headline text not null default '',
  hero_subheadline text not null default '',
  hero_media_url text not null default '/assets/aistudio/image_201b4f83.png',
  hero_media_type text not null default 'image',
  about_intro text not null default '',
  about_paragraphs jsonb not null default '[]'::jsonb,
  founded_year text not null default 'August 2008',
  founder_name text not null default 'Khalifa Sheikh Ishaq Rabiu',
  vision text not null default '',
  mission text not null default '',
  objectives jsonb not null default '[]'::jsonb,
  core_values jsonb not null default '[]'::jsonb,
  services jsonb not null default '[]'::jsonb,
  leadership jsonb not null default '[]'::jsonb,
  trustees jsonb not null default '[]'::jsonb,
  certificates jsonb not null default '[]'::jsonb,
  programs jsonb not null default '[]'::jsonb,
  contact jsonb not null default '{}'::jsonb,
  donation jsonb not null default '{}'::jsonb,
  footer_description text not null default '',
  copyright_text text not null default '© Centre for Qur’anic Reciters, Nigeria (CQRN). All rights reserved.',
  seo_title_suffix text not null default 'CQRN',
  seo_default_description text not null default '',
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

drop trigger if exists trg_site_settings_updated_at on public.site_settings;
create trigger trg_site_settings_updated_at
  before update on public.site_settings
  for each row execute function public.set_updated_at();

insert into public.site_settings (id, contact, donation)
values (
  1,
  jsonb_build_object(
    'officialAddress', 'Abuja, Nigeria',
    'phoneNumber', '+234 706 419 8432, +234 706 824 2559',
    'whatsappNumber', '+234 803 453 3918, +234 703 001 7777',
    'emailAddress', '',
    'workingHours', '',
    'googleMapsEmbedUrl', '',
    'socialLinks', jsonb_build_object(
      'facebook', '', 'x', '', 'instagram', '', 'tiktok', '', 'youtube', '', 'linkedin', ''
    )
  ),
  jsonb_build_object(
    'headline', 'Support Qur’anic Education and Sustainable Tsangaya Reform',
    'description', 'Your generous contributions support Qur’anic memorizers, structured Tsangaya learning reforms, agricultural self-reliance, enterprise development, and humanitarian welfare across underserved communities in Nigeria.',
    'bankName', '',
    'accountName', 'Centre for Qur’anic Reciters, Nigeria',
    'accountNumber', '',
    'sortCodeOrSwift', '',
    'currency', 'NGN (₦)',
    'paystackPaymentLink', '',
    'instructions', 'Please use your name and intended cause as your transfer narration.'
  )
)
on conflict (id) do nothing;

-- ----------------------------------------------------------------------------
-- 3. Candidate Registrations
-- ----------------------------------------------------------------------------
create table if not exists public.candidates (
  id uuid primary key default gen_random_uuid(),
  reference_number text not null unique,
  full_name text not null,
  gender text not null check (gender in ('Male', 'Female')),
  date_of_birth date not null,
  nationality text not null default 'Nigerian',
  state_of_origin text not null,
  lga text not null,
  residential_address text not null,
  phone_number text not null,
  email text not null,
  guardian_name text not null default '',
  guardian_phone text not null default '',
  institution_name text not null,
  institution_state text not null,
  teacher_name text not null,
  memorization_status text not null,
  years_of_learning integer not null default 1 check (years_of_learning >= 0 and years_of_learning <= 80),
  additional_info text not null default '',
  passport_photo_url text not null default '',
  supporting_doc_url text not null default '',
  supporting_doc_name text not null default '',
  status text not null default 'Pending' check (status in ('Pending', 'Approved', 'Rejected')),
  review_notes text not null default '',
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

-- Duplicate-prevention indexes
create unique index if not exists idx_candidates_unique_email_dob
  on public.candidates (lower(email), date_of_birth);
create unique index if not exists idx_candidates_unique_name_phone
  on public.candidates (lower(full_name), regexp_replace(phone_number, '[^0-9]', '', 'g'));
create index if not exists idx_candidates_status on public.candidates (status);
create index if not exists idx_candidates_created_at on public.candidates (created_at desc);

drop trigger if exists trg_candidates_updated_at on public.candidates;
create trigger trg_candidates_updated_at
  before update on public.candidates
  for each row execute function public.set_updated_at();

-- ----------------------------------------------------------------------------
-- 4. Blogs & Moderated Comments
-- ----------------------------------------------------------------------------
create table if not exists public.blogs (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  title text not null,
  excerpt text not null default '',
  content text not null,
  author_name text not null default 'CQRN Editorial Team',
  category text not null default 'News and Updates',
  featured_image_url text not null default '',
  status text not null default 'Draft' check (status in ('Draft', 'Published', 'Unpublished')),
  published_at timestamptz,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create index if not exists idx_blogs_status_published on public.blogs (status, published_at desc);

drop trigger if exists trg_blogs_updated_at on public.blogs;
create trigger trg_blogs_updated_at
  before update on public.blogs
  for each row execute function public.set_updated_at();

create table if not exists public.blog_comments (
  id uuid primary key default gen_random_uuid(),
  blog_id uuid not null references public.blogs (id) on delete cascade,
  parent_id uuid references public.blog_comments (id) on delete cascade,
  author_name text not null,
  author_email text not null,
  content text not null,
  status text not null default 'Pending' check (status in ('Pending', 'Approved', 'Rejected', 'Flagged')),
  admin_reply text not null default '',
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create index if not exists idx_comments_blog_status on public.blog_comments (blog_id, status);

drop trigger if exists trg_blog_comments_updated_at on public.blog_comments;
create trigger trg_blog_comments_updated_at
  before update on public.blog_comments
  for each row execute function public.set_updated_at();

-- Safe public view omitting private author_email
create or replace view public.public_blog_comments as
  select id, blog_id, parent_id, author_name, content, status, admin_reply, created_at, updated_at
  from public.blog_comments
  where status = 'Approved';

grant select on public.public_blog_comments to anon, authenticated;

-- ----------------------------------------------------------------------------
-- 5. Media Library
-- ----------------------------------------------------------------------------
create table if not exists public.media_items (
  id uuid primary key default gen_random_uuid(),
  filename text not null,
  url text not null,
  original_name text not null,
  mime_type text not null,
  type text not null check (type in ('image', 'video')),
  size_bytes bigint not null default 0,
  title text not null,
  description text not null default '',
  alt_text text not null default '',
  section text not null default 'general',
  published boolean not null default true,
  uploaded_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

drop trigger if exists trg_media_items_updated_at on public.media_items;
create trigger trg_media_items_updated_at
  before update on public.media_items
  for each row execute function public.set_updated_at();

-- ----------------------------------------------------------------------------
-- 6. Offices & Branches
-- ----------------------------------------------------------------------------
create table if not exists public.offices (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  office_type text not null check (office_type in ('International', 'National', 'State', 'National Headquarters', 'State Branch')),
  state text not null,
  address text not null,
  representative_name text not null default '',
  phone_number text not null default '',
  email text not null default '',
  activities_summary text not null default '',
  media_url text not null default '',
  published boolean not null default true,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

drop trigger if exists trg_offices_updated_at on public.offices;
create trigger trg_offices_updated_at
  before update on public.offices
  for each row execute function public.set_updated_at();

-- ----------------------------------------------------------------------------
-- 7. Partners & Stakeholders
-- ----------------------------------------------------------------------------
create table if not exists public.partners (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  category text not null,
  description text not null default '',
  logo_url text not null default '',
  website_url text not null default '',
  published boolean not null default true,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

drop trigger if exists trg_partners_updated_at on public.partners;
create trigger trg_partners_updated_at
  before update on public.partners
  for each row execute function public.set_updated_at();

-- ----------------------------------------------------------------------------
-- 8. Contact Messages & Donation Pledges
-- ----------------------------------------------------------------------------
create table if not exists public.contact_messages (
  id uuid primary key default gen_random_uuid(),
  full_name text not null,
  email text not null,
  phone_number text not null default '',
  subject text not null,
  message text not null,
  is_read boolean not null default false,
  created_at timestamptz not null default timezone('utc', now())
);

create index if not exists idx_contact_messages_created on public.contact_messages (created_at desc);

-- ----------------------------------------------------------------------------
-- 9. Online Donations (Paystack Transactions)
-- ----------------------------------------------------------------------------
create table if not exists public.donations (
  id uuid primary key default gen_random_uuid(),
  reference text not null unique,
  donor_name text not null,
  donor_email text not null,
  donor_phone text not null default '',
  cause text not null default 'General Institutional Support',
  frequency text not null default 'one_time' check (frequency in ('one_time', 'monthly')),
  amount_minor bigint not null check (amount_minor > 0), -- kobo / cents / pence
  currency text not null default 'NGN' check (currency in ('NGN', 'USD', 'GBP')),
  status text not null default 'pending' check (status in ('pending', 'success', 'failed', 'abandoned', 'link_redirect')),
  paystack_access_code text not null default '',
  paystack_channel text not null default '',
  dedication text not null default '',
  paid_at timestamptz,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create index if not exists idx_donations_status on public.donations (status);
create index if not exists idx_donations_created_at on public.donations (created_at desc);

drop trigger if exists trg_donations_updated_at on public.donations;
create trigger trg_donations_updated_at
  before update on public.donations
  for each row execute function public.set_updated_at();

-- ----------------------------------------------------------------------------
-- 10. Official 20 FAQs
-- ----------------------------------------------------------------------------
create table if not exists public.faqs (
  id integer primary key,
  category text not null,
  question text not null,
  answer text not null,
  published boolean not null default true,
  updated_at timestamptz not null default timezone('utc', now())
);

insert into public.faqs (id, category, question, answer) values
  (1, 'About & Mission', 'What is the Centre for Qur’anic Reciters, Nigeria (CQRN)?', 'The Centre for Qur’anic Reciters, Nigeria (مَرْكَزُ حُفَّاظِ الْقُرْآنِ فِي نِيجِيرِيَا) is an institutional platform established to unite memorizers of the Holy Qur’an and Qur’anic organizations across Nigeria, promote Qur’anic education and memorization, and strengthen Qur’anic institutions in contemporary society.'),
  (2, 'About & Mission', 'When was CQRN founded and who founded it?', 'CQRN was founded in August 2008 by Khalifa Sheikh Ishaq Rabiu with the vision of bringing Qur’anic reciters and organizations together under a single unified platform working toward shared educational, welfare, and institutional objectives.'),
  (3, 'About & Mission', 'What is CQRN’s official vision?', 'To become a leading institution in promoting, preserving, and advancing Qur’anic education and memorization through unity, innovation, and sustainable reforms that respond to the needs of modern society.'),
  (4, 'About & Mission', 'What is CQRN’s official mission?', 'To unite Qur’anic memorizers through Qur’anic sciences and organizations under one platform, promote Qur’anic education and memorization, and reform and strengthen the Tsangaya system through modern educational practices, institutional collaboration, improved welfare, and sustainable development.'),
  (5, 'About & Mission', 'Who does CQRN serve?', 'CQRN serves Qur’anic memorizers and reciters across Nigeria, Qur’anic schools and Tsangaya institutions, Islamic scholars and religious leaders, parents and guardians, government institutions, development and humanitarian agencies, state representatives, researchers, and members of the public interested in Qur’anic education.'),
  (6, 'Tsangaya & Services', 'How does CQRN support the reform of the Tsangaya system?', 'CQRN works to modernize and strengthen the Tsangaya system through structured learning, improved student and teacher welfare, institutional collaboration, and sustainable livelihood development—while directly addressing outdated practices, particularly the culture of street begging.'),
  (7, 'Tsangaya & Services', 'What are CQRN’s three official core service areas?', 'CQRN operates across three defined service areas: (1) Agriculture, (2) Trade and Enterprise Development, and (3) Humanitarian Initiatives. You can review full details on the Services page.'),
  (8, 'Tsangaya & Services', 'What does CQRN’s Agriculture service involve?', 'The Agriculture service promotes agricultural initiatives, practical self-reliance, food security, and sustainable livelihood opportunities within Qur’anic learning communities and Tsangaya institutions.'),
  (9, 'Tsangaya & Services', 'What is covered under Trade and Enterprise Development?', 'Trade and Enterprise Development encourages trade, entrepreneurship, practical skills development, and economic empowerment so that learners, reciters, and participating communities can build dignified and resilient livelihoods.'),
  (10, 'Tsangaya & Services', 'What do CQRN’s Humanitarian Initiatives provide?', 'Humanitarian Initiatives deliver welfare interventions, humanitarian support, and assistance to vulnerable individuals and underserved communities, with particular attention to improving conditions within the Tsangaya system.'),
  (11, 'Registration', 'How can a prospective candidate register online with CQRN?', 'Visit the Candidate Registration page by clicking "Register Now" in the navigation bar or on the homepage. Fill in the required personal, contact, and Qur’anic education details, attach approved supporting documents if needed, and submit the form.'),
  (12, 'Registration', 'Is there an online payment required to register as a candidate?', 'No. Candidate registration on this official website does not require online payment.'),
  (13, 'Registration', 'What information and documents should I prepare before registering?', 'Prepare your personal details (full name, gender, date of birth, nationality, state of origin, LGA, and residential address), contact details (phone, email, and parent/guardian contacts where applicable), Qur’anic school and teacher information, memorization status, years of learning, and optionally a passport photograph (JPG/PNG/WebP) and supporting document (PDF or image, max 5 MB each).'),
  (14, 'Registration', 'What happens after I submit my registration form?', 'After validation and submission, you will receive an instant confirmation screen displaying a unique reference number (format CQRN-YYYY-XXXXXX) that you can print for your records. Your application status starts as Pending and is reviewed by CQRN administrators.'),
  (15, 'Registration', 'Can I submit duplicate registrations with the same details?', 'The system prevents duplicate submissions matching the same email and date of birth or the same full name and phone number. If you need to correct a submitted registration, please reach out to CQRN through the Contact page.'),
  (16, 'Offices & Governance', 'Does CQRN operate state branches across Nigeria?', 'Yes. CQRN operates through its national and state-level structures to coordinate activities, strengthen membership, and advance Qur’anic education initiatives across communities. Only verified offices entered by the administrator appear on the Offices page.'),
  (17, 'Offices & Governance', 'Where can I view CQRN’s Board of Trustees and Registered Certificates?', 'Open "OUR PROFILE" in the top navigation bar and select "Board of Trustees". That page hosts both verified Board of Trustees member profiles and official Registered Certificates uploaded and published by the administrator.'),
  (18, 'Offices & Governance', 'Which types of organizations collaborate with CQRN as partners?', 'CQRN collaborates across six official categories: Government institutions, Qur’anic organizations, Religious institutions, Development agencies, Private-sector organizations, and Humanitarian partners. Only officially confirmed partner names and logos are displayed on the website.'),
  (19, 'Website & Contact', 'Why don’t comments I post on blog articles appear immediately?', 'To protect community standards and prevent spam, all visitor comments are reviewed by CQRN administrators before appearing publicly. Your submitted email address is kept private and is never displayed on the article page.'),
  (20, 'Website & Contact', 'How can I contact CQRN for inquiries, collaboration, or updates?', 'Visit the Contact page to view the Centre’s published official address, telephone, email, working hours, and social links, or send a message directly through the online inquiry form. Every submitted message is delivered directly to the CQRN Administrator Dashboard.')
on conflict (id) do nothing;

-- ============================================================================
-- ROW LEVEL SECURITY (RLS) POLICIES
-- ============================================================================

alter table public.admin_profiles enable row level security;
alter table public.site_settings enable row level security;
alter table public.candidates enable row level security;
alter table public.blogs enable row level security;
alter table public.blog_comments enable row level security;
alter table public.media_items enable row level security;
alter table public.offices enable row level security;
alter table public.partners enable row level security;
alter table public.contact_messages enable row level security;
alter table public.donations enable row level security;
alter table public.faqs enable row level security;

-- admin_profiles: only admins can read their profile or manage records
drop policy if exists "admin_profiles_select_self_or_admin" on public.admin_profiles;
create policy "admin_profiles_select_self_or_admin" on public.admin_profiles
  for select using (id = auth.uid() or public.is_cqrn_admin());

-- site_settings: public read, admin write
drop policy if exists "site_settings_public_read" on public.site_settings;
create policy "site_settings_public_read" on public.site_settings
  for select using (true);
drop policy if exists "site_settings_admin_write" on public.site_settings;
create policy "site_settings_admin_write" on public.site_settings
  for all using (public.is_cqrn_admin()) with check (public.is_cqrn_admin());

-- candidates: public insert (status forced Pending), admin read/update/delete
drop policy if exists "candidates_public_insert" on public.candidates;
create policy "candidates_public_insert" on public.candidates
  for insert with check (status = 'Pending');
drop policy if exists "candidates_admin_all" on public.candidates;
create policy "candidates_admin_all" on public.candidates
  for all using (public.is_cqrn_admin()) with check (public.is_cqrn_admin());

-- blogs: public read published, admin all
drop policy if exists "blogs_public_read" on public.blogs;
create policy "blogs_public_read" on public.blogs
  for select using (status = 'Published' or public.is_cqrn_admin());
drop policy if exists "blogs_admin_write" on public.blogs;
create policy "blogs_admin_write" on public.blogs
  for all using (public.is_cqrn_admin()) with check (public.is_cqrn_admin());

-- blog_comments: public insert (status forced Pending), admin read/manage
-- Note: Public reads approved comments via public_blog_comments view so author_email stays private.
drop policy if exists "blog_comments_public_insert" on public.blog_comments;
create policy "blog_comments_public_insert" on public.blog_comments
  for insert with check (status = 'Pending');
drop policy if exists "blog_comments_admin_all" on public.blog_comments;
create policy "blog_comments_admin_all" on public.blog_comments
  for all using (public.is_cqrn_admin()) with check (public.is_cqrn_admin());

-- media_items, offices, partners, faqs: public read published, admin all
drop policy if exists "media_public_read" on public.media_items;
create policy "media_public_read" on public.media_items
  for select using (published = true or public.is_cqrn_admin());
drop policy if exists "media_admin_write" on public.media_items;
create policy "media_admin_write" on public.media_items
  for all using (public.is_cqrn_admin()) with check (public.is_cqrn_admin());

drop policy if exists "offices_public_read" on public.offices;
create policy "offices_public_read" on public.offices
  for select using (published = true or public.is_cqrn_admin());
drop policy if exists "offices_admin_write" on public.offices;
create policy "offices_admin_write" on public.offices
  for all using (public.is_cqrn_admin()) with check (public.is_cqrn_admin());

drop policy if exists "partners_public_read" on public.partners;
create policy "partners_public_read" on public.partners
  for select using (published = true or public.is_cqrn_admin());
drop policy if exists "partners_admin_write" on public.partners;
create policy "partners_admin_write" on public.partners
  for all using (public.is_cqrn_admin()) with check (public.is_cqrn_admin());

drop policy if exists "faqs_public_read" on public.faqs;
create policy "faqs_public_read" on public.faqs
  for select using (published = true or public.is_cqrn_admin());
drop policy if exists "faqs_admin_write" on public.faqs;
create policy "faqs_admin_write" on public.faqs
  for all using (public.is_cqrn_admin()) with check (public.is_cqrn_admin());

-- contact_messages: public insert (is_read forced false), admin read/manage
drop policy if exists "contact_messages_public_insert" on public.contact_messages;
create policy "contact_messages_public_insert" on public.contact_messages
  for insert with check (is_read = false);
drop policy if exists "contact_messages_admin_all" on public.contact_messages;
create policy "contact_messages_admin_all" on public.contact_messages
  for all using (public.is_cqrn_admin()) with check (public.is_cqrn_admin());

-- donations: server-side service_role inserts/verifies; only admins can read/manage directly
drop policy if exists "donations_admin_all" on public.donations;
create policy "donations_admin_all" on public.donations
  for all using (public.is_cqrn_admin()) with check (public.is_cqrn_admin());
