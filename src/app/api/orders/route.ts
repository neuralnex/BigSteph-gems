import { orderRequestSchema, parseCheckout } from "@/lib/checkout-schema";
import { CheckoutProblem, placeOrder } from "@/lib/orders";

export async function POST(request: Request) {
  const body: unknown = await request.json().catch(() => null);
  const parsed = orderRequestSchema.safeParse(body);
  if (!parsed.success) {
    return Response.json(
      { message: "We could not read that order. Reload the page and try again." },
      { status: 400 },
    );
  }

  const { details, ...order } = parsed.data;
  const checkout = parseCheckout(details);
  if (!checkout.ok) {
    return Response.json(
      { message: "Check the highlighted fields.", errors: checkout.errors },
      { status: 422 },
    );
  }

  try {
    const { token } = await placeOrder({ ...order, details: checkout.data });
    return Response.json({ token }, { status: 201 });
  } catch (error) {
    if (error instanceof CheckoutProblem) {
      return Response.json({ message: error.message }, { status: 409 });
    }
    console.error("Could not place order", error);
    return Response.json(
      { message: "We could not save your order, and nothing was charged. Try again in a moment." },
      { status: 500 },
    );
  }
}
