import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import { type NextRequest } from "next/server";

// 구글 등 OAuth Provider 전용 콜백. 이메일 OTP는 app/auth/confirm/route.ts에서 별도 처리한다.
export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const code = searchParams.get("code");
  const next = searchParams.get("next") ?? "/protected";

  if (code) {
    const supabase = await createClient();
    const { error } = await supabase.auth.exchangeCodeForSession(code);

    if (!error) {
      redirect(next);
    }

    redirect(`/auth/error?error=${encodeURIComponent(error.message)}`);
  }

  // 사용자가 구글 동의 화면에서 취소한 경우 등 code 없이 error 파라미터만 오는 경우 처리
  const oauthError =
    searchParams.get("error_description") ?? searchParams.get("error");
  redirect(
    `/auth/error?error=${encodeURIComponent(oauthError ?? "No code provided")}`,
  );
}
