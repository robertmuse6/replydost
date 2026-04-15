import { Client } from "@upstash/qstash";

// QStash client for queuing DM send jobs
const qstashClient = new Client({
  token: process.env.QSTASH_TOKEN!,
});

interface QueueDmJobPayload {
  dmLogId: string;        // ID in dm_logs table (already created as 'queued')
  automationId: string;
  userId: string;
}

// Queue a DM send job with optional delay (for rate limiting)
// delaySeconds: how long to wait before attempting the send
export async function queueDmSend(
  payload: QueueDmJobPayload,
  delaySeconds = 0
): Promise<{ messageId: string }> {
  const appUrl = process.env.NEXT_PUBLIC_APP_URL!;

  const result = await qstashClient.publishJSON({
    url: `${appUrl}/api/queue/send-dm`,
    body: payload,
    delay: delaySeconds,
    retries: 3,
  });

  return { messageId: result.messageId };
}

// Verify that an incoming request to /api/queue/send-dm came from QStash
// (not a spoofed request hitting your endpoint directly)
export async function verifyQStashRequest(
  req: Request
): Promise<boolean> {
  const { Receiver } = await import("@upstash/qstash");

  const receiver = new Receiver({
    currentSigningKey: process.env.QSTASH_CURRENT_SIGNING_KEY!,
    nextSigningKey: process.env.QSTASH_NEXT_SIGNING_KEY!,
  });

  const signature = req.headers.get("upstash-signature");
  if (!signature) return false;

  const body = await req.text();

  try {
    await receiver.verify({
      signature,
      body,
    });
    return true;
  } catch {
    return false;
  }
}
