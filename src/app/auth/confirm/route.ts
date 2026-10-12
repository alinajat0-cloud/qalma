import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { siteUrl } from "@/lib/config";
export async function GET(request: NextRequest) {
  const token_hash = request.nextUrl.searchParams.get("token_hash");
  const type = request.nextUrl.searchParams.get("type");
  const client = await createClient();
  if (
    client &&
    token_hash &&
    (type === "email" || type === "signup" || type === "magiclink")
  ) {
    const { error } = await client.auth.verifyOtp({ token_hash, type });
    if (!error)
      return NextResponse.redirect(
        new URL(type === "signup" ? "/onboarding" : "/home", siteUrl()),
      );
  }
  return NextResponse.redirect(new URL("/login?error=expired", siteUrl()));
}
