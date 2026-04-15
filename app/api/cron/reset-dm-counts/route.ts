// Monthly cron job: reset all free-tier users' monthly DM counts
// Vercel cron calls this at midnight on the 1st of every month (configured in vercel.json)
import { NextResponse } from "next/server";
import { createServiceClient } from "@/lib/supabase/server";

export async function POST(req: Request) {
  const authHeader = req.headers.get("authorization");
  if (authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
    return new NextResponse("Unauthorized", { status: 401 });
  }

  const supabase = createServiceClient();

  // Reset DM count for ALL users (paid users have unlimited, but tracking is still useful)
  const nextMonthStart = new Date();
  nextMonthStart.setMonth(nextMonthStart.getMonth() + 1);
  nextMonthStart.setDate(1);
  nextMonthStart.setHours(0, 0, 0, 0);

  const { error, count } = await supabase
    .from("users")
    .update({
      dm_count_this_month: 0,
      dm_count_reset_at: nextMonthStart.toISOString(),
    })
    .neq("id", "00000000-0000-0000-0000-000000000000"); // Update all rows

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ reset: count ?? 0 });
}
