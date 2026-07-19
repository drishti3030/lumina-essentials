import { NextRequest, NextResponse } from "next/server";
import { createPaymentOrder, inrToPaise, getRazorpayKeyId } from "@/lib/razorpay";

/**
 * POST /api/payment/create-order
 * 
 * Creates a Razorpay order for the given cart items.
 * Returns the order details needed to open the Razorpay checkout modal.
 * 
 * Request body:
 * {
 *   amount: number,       // Total amount in rupees
 *   currency?: string,    // Default: "INR"
 *   receipt?: string,     // Optional receipt ID
 *   notes?: object        // Optional metadata
 * }
 * 
 * Response:
 * {
 *   id: string,           // Razorpay order ID
 *   amount: number,       // Amount in paise
 *   currency: string,
 *   receipt: string,
 *   key_id: string,       // Razorpay key ID for frontend
 *   status: string
 * }
 */
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { amount, currency = "INR", receipt, notes = {} } = body;

    // Validation
    if (!amount || amount <= 0) {
      return NextResponse.json(
        { error: "Invalid amount. Must be greater than 0." },
        { status: 400 }
      );
    }

    // Generate a receipt ID if not provided
    const receiptId = receipt || `receipt_${Date.now()}_${Math.random().toString(36).substring(2, 8)}`;

    // Create Razorpay order (amount in paise)
    const order = await createPaymentOrder({
      amount: inrToPaise(amount),
      currency,
      receipt: receiptId,
      notes: {
        ...notes,
        source: "lumina_essentials",
      },
    });

    // Return order details + key_id for frontend checkout
    return NextResponse.json({
      id: order.id,
      amount: order.amount,
      currency: order.currency,
      receipt: order.receipt,
      key_id: getRazorpayKeyId(),
      status: order.status,
    });
  } catch (error: any) {
    console.error("Error creating Razorpay order:", error);
    return NextResponse.json(
      { error: error.message || "Failed to create payment order" },
      { status: 500 }
    );
  }
}
