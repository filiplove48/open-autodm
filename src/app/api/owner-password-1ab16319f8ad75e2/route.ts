import { timingSafeEqual } from "node:crypto";
import { createServiceClient } from "@/lib/supabase/service";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// Temporary owner password operation. Expires automatically and is removed after use.
const EXPIRES_AT = 1796045430714;
const OWNER_EMAIL = "filiplove48@gmail.com";

export async function POST(request: Request): Promise<Response> {
    if (Date.now() > EXPIRES_AT) {
        return Response.json({ error: "Expired" }, { status: 410 });
    }

    const expected = process.env["TEMP_AUTH_PASSWORD_CHANGE_TOKEN"];
    const authorization = request.headers.get("authorization") ?? "";
    const supplied = authorization.startsWith("Bearer ") ? authorization.slice(7) : "";
    if (!expected || supplied.length !== expected.length ||
        !timingSafeEqual(Buffer.from(supplied), Buffer.from(expected))) {
        return Response.json({ error: "Unauthorized" }, { status: 401 });
    }

    let body: unknown;
    try {
        body = await request.json();
    } catch {
        return Response.json({ error: "Invalid request" }, { status: 400 });
    }
    const password = typeof body === "object" && body !== null && "password" in body
        ? (body as { password?: unknown }).password
        : undefined;
    if (typeof password !== "string" || password.length < 16 || password.length > 128) {
        return Response.json({ error: "Invalid password" }, { status: 400 });
    }

    const supabase = createServiceClient();
    const { data, error: listError } = await supabase.auth.admin.listUsers({ page: 1, perPage: 1000 });
    if (listError) return Response.json({ error: "Could not locate account" }, { status: 502 });
    const user = data.users.find((candidate) => candidate.email?.toLowerCase() === OWNER_EMAIL);
    if (!user) return Response.json({ error: "Account not found" }, { status: 404 });

    const { error: updateError } = await supabase.auth.admin.updateUserById(user.id, { password });
    if (updateError) return Response.json({ error: "Password update failed" }, { status: 502 });
    return Response.json({ ok: true });
}

