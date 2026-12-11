import { cartCount } from "@/lib/cart";

/** Item count for the header bag badge, fetched by the browser so pages stay static. */
export async function GET() {
  const count = await cartCount();
  return Response.json({ count }, { headers: { "Cache-Control": "private, no-store" } });
}
