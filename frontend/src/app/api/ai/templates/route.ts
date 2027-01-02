import { draftTemplates, isDraftRequest, AiError } from "@/server/ai/draftTemplates";

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ message: "Send the request as JSON." }, { status: 400 });
  }
  if (!isDraftRequest(body)) {
    return Response.json({ message: "The request is missing a field or has an unknown value." }, { status: 400 });
  }
  try {
    return Response.json(await draftTemplates(body), { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    if (error instanceof AiError) return Response.json({ message: error.message }, { status: error.status });
    return Response.json({ message: "Something went wrong on the server." }, { status: 500 });
  }
}
