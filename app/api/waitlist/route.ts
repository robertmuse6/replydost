import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

// Public waitlist endpoint — no auth required
// Saves email + plan interest to the waitlist table in Supabase
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { email, plan } = body;

    if (!email || typeof email !== "string") {
      return NextResponse.json({ error: "Email is required" }, { status: 400 });
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return NextResponse.json({ error: "Invalid email address" }, { status: 400 });
    }

    const validPlans = ["Pro", "Business"];
    const cleanPlan = validPlans.includes(plan) ? plan : "Pro";

    // Use service role key — this table is public (no RLS needed for writes)
    const supabase = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.SUPABASE_SERVICE_ROLE_KEY!
    );

    const { error } = await supabase.from("waitlist").upsert(
      {
        email: email.toLowerCase().trim(),
        plan: cleanPlan,
        source: "pricing_page",
        created_at: new Date().toISOString(),
      },
      {
        onConflict: "email",
        ignoreDuplicates: false, // update plan if they switch
      }
    );

    if (error) {
      console.error("[waitlist] Supabase error:", error);
      return NextResponse.json({ error: "Failed to join waitlist" }, { status: 500 });
    }

    return NextResponse.json({ success: true });
  } catch (err) {
    console.error("[waitlist] Unexpected error:", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
