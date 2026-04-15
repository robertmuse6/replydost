import crypto from "crypto";

// Verify that a webhook POST came from Meta (not a spoofed request)
// Meta signs the payload with your app secret using HMAC-SHA256
export function verifyWebhookSignature(
  rawBody: string,
  signature: string | null
): boolean {
  if (!signature) return false;

  const expectedSignature = crypto
    .createHmac("sha256", process.env.META_APP_SECRET!)
    .update(rawBody)
    .digest("hex");

  // Signature from Meta looks like "sha256=abc123..."
  const signatureHash = signature.replace("sha256=", "");

  return crypto.timingSafeEqual(
    Buffer.from(expectedSignature, "hex"),
    Buffer.from(signatureHash, "hex")
  );
}

// Types for Meta webhook payloads
export interface MetaWebhookPayload {
  object: "instagram" | "page";
  entry: MetaWebhookEntry[];
}

export interface MetaWebhookEntry {
  id: string;       // IG User ID or Page ID
  time: number;
  changes?: MetaWebhookChange[];
  messaging?: MetaWebhookMessage[];
}

export interface MetaWebhookChange {
  field: "comments" | "story_insights" | "mentions";
  value: CommentChangeValue;
}

export interface CommentChangeValue {
  id: string;                // Comment ID
  text: string;              // Comment text
  media: {
    id: string;              // Post/media ID
    media_product_type: "FEED" | "REELS" | "STORY" | "IGTV";
  };
  from: {
    id: string;              // Commenter's IG User ID
    username?: string;
  };
  timestamp?: number;
}

export interface MetaWebhookMessage {
  sender: { id: string };    // Sender's IG User ID
  recipient: { id: string }; // Your IG User ID
  timestamp: number;
  message?: {
    mid: string;
    text: string;
  };
}

// Parse a comment webhook event into a structured format
export function parseCommentEvent(entry: MetaWebhookEntry): {
  igUserId: string;
  postId: string;
  commentId: string;
  commentText: string;
  commenterId: string;
  commenterUsername: string;
  mediaType: string;
} | null {
  const change = entry.changes?.find((c) => c.field === "comments");
  if (!change?.value) return null;

  return {
    igUserId: entry.id,
    postId: change.value.media.id,
    commentId: change.value.id,
    commentText: change.value.text,
    commenterId: change.value.from.id,
    commenterUsername: change.value.from.username || "",
    mediaType: change.value.media.media_product_type,
  };
}
