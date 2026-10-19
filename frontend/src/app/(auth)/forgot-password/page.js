import ForgotPasswordForm from "@/components/auth/ForgotPasswordForm";

export const metadata = {
  title: "Forgot Password | SELAIGOR",
  description: "Request a password reset link for your SELAIGOR account.",
};

export default function ForgotPasswordPage() {
  return (
    <main className="flex min-h-[calc(100vh-80px)] items-center justify-center bg-[#faf8f6] px-4 py-12">
      <ForgotPasswordForm />
    </main>
  );
}
