import { NextRequest, NextResponse } from "next/server";
import { verifyPaymentSignature, fetchPayment } from "@/lib/razorpay";

/**
 * POST /api/payment/verify
 * 
 * Verifies the Razorpay payment signature to confirm payment authenticity.
 * Must be called from the frontend after a successful Razorpay checkout.
 * 
 * Request body:
 * {
 *   orderId: string,      // Razorpay order ID (razorpay_order_id)
 *   paymentId: string,    // Razorpay payment ID (razorpay_payment_id)
 *   signature: string     // Razorpay signature (razorpay_signature)
 * }
 * 
 * Response:
 * {
 *   verified: boolean,
 *   payment?: object      // Payment details if verified
 * }
 */
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { orderId, paymentId, signature } = body;

    // Validation
    if (!orderId || !paymentId || !signature) {
      return NextResponse.json(
        { error: "Missing required fields: orderId, paymentId, signature" },
        { status: 400 }
      );
    }

    // Verify the payment signature
    const isValid = verifyPaymentSignature({
      orderId,
      paymentId,
      signature,
    });

    if (!isValid) {
      return NextResponse.json(
        { verified: false, error: "Payment signature verification failed" },
        { status: 400 }
      );
    }

    // Optionally fetch additional payment details
    const payment = await fetchPayment(paymentId);

    return NextResponse.json({
      verified: true,
      payment: {
        id: payment.id,
        amount: payment.amount,
        currency: payment.currency,
        status: payment.status,
        method: payment.method,
        email: payment.email,
        contact: payment.contact,
        fee: payment.fee,
        tax: payment.tax,
        created_at: payment.created_at,
      },
    });
  } catch (error: any) {
    console.error("Error verifying Razorpay payment:", error);
    return NextResponse.json(
      { error: error.message || "Payment verification failed" },
      { status: 500 }
    );
  }
}
