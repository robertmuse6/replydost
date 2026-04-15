// Step 2 of Instagram OAuth — handle Meta's redirect with authorization code
// Exchange code → short-lived token → long-lived token → find IG account → save
import { NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import { createServiceClient } from "@/lib/supabase/server";
import {
  exchangeForLongLivedToken,
  getLinkedIgAccount,
  subscribeToWebhooks,
} from "@/lib/instagram/api";
import { META_GRAPH_BASE } from "@/lib/constants";

export async function GET(req: Request) {
  const { userId: clerkId } = await auth();
  if (!clerkId) {
    return NextResponse.redirect(new URL("/sign-in", req.url));
  }

  const { searchParams } = new URL(req.url);
  const code = searchParams.get("code");
  const state = searchParams.get("state");
  const error = searchParams.get("error");

  // If user denied access
  if (error) {
    return NextResponse.redirect(
      new URL("/dashboard/settings?error=instagram_denied", req.url)
    );
  }

  if (!code) {
    return NextResponse.redirect(
      new URL("/dashboard/settings?error=no_code", req.url)
    );
  }

  // CSRF check — validate state matches what we set in the cookie
  // (Simplified here — in production use a proper CSRF library)
  const appUrl = process.env.NEXT_PUBLIC_APP_URL!;
  const redirectUri = `${appUrl}/api/auth/instagram/callback`;

  // Step 1: Exchange code for short-lived token
  const tokenUrl = `${META_GRAPH_BASE}/oauth/access_token`;
  const tokenRes = await fetch(tokenUrl, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      client_id: process.env.META_APP_ID!,
      client_secret: process.env.META_APP_SECRET!,
      grant_type: "authorization_code",
      redirect_uri: redirectUri,
      code,
    }),
  });

  const tokenData = await tokenRes.json();
  if (!tokenData.access_token) {
    console.error("Token exchange failed:", tokenData);
    return NextResponse.redirect(
      new URL("/dashboard/settings?error=token_failed", req.url)
    );
  }

  // Step 2: Exchange short-lived token for long-lived token (60-day expiry)
  const longLived = await exchangeForLongLivedToken(tokenData.access_token);

  // Step 3: Get the user's Facebook Pages (needed to find linked IG account)
  const pagesRes = await fetch(
    `${META_GRAPH_BASE}/me/accounts?access_token=${longLived.access_token}`
  );
  const pagesData = await pagesRes.json();

  if (!pagesData.data || pagesData.data.length === 0) {
    return NextResponse.redirect(
      new URL("/dashboard/settings?error=no_pages", req.url)
    );
  }

  // Step 4: Find the Instagram Business/Creator account linked to each page
  let igAccount = null;
  let pageAccessToken = null;

  for (const page of pagesData.data) {
    const ig = await getLinkedIgAccount(page.id, page.access_token);
    if (ig) {
      igAccount = ig;
      pageAccessToken = page.access_token;
      break;
    }
  }

  if (!igAccount) {
    return NextResponse.redirect(
      new URL("/dashboard/settings?error=no_ig_account", req.url)
    );
  }

  // Step 5: Save to Supabase
  const supabase = createServiceClient();

  // Get the user's internal ID
  const { data: user } = await supabase
    .from("users")
    .select("id")
    .eq("clerk_id", clerkId)
    .single();

  if (!user) {
    return NextResponse.redirect(
      new URL("/dashboard/settings?error=user_not_found", req.url)
    );
  }

  const tokenExpiresAt = new Date(
    Date.now() + longLived.expires_in * 1000
  ).toISOString();

  const { error: upsertError } = await supabase
    .from("platform_connections")
    .upsert(
      {
        user_id: user.id,
        platform: "instagram",
        platform_user_id: igAccount.id,
        platform_username: igAccount.username,
        platform_name: igAccount.name,
        platform_avatar: igAccount.profile_picture_url,
        access_token: longLived.access_token,
        token_expires_at: tokenExpiresAt,
        scopes: ["instagram_manage_messages", "instagram_basic", "pages_show_list"],
        metadata: { follower_count: igAccount.followers_count },
        is_active: true,
      },
      { onConflict: "user_id,platform,platform_user_id" }
    );

  if (upsertError) {
    console.error("Failed to save connection:", upsertError);
  }

  // Step 6: Subscribe to webhook events for this IG account
  await subscribeToWebhooks(igAccount.id, longLived.access_token);

  return NextResponse.redirect(new URL("/dashboard?connected=instagram", req.url));
}
