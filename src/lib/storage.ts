import { supabase } from './supabase';
import { Job } from '@/data/jobs';

// ─── Types ───────────────────────────────────────────

export interface Application {
  id: string;
  jobId: string;
  name: string;
  email: string;
  resume: string;
  coverLetter: string;
  appliedAt: string;
}

export interface Admin {
  id: string;
  username: string;
  password: string;
}

export interface NewsletterSubscription {
  email: string;
  subscribedAt: string;
}

// ─── Session ID (for saved jobs — stored in localStorage) ────
function getSessionId(): string {
  if (typeof window === 'undefined') return 'ssr';
  let id = localStorage.getItem('wac_session_id');
  if (!id) {
    id = crypto.randomUUID();
    localStorage.setItem('wac_session_id', id);
  }
  return id;
}

// ─── Row → App type mappers ──────────────────────────

function rowToJob(row: Record<string, unknown>): Job {
  return {
    id: row.id as string,
    title: row.title as string,
    company: row.company as string,
    location: row.location as string,
    type: row.type as Job['type'],
    category: row.category as string,
    salary: (row.salary as string) || undefined,
    description: row.description as string,
    createdAt: (row.created_at as string).split('T')[0],
  };
}

function rowToApplication(row: Record<string, unknown>): Application {
  return {
    id: row.id as string,
    jobId: row.job_id as string,
    name: row.name as string,
    email: row.email as string,
    resume: row.resume as string,
    coverLetter: row.cover_letter as string,
    appliedAt: row.created_at as string,
  };
}

function rowToAdmin(row: Record<string, unknown>): Admin {
  return {
    id: row.id as string,
    username: row.username as string,
    password: row.password as string,
  };
}

// ─── Jobs ────────────────────────────────────────────

export async function getJobs(): Promise<Job[]> {
  const { data, error } = await supabase
    .from('jobs')
    .select('*')
    .order('created_at', { ascending: false });

  if (error || !data) return [];
  return data.map(rowToJob);
}

export async function getJob(id: string): Promise<Job | undefined> {
  const { data, error } = await supabase
    .from('jobs')
    .select('*')
    .eq('id', id)
    .single();

  if (error || !data) return undefined;
  return rowToJob(data);
}

export async function addJob(job: Omit<Job, 'id' | 'createdAt'>): Promise<Job | null> {
  const { data, error } = await supabase
    .from('jobs')
    .insert({
      title: job.title,
      company: job.company,
      location: job.location,
      type: job.type,
      category: job.category,
      salary: job.salary || null,
      description: job.description,
    })
    .select()
    .single();

  if (error || !data) return null;
  return rowToJob(data);
}

export async function updateJob(id: string, updates: Partial<Job>): Promise<Job | null> {
  const payload: Record<string, unknown> = {};
  if (updates.title !== undefined) payload.title = updates.title;
  if (updates.company !== undefined) payload.company = updates.company;
  if (updates.location !== undefined) payload.location = updates.location;
  if (updates.type !== undefined) payload.type = updates.type;
  if (updates.category !== undefined) payload.category = updates.category;
  if (updates.salary !== undefined) payload.salary = updates.salary || null;
  if (updates.description !== undefined) payload.description = updates.description;

  const { data, error } = await supabase
    .from('jobs')
    .update(payload)
    .eq('id', id)
    .select()
    .single();

  if (error || !data) return null;
  return rowToJob(data);
}

export async function deleteJob(id: string): Promise<boolean> {
  const { error } = await supabase.from('jobs').delete().eq('id', id);
  return !error;
}

// ─── Applications ────────────────────────────────────

export async function getApplications(): Promise<Application[]> {
  const { data, error } = await supabase
    .from('applications')
    .select('*')
    .order('created_at', { ascending: false });

  if (error || !data) return [];
  return data.map(rowToApplication);
}

