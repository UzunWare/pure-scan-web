'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { createClient, isSupabaseConfigured } from '@/lib/supabase/server';

export async function login(formData: FormData) {
  if (!isSupabaseConfigured()) {
    return { error: 'Supabase is not configured. Please set up your environment variables.' };
  }

  const supabase = await createClient();
  if (!supabase) {
    return { error: 'Failed to initialize Supabase client.' };
  }

  const data = {
    email: formData.get('email') as string,
    password: formData.get('password') as string,
  };

  const { error } = await supabase.auth.signInWithPassword(data);

  if (error) {
    return { error: error.message };
  }

  revalidatePath('/', 'layout');
  redirect('/scan');
}

export async function signup(formData: FormData) {
  if (!isSupabaseConfigured()) {
    return { error: 'Supabase is not configured. Please set up your environment variables.' };
  }

  const supabase = await createClient();
  if (!supabase) {
    return { error: 'Failed to initialize Supabase client.' };
  }

  const data = {
    email: formData.get('email') as string,
    password: formData.get('password') as string,
  };

  const { error } = await supabase.auth.signUp(data);

  if (error) {
    return { error: error.message };
  }

  revalidatePath('/', 'layout');
  redirect('/scan');
}

export async function signOut() {
  if (!isSupabaseConfigured()) {
    redirect('/scan');
    return;
  }

  const supabase = await createClient();
  if (supabase) {
    await supabase.auth.signOut();
  }
  revalidatePath('/', 'layout');
  redirect('/scan');
}

export async function getUser() {
  if (!isSupabaseConfigured()) {
    return null;
  }

  const supabase = await createClient();
  if (!supabase) {
    return null;
  }

  const { data: { user } } = await supabase.auth.getUser();
  return user;
}
