import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { authConfiguration } from "@/lib/config";
export async function proxy(request: NextRequest) {
  const configuration = authConfiguration();
  if (configuration.mode === "preview") return NextResponse.next();
  let response = NextResponse.next({ request });
  const client = createServerClient(
    configuration.url,
    configuration.publishableKey,
    {
      cookies: {
        getAll: () => request.cookies.getAll(),
        setAll(values) {
          values.forEach(({ name, value }) => request.cookies.set(name, value));
          response = NextResponse.next({ request });
          values.forEach(({ name, value, options }) =>
            response.cookies.set(name, value, options),
          );
        },
      },
    },
  );
  await client.auth.getClaims();
  response.headers.set("Cache-Control", "private, no-store");
  return response;
}
export const config = {
  matcher: [
    "/((?!_next/static|_next/image|brand/|favicon-32.png|apple-touch-icon.png|manifest.webmanifest).*)",
  ],
};
