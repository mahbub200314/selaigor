import ResetPasswordForm from "@/components/auth/ResetPasswordForm";

export const metadata = {
  title: "Reset Password | SELAIGOR",
  description: "Choose a new password for your SELAIGOR account.",
};

export const instant = false;

export default async function ResetPasswordPage({ searchParams }) {
  const { token } = await searchParams;

  return (
    <main className="flex min-h-[calc(100vh-80px)] items-center justify-center bg-[#faf8f6] px-4 py-12">
      <ResetPasswordForm token={typeof token === "string" ? token : ""} />
    </main>
  );
}
