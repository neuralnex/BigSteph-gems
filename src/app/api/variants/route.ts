import type { NextRequest } from "next/server";
import { getCartVariants } from "@/lib/catalog";

/** Current price and stock for the items in a cart: /api/variants?ids=1,2,3 */
export async function GET(request: NextRequest) {
  const ids = (request.nextUrl.searchParams.get("ids") ?? "")
    .split(",")
    .map(Number)
    .filter((id) => Number.isInteger(id) && id > 0 && id < 2_147_483_647)
    .slice(0, 50);

  try {
    return Response.json({ variants: await getCartVariants(ids) });
  } catch (error) {
    console.error("Could not load cart variants", error);
    return Response.json({ message: "Could not check your cart. Try again in a moment." }, { status: 500 });
  }
}
