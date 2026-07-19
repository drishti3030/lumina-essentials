"use client";

import React, { useState, useCallback } from "react";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { ShoppingBag, Loader2 } from "lucide-react";

declare global {
  interface Window {
    Razorpay: any;
  }
}

interface CartItem {
  id?: string;
  product: {
    id: string;
    name: string;
    price: number;
    imageUrl?: string;
    gradient?: string;
  };
  quantity: number;
}

interface RazorpayButtonProps {
  /** Current user object (must have id) */
  currentUser: { id: string; name?: string; email?: string; phone?: string };
  /** Cart items to checkout */
  cart: CartItem[];
  /** Total amount to charge (in rupees, after discounts) */
  amount: number;
  /** Called after successful payment + order creation */
  onSuccess: () => void;
  /** Called when payment fails or is cancelled */
  onError?: (error?: string) => void;
  /** Extra class names */
  className?: string;
  /** Button label */
  label?: string;
}

/**
 * RazorpayButton - Drop-in Razorpay checkout button
 * 
 * Usage:
 * <RazorpayButton
 *   currentUser={user}
 *   cart={cartItems}
 *   amount={finalPrice}
 *   onSuccess={() => { setCart([]); router.push("/dashboard"); }}
 * />
 */
export default function RazorpayButton({
  currentUser,
  cart,
  amount,
  onSuccess,
  onError,
  className = "",
  label = "Proceed to Checkout",
}: RazorpayButtonProps) {
  const [isProcessing, setIsProcessing] = useState(false);

  const handlePayment = useCallback(async () => {
    if (!currentUser) {
      toast.error("Please log in to complete checkout.");
      return;
    }

    if (cart.length === 0) {
      toast.error("Your cart is empty.");
      return;
    }

    setIsProcessing(true);

    try {
      // Step 1: Create a Razorpay order on the server
      const orderRes = await fetch("/api/payment/create-order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          amount,
          currency: "INR",
          receipt: `lumina_ord_${Date.now()}`,
          notes: {
            userId: currentUser.id,
            userName: currentUser.name || "",
          },
        }),
      });

      if (!orderRes.ok) {
        const err = await orderRes.json();
        throw new Error(err.error || "Failed to create payment order");
      }

      const orderData = await orderRes.json();

      // Step 2: Load Razorpay checkout script dynamically
      await loadRazorpayScript();

      // Step 3: Configure Razorpay checkout options
      const options = {
        key: orderData.key_id,
        amount: orderData.amount, // Amount in paise
        currency: orderData.currency,
        name: "Lumina Essentials",
        description: `Order for ${currentUser.name || "Customer"}`,
        order_id: orderData.id,
        prefill: {
          name: currentUser.name || "",
          email: currentUser.email || "",
          contact: currentUser.phone || "",
        },
        theme: {
          color: "#4F46E5", // Indigo-600
        },
        handler: async function (response: any) {
          // Step 4: Verify payment on the server
          try {
            const verifyRes = await fetch("/api/payment/verify", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                orderId: response.razorpay_order_id,
                paymentId: response.razorpay_payment_id,
                signature: response.razorpay_signature,
              }),
            });

            const verifyData = await verifyRes.json();

            if (!verifyData.verified) {
              throw new Error("Payment verification failed");
            }

            // Step 5: Create order in the database
            const orderRes = await fetch("/api/orders", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                userId: currentUser.id,
                cartItems: cart,
                paymentId: response.razorpay_payment_id,
                paymentOrderId: response.razorpay_order_id,
                paymentStatus: "paid",
              }),
            });

            if (!orderRes.ok) {
              throw new Error("Order creation failed");
            }

            const orderData = await orderRes.json();
            toast.success(`Payment successful! Order #${orderData.id.toUpperCase()} placed.`);
            onSuccess();
          } catch (err: any) {
            toast.error(err.message || "Payment succeeded but order creation failed.");
            onError?.(err.message);
          }
        },
        modal: {
          ondismiss: function () {
            toast.info("Payment cancelled.");
            setIsProcessing(false);
            onError?.("Payment cancelled by user");
          },
        },
      };

      // Step 6: Open Razorpay checkout modal
      const rzp = new window.Razorpay(options);

      rzp.on("payment.failed", function (response: any) {
        toast.error(`Payment failed: ${response.error.description}`);
        setIsProcessing(false);
        onError?.(response.error.description);
      });

      rzp.open();
    } catch (err: any) {
      toast.error(err.message || "Payment initiation failed. Please try again.");
      setIsProcessing(false);
      onError?.(err.message);
    }
  }, [currentUser, cart, amount, onSuccess, onError]);

  return (
    <Button
      onClick={handlePayment}
      disabled={isProcessing}
      className={`w-full bg-orange-500 hover:bg-orange-600 text-white font-bold py-3 rounded-xl shadow-lg flex items-center justify-center gap-2 cursor-pointer text-sm ${className}`}
    >
      {isProcessing ? (
        <>
          <Loader2 className="size-4 animate-spin" />
          Processing...
        </>
      ) : (
        <>
          <ShoppingBag className="size-4" />
          {label}
        </>
      )}
    </Button>
  );
}

/**
 * Dynamically load Razorpay checkout script
 */
function loadRazorpayScript(): Promise<void> {
  return new Promise((resolve, reject) => {
    if (window.Razorpay) {
      resolve();
      return;
    }

    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.async = true;
    script.onload = () => resolve();
    script.onerror = () => reject(new Error("Failed to load Razorpay SDK"));
    document.body.appendChild(script);
  });
}