export async function addApplication(
  app: Omit<Application, 'id' | 'appliedAt'>
): Promise<Application | null> {
  const { data, error } = await supabase
    .from('applications')
    .insert({
      job_id: app.jobId,
      name: app.name,
      email: app.email,
      resume: app.resume,
      cover_letter: app.coverLetter,
    })
    .select()
    .single();

  if (error || !data) return null;
  return rowToApplication(data);
}

// ─── Admins ──────────────────────────────────────────

export async function getAdmins(): Promise<Admin[]> {
  const { data, error } = await supabase
    .from('admins')
    .select('*')
    .order('created_at', { ascending: true });

  if (error || !data) return [];
  return data.map(rowToAdmin);
}

export async function addAdmin(
  username: string,
  password: string
): Promise<Admin | null> {
  const { data, error } = await supabase
    .from('admins')
    .insert({ username, password })
    .select()
    .single();

  if (error || !data) return null;
  return rowToAdmin(data);
}

export async function deleteAdmin(id: string): Promise<boolean> {
  // Prevent deleting last admin
  const admins = await getAdmins();
  if (admins.length <= 1) return false;

  const { error } = await supabase.from('admins').delete().eq('id', id);
  return !error;
}

export async function loginAdmin(
  username: string,
  password: string
): Promise<Admin | null> {
  const { data, error } = await supabase
    .from('admins')
    .select('*')
    .eq('username', username)
    .eq('password', password)
    .single();

  if (error || !data) return null;
  const admin = rowToAdmin(data);
  // Store session in localStorage (lightweight session)
  if (typeof window !== 'undefined') {
    localStorage.setItem(
      'wac_admin_session',
      JSON.stringify({ id: admin.id, username: admin.username })
    );
  }
  return admin;
}

export function getAdminSession(): { id: string; username: string } | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = localStorage.getItem('wac_admin_session');
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function logoutAdmin(): void {
  if (typeof window !== 'undefined') {
    localStorage.removeItem('wac_admin_session');
  }
}

// ─── Saved Jobs ──────────────────────────────────────

export async function getSavedJobs(): Promise<string[]> {
  const sessionId = getSessionId();
  const { data, error } = await supabase
    .from('saved_jobs')
    .select('job_id')
    .eq('session_id', sessionId);

  if (error || !data) return [];
  return data.map((row) => row.job_id as string);
}

export async function toggleSaveJob(jobId: string): Promise<boolean> {
  const sessionId = getSessionId();

  // Check if already saved
  const { data: existing } = await supabase
    .from('saved_jobs')
    .select('id')
    .eq('job_id', jobId)
    .eq('session_id', sessionId)
    .single();

  if (existing) {
    // Unsave
    await supabase.from('saved_jobs').delete().eq('id', existing.id);
    return false;
  } else {
    // Save
    await supabase
      .from('saved_jobs')
      .insert({ job_id: jobId, session_id: sessionId });
    return true;
  }
}

export async function isJobSaved(jobId: string): Promise<boolean> {
  const sessionId = getSessionId();
  const { data } = await supabase
    .from('saved_jobs')
    .select('id')
    .eq('job_id', jobId)
    .eq('session_id', sessionId)
    .single();

  return !!data;
}

// ─── Recently Viewed (stays in localStorage — ephemeral, per-device) ──

export function getRecentlyViewed(): string[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = localStorage.getItem('wac_recent_jobs');
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function addRecentlyViewed(jobId: string): void {
  if (typeof window === 'undefined') return;
  const recent = getRecentlyViewed().filter((id) => id !== jobId);
  localStorage.setItem(
    'wac_recent_jobs',
    JSON.stringify([jobId, ...recent].slice(0, 10))
  );
}

// ─── Newsletter ──────────────────────────────────────

export async function subscribeNewsletter(email: string): Promise<boolean> {
  const { error } = await supabase.from('newsletter').insert({ email });
  // Unique constraint violation = already subscribed
  if (error) return false;
  return true;
}
