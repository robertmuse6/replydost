// Daily cron job: refresh Instagram access tokens expiring within 7 days
// Vercel cron calls this at 2:00 AM UTC every day (configured in vercel.json)
//
// Instagram long-lived tokens expire after 60 days.
// If we don't refresh, users' automations silently stop working.
import { NextResponse } from "next/server";
import { createServiceClient } from "@/lib/supabase/server";
import { refreshLongLivedToken } from "@/lib/instagram/api";

export async function POST(req: Request) {
  // Basic auth for cron jobs — Vercel sends a CRON_SECRET header
  const authHeader = req.headers.get("authorization");
  if (authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
    return new NextResponse("Unauthorized", { status: 401 });
  }

  const supabase = createServiceClient();

  // Find all active connections expiring within 7 days
  const sevenDaysFromNow = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString();

  const { data: expiringConnections, error } = await supabase
    .from("platform_connections")
    .select("id, access_token, platform_user_id")
    .eq("platform", "instagram")
    .eq("is_active", true)
    .lt("token_expires_at", sevenDaysFromNow);

  if (error || !expiringConnections) {
    return NextResponse.json({ error: "DB error" }, { status: 500 });
  }

  let refreshed = 0;
  let failed = 0;

  for (const connection of expiringConnections) {
    try {
      const newToken = await refreshLongLivedToken(connection.access_token);

      const newExpiresAt = new Date(
        Date.now() + newToken.expires_in * 1000
      ).toISOString();

      await supabase
        .from("platform_connections")
        .update({
          access_token: newToken.access_token,
          token_expires_at: newExpiresAt,
        })
        .eq("id", connection.id);

      refreshed++;
    } catch (err) {
      console.error(`Failed to refresh token for connection ${connection.id}:`, err);

      // Deactivate the connection — user will need to reconnect
      await supabase
        .from("platform_connections")
        .update({ is_active: false })
        .eq("id", connection.id);

      // TODO: Send email notification to user asking them to reconnect
      failed++;
    }
  }

  return NextResponse.json({
    checked: expiringConnections.length,
    refreshed,
    failed,
  });
}
