// Clerk → Supabase user sync
// This webhook fires every time a user is created or updated in Clerk.
// We mirror essential user data into our own users table.
//
// Setup: Clerk Dashboard → Webhooks → Add Endpoint
// URL: https://ai-transformations.org/api/webhooks/clerk
// Events: user.created, user.updated
import { Webhook } from "svix";
import { headers } from "next/headers";
import { NextResponse } from "next/server";
import { createServiceClient } from "@/lib/supabase/server";
import { assignTestVariant } from "@/lib/utils";

export async function POST(req: Request) {
  const headersList = await headers();
  const svixId = headersList.get("svix-id");
  const svixTimestamp = headersList.get("svix-timestamp");
  const svixSignature = headersList.get("svix-signature");

  if (!svixId || !svixTimestamp || !svixSignature) {
    return new NextResponse("Missing svix headers", { status: 400 });
  }

  const body = await req.text();

  // Verify the webhook came from Clerk
  const wh = new Webhook(process.env.CLERK_WEBHOOK_SECRET!);
  let event: {
    type: string;
    data: {
      id: string;
      email_addresses: Array<{ email_address: string; id: string }>;
      primary_email_address_id: string;
      first_name: string | null;
      last_name: string | null;
      image_url: string | null;
    };
  };

  try {
    event = wh.verify(body, {
      "svix-id": svixId,
      "svix-timestamp": svixTimestamp,
      "svix-signature": svixSignature,
    }) as typeof event;
  } catch {
    return new NextResponse("Invalid webhook signature", { status: 400 });
  }

  const supabase = createServiceClient();

  if (event.type === "user.created") {
    const { id, email_addresses, primary_email_address_id, first_name, last_name, image_url } =
      event.data;

    const primaryEmail = email_addresses.find(
      (e) => e.id === primary_email_address_id
    )?.email_address;

    if (!primaryEmail) {
      return new NextResponse("No primary email", { status: 400 });
    }

    const { error } = await supabase.from("users").insert({
      clerk_id: id,
      email: primaryEmail,
      name: [first_name, last_name].filter(Boolean).join(" ") || null,
      avatar_url: image_url,
      plan: "free",
      test_variant: assignTestVariant(),
    });

    if (error) {
      console.error("Failed to create user:", error);
      return new NextResponse("Failed to create user", { status: 500 });
    }
  }

  if (event.type === "user.updated") {
    const { id, email_addresses, primary_email_address_id, first_name, last_name, image_url } =
      event.data;

    const primaryEmail = email_addresses.find(
      (e) => e.id === primary_email_address_id
    )?.email_address;

    const { error } = await supabase
      .from("users")
      .update({
        email: primaryEmail,
        name: [first_name, last_name].filter(Boolean).join(" ") || null,
        avatar_url: image_url,
      })
      .eq("clerk_id", id);

    if (error) {
      console.error("Failed to update user:", error);
    }
  }

  return new NextResponse("OK", { status: 200 });
}
