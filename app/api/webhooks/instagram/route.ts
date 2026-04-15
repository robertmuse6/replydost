// Instagram Webhook Handler
// This is the most critical endpoint in the app.
//
// GET: Meta sends a challenge request to verify the endpoint.
// POST: Meta sends comment/message events. We:
//   1. Verify the signature
//   2. Log the raw event
//   3. Match against active automations
//   4. Queue DM sends via QStash
import { NextResponse } from "next/server";
import { createServiceClient } from "@/lib/supabase/server";
import { verifyWebhookSignature, parseCommentEvent } from "@/lib/instagram/webhook";
import type { MetaWebhookPayload } from "@/lib/instagram/webhook";
import { matchesKeyword, buildDmMessage } from "@/lib/utils";
import { queueDmSend } from "@/lib/queue/qstash";
import { FREE_TIER_DM_LIMIT } from "@/lib/constants";

// GET: Webhook verification (Meta challenge-response)
export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const mode = searchParams.get("hub.mode");
  const token = searchParams.get("hub.verify_token");
  const challenge = searchParams.get("hub.challenge");

  if (mode === "subscribe" && token === process.env.META_WEBHOOK_VERIFY_TOKEN) {
    return new NextResponse(challenge, { status: 200 });
  }

  return new NextResponse("Forbidden", { status: 403 });
}

// POST: Incoming events from Meta
export async function POST(req: Request) {
  const rawBody = await req.text();
  const signature = req.headers.get("x-hub-signature-256");

  // Step 1: Verify the request is actually from Meta
  if (!verifyWebhookSignature(rawBody, signature)) {
    return new NextResponse("Invalid signature", { status: 401 });
  }

  const supabase = createServiceClient();
  const payload: MetaWebhookPayload = JSON.parse(rawBody);

  // Step 2: Log the raw event for debugging (always, before any processing)
  await supabase.from("webhook_events").insert({
    platform: "instagram",
    event_type: payload.object,
    payload: payload as unknown as Record<string, unknown>,
    processed: false,
  });

  // Step 3: Process each entry
  for (const entry of payload.entry) {
    // Handle comment events
    if (entry.changes) {
      for (const change of entry.changes) {
        if (change.field !== "comments") continue;

        const comment = parseCommentEvent(entry);
        if (!comment) continue;

        await processCommentEvent(comment, supabase);
      }
    }
  }

  // Always return 200 quickly — Meta will retry if you return non-200
  return new NextResponse("OK", { status: 200 });
}

async function processCommentEvent(
  comment: {
    igUserId: string;
    postId: string;
    commentId: string;
    commentText: string;
    commenterId: string;
    commenterUsername: string;
    mediaType: string;
  },
  supabase: ReturnType<typeof createServiceClient>
) {
  const { igUserId, postId, commentText, commenterId, commenterUsername } = comment;

  // Find the platform connection for this IG account
  const { data: connection } = await supabase
    .from("platform_connections")
    .select("id, user_id")
    .eq("platform_user_id", igUserId)
    .eq("platform", "instagram")
    .eq("is_active", true)
    .single();

  if (!connection) return; // We don't know this IG account

  // Find matching active automations for this post (or "all posts" automations)
  const { data: automations } = await supabase
    .from("automations")
    .select("*")
    .eq("connection_id", connection.id)
    .eq("is_active", true)
    .or(`post_id.eq.${postId},post_id.is.null`);

  if (!automations || automations.length === 0) return;

  // Get the user's current plan and DM count
  const { data: user } = await supabase
    .from("users")
    .select("plan, dm_count_this_month")
    .eq("id", connection.user_id)
    .single();

  if (!user) return;

  for (const automation of automations) {
    // Check if keyword matches
    if (!matchesKeyword(commentText, automation.trigger_keyword, automation.match_mode)) {
      continue;
    }

    // Check if this commenter already received a DM for this automation (deduplication)
    const { count: existingDmCount } = await supabase
      .from("dm_logs")
      .select("id", { count: "exact", head: true })
      .eq("automation_id", automation.id)
      .eq("recipient_platform_id", commenterId)
      .in("status", ["sent", "queued"]);

    if (existingDmCount && existingDmCount > 0) {
      continue; // Already sent or queued for this commenter
    }

    // Check free tier DM limit
    const isFreeTier = user.plan === "free";
    if (isFreeTier && user.dm_count_this_month >= FREE_TIER_DM_LIMIT) {
      await supabase.from("dm_logs").insert({
        automation_id: automation.id,
        user_id: connection.user_id,
        recipient_platform_id: commenterId,
        recipient_username: commenterUsername,
        message_text: "[LIMIT REACHED]",
        status: "limit_reached",
      });
      continue;
    }

    // Build the message
    const messageText = buildDmMessage(
      automation.dm_template,
      commenterUsername || "there",
      automation.include_url,
      isFreeTier // Append viral footer if free tier
    );

    // Create a dm_log entry in 'queued' status
    const { data: dmLog } = await supabase
      .from("dm_logs")
      .insert({
        automation_id: automation.id,
        user_id: connection.user_id,
        recipient_platform_id: commenterId,
        recipient_username: commenterUsername,
        message_text: messageText,
        status: "queued",
      })
      .select("id")
      .single();

    if (!dmLog) continue;

    // Queue the actual DM send via QStash
    await queueDmSend({
      dmLogId: dmLog.id,
      automationId: automation.id,
      userId: connection.user_id,
    });
  }
}
