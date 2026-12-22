import { z } from "zod";
import { findOrderToken } from "@/lib/orders";

const lookupSchema = z.object({
  orderNumber: z.string().trim().min(1).max(40),
  email: z.string().trim().min(3).max(254),
});

export async function POST(request: Request) {
  const body: unknown = await request.json().catch(() => null);
  const parsed = lookupSchema.safeParse(body);
  if (!parsed.success) {
    return Response.json({ message: "Enter your order number and email address." }, { status: 400 });
  }

  try {
    const token = await findOrderToken(parsed.data.orderNumber, parsed.data.email);
    if (!token) {
      return Response.json(
        { message: "No order matches that number and email. Check both and try again." },
        { status: 404 },
      );
    }
    return Response.json({ token });
  } catch (error) {
    console.error("Could not look up order", error);
    return Response.json({ message: "We could not search just now. Try again in a moment." }, { status: 500 });
  }
}
