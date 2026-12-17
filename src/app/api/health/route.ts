import { NextResponse } from 'next/server';
import { isAIConfigured } from '@/lib/ai';
import { isSupabaseConfigured } from '@/lib/supabase';

export async function GET() {
  return NextResponse.json({
    supabaseConfigured: isSupabaseConfigured(),
    aiConfigured: isAIConfigured(),
  });
}
