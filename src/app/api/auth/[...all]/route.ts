import { toNextJsHandler } from "better-auth/next-js";
import { dbReady } from "@/db";
import { auth } from "@/lib/auth";

const handlers = toNextJsHandler(auth);

// Make sure the local database is migrated before the first auth request.
export async function GET(request: Request) {
  await dbReady();
  return handlers.GET(request);
}

export async function POST(request: Request) {
  await dbReady();
  return handlers.POST(request);
}
