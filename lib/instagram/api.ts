// Instagram Graph API wrapper
// Docs: https://developers.facebook.com/docs/instagram-platform/instagram-graph-api
import { META_GRAPH_BASE } from "@/lib/constants";

interface SendDmParams {
  igUserId: string;          // Your (the creator's) IG user ID
  accessToken: string;       // Creator's long-lived access token
  recipientIgId: string;     // The commenter's IG user ID
  messageText: string;       // Full message to send
}

interface SendDmResult {
  success: boolean;
  messageId?: string;
  error?: string;
  errorCode?: number;
}

// Send a DM via Instagram Messaging API
// Requires: instagram_manage_messages permission
export async function sendInstagramDm(params: SendDmParams): Promise<SendDmResult> {
  const { igUserId, accessToken, recipientIgId, messageText } = params;

  const url = `${META_GRAPH_BASE}/${igUserId}/messages`;

  const body = {
    messaging_product: "instagram",
    recipient: { id: recipientIgId },
    message: { text: messageText },
  };

  try {
    const response = await fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${accessToken}`,
      },
      body: JSON.stringify(body),
    });

    const data = await response.json();

    if (!response.ok) {
      return {
        success: false,
        error: data.error?.message || "Unknown error",
        errorCode: data.error?.code,
      };
    }

    return {
      success: true,
      messageId: data.message_id,
    };
  } catch (err) {
    return {
      success: false,
      error: err instanceof Error ? err.message : "Network error",
    };
  }
}

// Fetch the creator's recent posts (for the post picker in automation setup)
export async function getRecentPosts(igUserId: string, accessToken: string) {
  const url = `${META_GRAPH_BASE}/${igUserId}/media?fields=id,permalink,thumbnail_url,media_url,media_type,caption&limit=20&access_token=${accessToken}`;

  const response = await fetch(url);
  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.error?.message || "Failed to fetch posts");
  }

  return data.data as Array<{
    id: string;
    permalink: string;
    thumbnail_url?: string;
    media_url?: string;
    media_type: string;
    caption?: string;
  }>;
}

// Exchange a short-lived token for a long-lived one (60-day expiry)
export async function exchangeForLongLivedToken(shortLivedToken: string): Promise<{
  access_token: string;
  token_type: string;
  expires_in: number;
}> {
  const url = `${META_GRAPH_BASE}/oauth/access_token?grant_type=fb_exchange_token&client_id=${process.env.META_APP_ID}&client_secret=${process.env.META_APP_SECRET}&fb_exchange_token=${shortLivedToken}`;

  const response = await fetch(url);
  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.error?.message || "Token exchange failed");
  }

  return data;
}

// Refresh a long-lived token (resets 60-day expiry)
// Call this when token_expires_at < NOW() + 7 days
export async function refreshLongLivedToken(longLivedToken: string): Promise<{
  access_token: string;
  token_type: string;
  expires_in: number;
}> {
  const url = `${META_GRAPH_BASE}/refresh_access_token?grant_type=ig_refresh_token&access_token=${longLivedToken}`;

  const response = await fetch(url);
  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.error?.message || "Token refresh failed");
  }

  return data;
}

// Get the Instagram Business/Creator account linked to a Facebook Page
// Used in OAuth flow: after getting the user's pages, find their IG account
export async function getLinkedIgAccount(pageId: string, pageAccessToken: string): Promise<{
  id: string;
  username: string;
  name: string;
  profile_picture_url: string;
  followers_count: number;
} | null> {
  const url = `${META_GRAPH_BASE}/${pageId}?fields=instagram_business_account{id,username,name,profile_picture_url,followers_count}&access_token=${pageAccessToken}`;

  const response = await fetch(url);
  const data = await response.json();

  if (!response.ok || !data.instagram_business_account) {
    return null;
  }

  return data.instagram_business_account;
}

// Subscribe the IG account to webhook fields (comments, messages)
export async function subscribeToWebhooks(igUserId: string, accessToken: string): Promise<boolean> {
  const url = `${META_GRAPH_BASE}/${igUserId}/subscribed_apps`;

  const response = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      subscribed_fields: ["comments", "messages"],
      access_token: accessToken,
    }),
  });

  return response.ok;
}
