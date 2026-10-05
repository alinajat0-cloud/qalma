import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { safeRedirect } from "@/lib/auth/validation";
import { siteUrl } from "@/lib/config";
export async function GET(request: NextRequest) {
  const code = request.nextUrl.searchParams.get("code");
  const client = await createClient();
  if (client && code) {
    const { error } = await client.auth.exchangeCodeForSession(code);
    if (!error)
      return NextResponse.redirect(
        new URL(
          safeRedirect(request.nextUrl.searchParams.get("next")),
          siteUrl(),
        ),
      );
  }
  return NextResponse.redirect(new URL("/login?error=expired", siteUrl()));
}
