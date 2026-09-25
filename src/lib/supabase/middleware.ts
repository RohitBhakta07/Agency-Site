import { createServerClient } from '@supabase/ssr';
import { NextResponse, type NextRequest } from 'next/server';

export async function updateSession(request: NextRequest) {
  let supabaseResponse = NextResponse.next({
    request,
  });

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!supabaseUrl || !supabaseAnonKey) {
    return supabaseResponse;
  }

  const supabase = createServerClient(supabaseUrl, supabaseAnonKey, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet) {
        cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
        supabaseResponse = NextResponse.next({
          request,
        });
        cookiesToSet.forEach(({ name, value, options }) =>
          supabaseResponse.cookies.set(name, value, options)
        );
      },
    },
  });

  // Webhooks and public intake endpoints do not use browser auth cookies
  const pathname = request.nextUrl.pathname;
  if (
    pathname.startsWith('/api/webhooks') ||
    pathname.startsWith('/api/voice/twilio') ||
    pathname.startsWith('/api/inquiry')
  ) {
    return supabaseResponse;
  }

  // Only query Supabase auth API if an active session cookie is present
  const hasAuthCookie = request.cookies.getAll().some((c) => c.name.startsWith('sb-'));
  if (!hasAuthCookie) {
    return supabaseResponse;
  }

  // Refresh auth token if expired
  await supabase.auth.getUser();

  return supabaseResponse;
}
