import { dbReady } from "@/db";
import { confirmOrder } from "@/lib/orders";
import { verifyWebhook } from "@/lib/stripe";

/**
 * Stripe webhook: marks card orders paid. In the Stripe dashboard, send
 * checkout.session.completed (and checkout.session.async_payment_succeeded)
 * to https://<domain>/api/stripe/webhook/ and set STRIPE_WEBHOOK_SECRET.
 */
export async function POST(request: Request) {
  const secret = process.env.STRIPE_WEBHOOK_SECRET;
  if (!secret) return new Response("Webhook not configured", { status: 503 });
  const payload = await request.text();
  if (!verifyWebhook(payload, request.headers.get("stripe-signature"), secret)) {
    return new Response("Bad signature", { status: 400 });
  }
  const event = JSON.parse(payload) as {
    type: string;
    data: { object: { id: string; payment_status?: string; metadata?: { orderId?: string } } };
  };
  const session = event.data.object;
  const paid =
    (event.type === "checkout.session.completed" && session.payment_status === "paid") ||
    event.type === "checkout.session.async_payment_succeeded";
  if (paid && session.metadata?.orderId) {
    await dbReady();
    await confirmOrder(session.metadata.orderId, { paymentRef: session.id });
  }
  return Response.json({ received: true });
}
