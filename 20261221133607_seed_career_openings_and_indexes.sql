insert into public.job_posts(title,description,is_published) values
('Sales Intern','Support lead research, initial outreach, follow-ups and sales coordination. Clear communication, reliability and willingness to learn are valued.',true),
('Canva Designer','Create and adapt social media creatives, presentations and simple brand assets using Canva. A portfolio or examples of design work are welcome.',true),
('Outreach & Email Writer','Prepare clear outreach messages and professional email drafts, organize prospect communication and support follow-up workflows. Strong written communication is important.',true);
create index if not exists career_applications_created_at_idx on public.career_applications(created_at desc);
create index if not exists portfolio_attempts_user_created_idx on public.portfolio_access_attempts(user_id,created_at desc);
create index if not exists enquiries_created_at_idx on public.enquiries(created_at desc);
