alter table public.enquiries
 add column if not exists whatsapp text,
 add column if not exists website_url text,
 add column if not exists preferred_contact text,
 add column if not exists preferred_time text,
 add column if not exists preferred_date_range text,
 add column if not exists additional_info text;
