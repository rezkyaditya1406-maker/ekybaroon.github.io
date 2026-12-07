export const dynamic = "force-dynamic";

export async function GET() {
  const config = JSON.stringify({
    url: process.env.NEXT_PUBLIC_SUPABASE_URL || "",
    anonKey: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "",
    adminUrl: "/admin"
  }).replace(/</g, "\\u003c");

  return new Response(`window.PORTFOLIO_SUPABASE_CONFIG = ${config};`, {
    headers: {
      "Cache-Control": "no-store",
      "Content-Type": "text/javascript; charset=utf-8"
    }
  });
}
