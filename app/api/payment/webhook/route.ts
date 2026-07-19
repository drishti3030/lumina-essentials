import { NextRequest, NextResponse } from "next/server";
import crypto from "crypto";

/**
 * POST /api/payment/webhook
 * 
 * Handles Razorpay webhook events (payment captured, payment failed, etc.)
 * 
 * To use this, configure your webhook URL in Razorpay Dashboard:
 * https://dashboard.razorpay.com/app/webhooks
 * 
 * Webhook URL: https://yourdomain.com/api/payment/webhook
 * 
 * Supported events:
 * - payment.captured
 * - payment.failed
 * - order.paid
 */
export async function POST(request: NextRequest) {
  try {
    // Get the webhook signature from headers
    const webhookSignature = request.headers.get("x-razorpay-signature");

    // Verify webhook secret (optional but recommended)
    // Uncomment below to enable:
    // const webhookSecret = process.env.RAZORPAY_WEBHOOK_SECRET || "";
    // const isValid = verifyWebhookSignature(
    //   await request.clone().text(),
    //   webhookSignature || "",
    //   webhookSecret
    // );
    // if (!isValid) {
    //   return NextResponse.json({ error: "Invalid webhook signature" }, { status: 400 });
    // }

    const body = await request.json();
    const { event, payload } = body;

    console.log(`[Razorpay Webhook] Event: ${event}`);

    // Handle different webhook events
    switch (event) {
      case "payment.captured": {
        const payment = payload.payment.entity;
        const orderId = payment.order_id;
        const paymentId = payment.id;

        console.log(`[Payment Captured] Order: ${orderId}, Payment: ${paymentId}, Amount: ${payment.amount / 100}`);

        // TODO: Update order status in your database
        // Example: await updateOrderPayment(orderId, paymentId, "paid");
        break;
      }

      case "payment.failed": {
        const payment = payload.payment.entity;
        console.log(`[Payment Failed] Order: ${payment.order_id}, Reason: ${payment.error_description}`);
        // TODO: Update order status to failed
        break;
      }

      case "order.paid": {
        const order = payload.order.entity;
        console.log(`[Order Paid] Order: ${order.id}, Amount: ${order.amount / 100}`);
        // TODO: Confirm the order
        break;
      }

      default:
        console.log(`[Razorpay Webhook] Unhandled event: ${event}`);
    }

    // Always return 200 to acknowledge receipt
    return NextResponse.json({ status: "ok" });
  } catch (error: any) {
    console.error("Webhook error:", error);
    return NextResponse.json({ status: "error", message: error.message }, { status: 500 });
  }
}

/**
 * Verify Razorpay webhook signature
 * 
 * @param body - Raw request body string
 * @param signature - Signature from x-razorpay-signature header
 * @param secret - Your webhook secret from Razorpay dashboard
 * @returns boolean
 */
function verifyWebhookSignature(
  body: string,
  signature: string,
  secret: string
): boolean {
  const expectedSignature = crypto
    .createHmac("sha256", secret)
    .update(body)
    .digest("hex");

  return crypto.timingSafeEqual(
    Buffer.from(expectedSignature),
    Buffer.from(signature)
  );
}
