import { verifyWebhook } from "@flair/sdk/server";
import { revalidateTag } from "next/cache";

/** Flair calls this when something is published, so the site refreshes within seconds. */
export async function POST(req: Request) {
  const event = await verifyWebhook(
    await req.text(),
    req.headers.get("x-flair-signature"),
    process.env.FLAIR_WEBHOOK_SECRET?.trim() ?? "",
  );
  if (!event) return new Response("Bad signature", { status: 401 });
  for (const tag of event.tags) revalidateTag(tag, { expire: 0 });
  return Response.json({ ok: true });
}
