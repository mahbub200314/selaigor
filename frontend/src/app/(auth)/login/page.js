import LoginForm from "@/components/auth/loginForm";


export const metadata = {
  title: "Login | SELAIGOR",
  description:
    "Login to your SELAIGOR account and continue shopping.",
};

export default function LoginPage() {
  return (
    <main className="flex min-h-[calc(100vh-80px)] items-center justify-center bg-[#faf8f6] px-4 py-12">
      <LoginForm/>
    </main>
  );
}
