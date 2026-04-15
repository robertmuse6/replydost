// Razorpay Payment Webhook Handler
// Fires on: subscription.activated, subscription.charged, subscription.cancelled
//
// Setup: Razorpay Dashboard → Webhooks → Add webhook
// URL: https://ai-transformations.org/api/webhooks/razorpay
// Secret: Set RAZORPAY_WEBHOOK_SECRET in your env vars
import { NextResponse } from "next/server";
import crypto from "crypto";
import { createServiceClient } from "@/lib/supabase/server";

function verifyRazorpaySignature(body: string, signature: string): boolean {
  const expected = crypto
    .createHmac("sha256", process.env.RAZORPAY_WEBHOOK_SECRET!)
    .update(body)
    .digest("hex");

  return crypto.timingSafeEqual(
    Buffer.from(expected, "hex"),
    Buffer.from(signature, "hex")
  );
}

export async function POST(req: Request) {
  const body = await req.text();
  const signature = req.headers.get("x-razorpay-signature");

  if (!signature || !verifyRazorpaySignature(body, signature)) {
    return new NextResponse("Invalid signature", { status: 401 });
  }

  const event = JSON.parse(body);
  const supabase = createServiceClient();

  const { event: eventType, payload } = event;
  const subscription = payload?.subscription?.entity;

  if (!subscription) {
    return new NextResponse("OK", { status: 200 });
  }

  const razorpaySubscriptionId = subscription.id;
  const customerId = subscription.customer_id;

  // Determine plan from Razorpay plan ID
  const planId = subscription.plan_id;
  let plan = "free";
  if (planId === process.env.RAZORPAY_PRO_PLAN_ID) plan = "pro";
  if (planId === process.env.RAZORPAY_BUSINESS_PLAN_ID) plan = "business";

  if (eventType === "subscription.activated" || eventType === "subscription.charged") {
    const currentEnd = subscription.current_end
      ? new Date(subscription.current_end * 1000).toISOString()
      : null;

    await supabase
      .from("users")
      .update({
        plan,
        plan_started_at: new Date().toISOString(),
        plan_expires_at: currentEnd,
        razorpay_subscription_id: razorpaySubscriptionId,
        razorpay_customer_id: customerId,
      })
      .eq("razorpay_subscription_id", razorpaySubscriptionId);
  }

  if (eventType === "subscription.cancelled" || eventType === "subscription.expired") {
    await supabase
      .from("users")
      .update({
        plan: "free",
        plan_expires_at: new Date().toISOString(),
      })
      .eq("razorpay_subscription_id", razorpaySubscriptionId);
  }

  return new NextResponse("OK", { status: 200 });
}
