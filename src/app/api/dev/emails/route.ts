import { readLocalEmailPreviews } from "@/modules/auth/providers/local-preview-email.provider";
import { readFakeEmailPreviews } from "@/modules/auth/providers/fake-email.provider";

export async function GET(): Promise<Response> {
  if (process.env.NODE_ENV !== "development") return new Response(null, { status: 404 });
  const previews = process.env.EMAIL_PROVIDER === "fake" ? readFakeEmailPreviews() : readLocalEmailPreviews();
  return Response.json(previews, {
    headers: {
      "Cache-Control": "no-store, private",
      "Referrer-Policy": "no-referrer",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
