// QStash Consumer — executes the actual DM send
// QStash calls this endpoint when a job is dequeued.
// We verify the request is from QStash, then send the DM via Instagram API.
import { NextResponse } from "next/server";
import { createServiceClient } from "@/lib/supabase/server";
import { sendInstagramDm } from "@/lib/instagram/api";
import { verifyQStashRequest } from "@/lib/queue/qstash";

interface SendDmPayload {
  dmLogId: string;
  automationId: string;
  userId: string;
}

export async function POST(req: Request) {
  // Verify request came from QStash (not a spoofed call)
  const isValid = await verifyQStashRequest(req.clone());
  if (!isValid) {
    return new NextResponse("Unauthorized", { status: 401 });
  }

  const payload: SendDmPayload = await req.json();
  const { dmLogId, automationId, userId } = payload;

  const supabase = createServiceClient();

  // Fetch the DM log entry
  const { data: dmLog } = await supabase
    .from("dm_logs")
    .select("*")
    .eq("id", dmLogId)
    .single();

  if (!dmLog || dmLog.status !== "queued") {
    // Already processed or doesn't exist
    return new NextResponse("OK", { status: 200 });
  }

  // Fetch the automation to get the connection
  const { data: automation } = await supabase
    .from("automations")
    .select("*, platform_connections(*)")
    .eq("id", automationId)
    .single();

  if (!automation || !automation.platform_connections) {
    await supabase
      .from("dm_logs")
      .update({ status: "failed", error_message: "Automation or connection not found" })
      .eq("id", dmLogId);
    return new NextResponse("OK", { status: 200 });
  }

  const connection = automation.platform_connections;

  // Send the DM
  const result = await sendInstagramDm({
    igUserId: connection.platform_user_id,
    accessToken: connection.access_token,
    recipientIgId: dmLog.recipient_platform_id,
    messageText: dmLog.message_text,
  });

  if (result.success) {
    // Update dm_log to sent
    await supabase
      .from("dm_logs")
      .update({ status: "sent", sent_at: new Date().toISOString() })
      .eq("id", dmLogId);

    // Increment counters
    await Promise.all([
      supabase.rpc("increment_automation_dms_sent", { automation_id: automationId }),
      supabase.rpc("increment_user_dm_count", { user_id: userId }),
    ]);
  } else {
    const isRateLimited = result.errorCode === 4 || result.errorCode === 17 || result.errorCode === 613;

    await supabase
      .from("dm_logs")
      .update({
        status: isRateLimited ? "rate_limited" : "failed",
        error_message: result.error,
      })
      .eq("id", dmLogId);

    // If rate limited, QStash will automatically retry (configured in qstash.ts retries: 3)
    if (isRateLimited) {
      return new NextResponse("Rate limited", { status: 429 });
    }

    // Also increment failed counter on automation
    await supabase.rpc("increment_automation_dms_failed", { automation_id: automationId });
  }

  return new NextResponse("OK", { status: 200 });
}
