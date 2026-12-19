import { createSupabaseClient } from "@/lib/supabase";

export async function POST(request: Request) {
  const supabase = createSupabaseClient();
  const body = await request.json();
  const { client_id, fy, doc_category } = body;

  if (!client_id || !fy || !doc_category) {
    return new Response(
      JSON.stringify({ error: "client_id, fy, and doc_category are required" }),
      { status: 400, headers: { "Content-Type": "application/json" } },
    );
  }

  const magic_token = crypto.randomUUID();

  const { data, error } = await supabase
    .from("pbc_requests")
    .insert({
      client_id,
      fy,
      doc_category,
      magic_token,
      status: "REQUESTED",
    })
    .select()
    .single();

  if (error) {
    return new Response(JSON.stringify({ error: error.message }), {
      status: 500,
      headers: { "Content-Type": "application/json" },
    });
  }

  return new Response(
    JSON.stringify({ ...(data as Record<string, unknown>), magic_token }),
    { headers: { "Content-Type": "application/json" } },
  );
}
