// Step 1 of Instagram OAuth — redirect user to Meta's authorization page
// This is called when the user clicks "Connect Instagram" in the dashboard.
import { NextResponse } from "next/server";
import { INSTAGRAM_SCOPES } from "@/lib/constants";

export async function GET() {
  const appId = process.env.META_APP_ID!;
  const redirectUri = `${process.env.NEXT_PUBLIC_APP_URL}/api/auth/instagram/callback`;

  // State parameter to prevent CSRF attacks
  // In production, generate a random value and store it in session/cookie
  const state = crypto.randomUUID();

  const params = new URLSearchParams({
    client_id: appId,
    redirect_uri: redirectUri,
    scope: INSTAGRAM_SCOPES,
    response_type: "code",
    state,
  });

  const authUrl = `https://www.facebook.com/dialog/oauth?${params.toString()}`;

  const response = NextResponse.redirect(authUrl);
  // Store state in a cookie for CSRF validation in the callback
  response.cookies.set("ig_oauth_state", state, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge: 600, // 10 minutes
  });

  return response;
}
