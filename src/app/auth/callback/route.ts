import { NextResponse, type NextRequest } from "next/server";
import { createClient } from "@/lib/supabase/server";

// Turns the code in an email link into a logged-in session.
export async function GET(request: NextRequest) {
    const { searchParams } = request.nextUrl;
    const code = searchParams.get("code");
    // Only known destinations, so the link cannot redirect to another site.
    const next = searchParams.get("next") === "/reset-password" ? "/reset-password" : "/home";

    if (code) {
        const supabase = await createClient();
        const { error } = await supabase.auth.exchangeCodeForSession(code);
        if (!error) return NextResponse.redirect(new URL(next, request.url));
    }

    return NextResponse.redirect(new URL("/forgot-password?expired=1", request.url));
}