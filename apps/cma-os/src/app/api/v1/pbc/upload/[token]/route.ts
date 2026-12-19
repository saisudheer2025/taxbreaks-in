import { createSupabaseClient } from "@/lib/supabase";

export async function PUT(
  request: Request,
  { params }: { params: Promise<{ token: string }> },
) {
  const { token } = await params;
  const supabase = createSupabaseClient();

  // Verify token exists
  const { data: existing } = await supabase
    .from("pbc_requests")
    .select("id, status")
    .eq("magic_token", token)
    .single();
  if (!existing) {
    return new Response(JSON.stringify({ error: "Invalid upload token" }), {
      status: 404,
      headers: { "Content-Type": "application/json" },
    });
  }

  // Parse multipart form
  const formData = await request.formData();
  const file = formData.get("file") as File | null;
  if (!file) {
    return new Response(JSON.stringify({ error: "No file provided" }), {
      status: 400,
      headers: { "Content-Type": "application/json" },
    });
  }

  // In MVP, store file reference. Production: encrypt + upload to S3 Mumbai (ap-south-1).
  const fileUrl = `/pbc/uploads/${token}/${file.name}`;

  const { error } = await supabase
    .from("pbc_requests")
    .update({
      status: "UPLOADED",
      file_url: fileUrl,
      updated_at: new Date().toISOString(),
    })
    .eq("magic_token", token);

  if (error) {
    return new Response(JSON.stringify({ error: error.message }), {
      status: 500,
      headers: { "Content-Type": "application/json" },
    });
  }

  return new Response(
    JSON.stringify({ success: true, file_url: fileUrl }),
    { headers: { "Content-Type": "application/json" } },
  );
}
