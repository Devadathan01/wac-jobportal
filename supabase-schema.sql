-- WAC Job Portal — Supabase Database Schema
-- Run this in the Supabase SQL Editor to create all tables.

-- ─── Jobs ────────────────────────────────────────────
create table if not exists jobs (
  id uuid default gen_random_uuid() primary key,
  title text not null,
  company text not null,
  location text not null,
  type text not null check (type in ('Full-time', 'Part-time', 'Contract', 'Remote', 'Internship')),
  category text not null,
  salary text,
  description text not null,
  created_at timestamptz default now()
);

-- ─── Applications ────────────────────────────────────
create table if not exists applications (
  id uuid default gen_random_uuid() primary key,
  job_id uuid references jobs(id) on delete cascade,
  name text not null,
  email text not null,
  resume text not null,
  cover_letter text not null,
  created_at timestamptz default now()
);

-- ─── Admins ──────────────────────────────────────────
create table if not exists admins (
  id uuid default gen_random_uuid() primary key,
  username text unique not null,
  password text not null,
  created_at timestamptz default now()
);

-- Default admin (password stored as plain text for demo)
insert into admins (username, password)
values ('admin', '1234')
on conflict (username) do nothing;

-- ─── Saved Jobs ──────────────────────────────────────
create table if not exists saved_jobs (
  id uuid default gen_random_uuid() primary key,
  job_id uuid references jobs(id) on delete cascade,
  session_id text not null,
  created_at timestamptz default now(),
  unique(job_id, session_id)
);

-- ─── Newsletter ──────────────────────────────────────
create table if not exists newsletter (
  id uuid default gen_random_uuid() primary key,
  email text unique not null,
  created_at timestamptz default now()
);

-- ─── Seed Jobs (the 12 default listings) ─────────────
insert into jobs (title, company, location, type, category, salary, description, created_at) values
('Senior Frontend Developer', 'TechCorp Inc.', 'San Francisco, CA', 'Full-time', 'Engineering', '$120,000 - $160,000', 'We are looking for an experienced Frontend Developer to join our team. You will be responsible for building and maintaining our web applications using React, Next.js, and TypeScript. The ideal candidate has 5+ years of experience with modern frontend frameworks, strong CSS skills, and experience with state management solutions. You will work closely with our design and backend teams to deliver exceptional user experiences.', '2026-03-25'),
('Product Designer', 'DesignHub', 'New York, NY', 'Full-time', 'Design', '$100,000 - $140,000', 'Join our design team to create beautiful and intuitive user interfaces. You will lead design projects from concept to implementation, working with product managers and engineers. We need someone with strong Figma skills, experience with design systems, and a portfolio demonstrating user-centered design thinking. Experience with motion design is a plus.', '2026-03-24'),
('Backend Engineer', 'DataFlow Systems', 'Austin, TX', 'Full-time', 'Engineering', '$130,000 - $170,000', 'Build scalable backend services using Node.js, Python, and cloud technologies. You will design and implement APIs, work with databases, and ensure our systems handle millions of requests per day. Strong experience with AWS/GCP, Docker, and microservices architecture is required. Knowledge of message queues and event-driven architectures is preferred.', '2026-03-23'),
('Marketing Manager', 'GrowthLab', 'Remote', 'Remote', 'Marketing', '$90,000 - $120,000', 'Lead our marketing initiatives and drive growth across all channels. You will manage campaigns, analyze performance metrics, and develop strategies to increase brand awareness and user acquisition. Experience with B2B SaaS marketing, content strategy, and marketing automation tools is essential. You will manage a team of 3 marketing specialists.', '2026-03-22'),
('DevOps Engineer', 'CloudNine', 'Seattle, WA', 'Full-time', 'Engineering', '$140,000 - $180,000', 'Manage and optimize our cloud infrastructure and CI/CD pipelines. You will work with Kubernetes, Terraform, and monitoring tools to ensure 99.99% uptime. Experience with multi-cloud environments, infrastructure as code, and security best practices is required. You will also mentor junior engineers on DevOps practices.', '2026-03-21'),
('UX Researcher', 'UserFirst', 'Chicago, IL', 'Contract', 'Design', '$85,000 - $110,000', 'Conduct user research to inform product decisions and improve user experiences. You will plan and execute usability studies, interviews, and surveys. Strong analytical skills and experience with research tools like Maze, Hotjar, and UserTesting are required. You should be comfortable presenting findings to stakeholders and translating insights into actionable recommendations.', '2026-03-20'),
('Data Analyst', 'InsightCo', 'Boston, MA', 'Full-time', 'Data', '$80,000 - $110,000', 'Analyze large datasets to extract insights and support business decisions. Proficiency in SQL, Python, and visualization tools like Tableau is required. You will work with cross-functional teams to define KPIs, build dashboards, and deliver data-driven recommendations. Experience with A/B testing and statistical analysis is preferred.', '2026-03-19'),
('Mobile Developer', 'AppWorks', 'Denver, CO', 'Full-time', 'Engineering', '$110,000 - $150,000', 'Build cross-platform mobile applications using React Native. You will develop new features, fix bugs, and optimize performance for both iOS and Android. Strong JavaScript/TypeScript skills and experience publishing apps to app stores is required. Knowledge of native modules and platform-specific optimizations is a plus.', '2026-03-18'),
('Content Writer', 'WordSmith Media', 'Remote', 'Part-time', 'Marketing', '$40,000 - $60,000', 'Create engaging content for our blog, social media, and marketing materials. You should have excellent writing skills, SEO knowledge, and experience with content management systems. Familiarity with the tech industry and ability to explain complex topics in simple terms is essential. Portfolio of published work required.', '2026-03-17'),
('QA Engineer', 'QualityFirst', 'Portland, OR', 'Full-time', 'Engineering', '$90,000 - $120,000', 'Ensure software quality through manual and automated testing. You will write test plans, create automation frameworks, and work closely with developers to identify and resolve issues. Experience with Cypress, Playwright, or Selenium is required. Knowledge of API testing and performance testing is a plus.', '2026-03-16'),
('Project Manager', 'AgileWorks', 'Miami, FL', 'Full-time', 'Management', '$95,000 - $130,000', 'Lead cross-functional teams to deliver software projects on time and within budget. You will manage sprints, facilitate ceremonies, and remove blockers. PMP or Scrum Master certification preferred. Experience with Jira, Confluence, and agile methodologies is required. Strong communication and stakeholder management skills are essential.', '2026-03-15'),
('Machine Learning Intern', 'AI Labs', 'Palo Alto, CA', 'Internship', 'Data', '$4,000/month', 'Join our ML team for a 3-month internship working on cutting-edge AI projects. You will assist with model training, data preprocessing, and evaluation. Currently pursuing a degree in Computer Science, Statistics, or related field. Familiarity with PyTorch or TensorFlow and experience with Python is required.', '2026-03-14')
on conflict do nothing;
