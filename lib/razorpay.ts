/**
 * Razorpay Payment Gateway Helper
 * 
 * Easy-to-use functions for integrating Razorpay payments.
 * 
 * Usage:
 *   import { createPaymentOrder, verifyPaymentSignature, getRazorpayInstance } from "@/lib/razorpay";
 */

import Razorpay from "razorpay";
import { validatePaymentVerification } from "razorpay/dist/utils/razorpay-utils";

/**
 * Get the Razorpay instance (singleton)
 */
let razorpayInstance: Razorpay | null = null;

export function getRazorpayInstance(): Razorpay {
  if (!razorpayInstance) {
    const key_id = process.env.RAZORPAY_API;
    const key_secret = process.env.RAZORPAY_SECRET;

    if (!key_id || !key_secret) {
      throw new Error(
        "Razorpay credentials not found. Set RAZORPAY_API and RAZORPAY_SECRET in your .env file."
      );
    }

    razorpayInstance = new Razorpay({
      key_id,
      key_secret,
    });
  }
  return razorpayInstance;
}

/**
 * Create a Razorpay order
 * 
 * @param amount - Amount in paise (e.g., ₹499 = 49900 paise)
 * @param currency - Currency code (default: "INR")
 * @param receipt - Unique receipt ID for tracking
 * @param notes - Optional metadata
 * @returns The created order object
 */
export async function createPaymentOrder({
  amount,
  currency = "INR",
  receipt,
  notes = {},
}: {
  amount: number; // in paise (1 INR = 100 paise)
  currency?: string;
  receipt: string;
  notes?: Record<string, string>;
}) {
  const razorpay = getRazorpayInstance();

  const order = await razorpay.orders.create({
    amount,
    currency,
    receipt,
    notes,
  });

  return order;
}

/**
 * Verify Razorpay payment signature
 * Use this on the backend to confirm payment authenticity
 * 
 * @param orderId - Razorpay order ID
 * @param paymentId - Razorpay payment ID
 * @param signature - Signature from Razorpay checkout
 * @returns boolean - Whether the signature is valid
 */
export function verifyPaymentSignature({
  orderId,
  paymentId,
  signature,
}: {
  orderId: string;
  paymentId: string;
  signature: string;
}): boolean {
  const secret = process.env.RAZORPAY_SECRET;

  if (!secret) {
    throw new Error("RAZORPAY_SECRET not found in environment variables");
  }

  return validatePaymentVerification(
    {
      order_id: orderId,
      payment_id: paymentId,
    },
    signature,
    secret
  );
}

/**
 * Fetch payment details from Razorpay
 * 
 * @param paymentId - Razorpay payment ID
 * @returns Payment details object
 */
export async function fetchPayment(paymentId: string) {
  const razorpay = getRazorpayInstance();
  const payment = await razorpay.payments.fetch(paymentId);
  return payment;
}

/**
 * Convert INR (rupees) to paise
 * Razorpay works with paise (smallest currency unit)
 * 
 * @param rupees - Amount in rupees
 * @returns Amount in paise
 */
export function inrToPaise(rupees: number): number {
  return Math.round(rupees * 100);
}

/**
 * Convert paise to INR (rupees)
 * 
 * @param paise - Amount in paise
 * @returns Amount in rupees
 */
export function paiseToInr(paise: number): number {
  return paise / 100;
}

/**
 * Get Razorpay key ID for frontend (safe to expose)
 */
export function getRazorpayKeyId(): string {
  return process.env.RAZORPAY_API || "";
}
