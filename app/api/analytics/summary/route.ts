import { NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import { createServiceClient } from "@/lib/supabase/server";

// GET /api/analytics/summary — dashboard stats for the current user
export async function GET() {
  const { userId: clerkId } = await auth();
  if (!clerkId) return new NextResponse("Unauthorized", { status: 401 });

  const supabase = createServiceClient();
  const { data: user } = await supabase
    .from("users")
    .select("id, plan, dm_count_this_month, dm_count_reset_at")
    .eq("clerk_id", clerkId)
    .single();

  if (!user) return new NextResponse("User not found", { status: 404 });

  // Total DMs sent all time
  const { count: totalDmsSent } = await supabase
    .from("dm_logs")
    .select("id", { count: "exact", head: true })
    .eq("user_id", user.id)
    .eq("status", "sent");

  // DMs sent this week
  const weekAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString();
  const { count: dmsSentThisWeek } = await supabase
    .from("dm_logs")
    .select("id", { count: "exact", head: true })
    .eq("user_id", user.id)
    .eq("status", "sent")
    .gte("sent_at", weekAgo);

  // Failed DMs count
  const { count: totalFailed } = await supabase
    .from("dm_logs")
    .select("id", { count: "exact", head: true })
    .eq("user_id", user.id)
    .eq("status", "failed");

  // Active automations count
  const { count: activeAutomations } = await supabase
    .from("automations")
    .select("id", { count: "exact", head: true })
    .eq("user_id", user.id)
    .eq("is_active", true);

  const successRate =
    totalDmsSent && totalFailed !== null && totalDmsSent + totalFailed > 0
      ? Math.round((totalDmsSent / (totalDmsSent + totalFailed)) * 100)
      : 100;

  return NextResponse.json({
    plan: user.plan,
    dmCountThisMonth: user.dm_count_this_month,
    dmCountResetAt: user.dm_count_reset_at,
    totalDmsSent: totalDmsSent ?? 0,
    dmsSentThisWeek: dmsSentThisWeek ?? 0,
    totalFailed: totalFailed ?? 0,
    activeAutomations: activeAutomations ?? 0,
    successRate,
  });
}
