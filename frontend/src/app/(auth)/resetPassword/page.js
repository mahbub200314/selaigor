import { redirect } from "next/navigation";

export const instant = false;

export default async function LegacyResetPasswordPage({ searchParams }) {
  const { token } = await searchParams;
  const destination =
    typeof token === "string"
      ? `/reset-password?token=${encodeURIComponent(token)}`
      : "/reset-password";

  redirect(destination);
}