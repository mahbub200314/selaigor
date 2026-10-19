
"use client";
import api from "@/lib/axios";
import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { getPostAuthDestination } from "@/lib/authNavigation";


const initialForm = {
  name: "",
  number: "",
  email: "",
  password: "",
  confirmPassword: "",
};

export default function SignupForm() {
  const router = useRouter();
  const [nextPath, setNextPath] = useState("");
  const [form, setForm] = useState(initialForm);
  const [agreed, setAgreed] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [showSuccess, setShowSuccess] = useState(false);

  useEffect(() => {
    const destination = new URLSearchParams(window.location.search).get("next");
    if (destination?.startsWith("/") && !destination.startsWith("//")) {
      setNextPath(destination);
    }
  }, []);

  const updateField = (e) => {
    const { name, value } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));

    setSubmitted(false);
  };

  // Name must contain at least 3 words
  const nameValid =
    form.name.trim().length >= 3

  // Accepts 01XXXXXXXXX, 8801XXXXXXXXX, +8801XXXXXXXXX
  const normalizedNumber = form.number.replace(/[\s-]/g, "");
  const numberValid =
    /^(?:\+?88)?01[3-9]\d{8}$/.test(normalizedNumber);

  const emailValid =
    /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim());

  const passwordValid = form.password.length >= 8;

  const passwordsMatch =
    form.confirmPassword.length > 0 &&
    form.password === form.confirmPassword;

  const formValid =
    nameValid &&
    numberValid &&
    emailValid &&
    passwordValid &&
    passwordsMatch &&
    agreed;

  
const handleSubmit = async (e) => {
  e.preventDefault();

  if (!formValid || loading) return;

  setLoading(true);
  setErrorMessage("");
  setSuccessMessage("");
  setSubmitted(false);

  // Store phone numbers in a consistent local format.
  const phone = normalizedNumber.replace(/^\+?88/, "");

  try {
    const response = await api.post("/auth/signup", {
      name: form.name.trim(),
      phone,
      email: form.email.trim().toLowerCase(),
      password: form.password,
    });

        const { token, user } = response.data;

      // Signup API token দিলে সেটি save করো
      if (token) {
        sessionStorage.setItem("authToken", token);
      }

      if (user) {
        sessionStorage.setItem("authUser", JSON.stringify(user));
      }

      if (token) {
        window.dispatchEvent(new Event("auth:changed"));
      }

      setSuccessMessage(
        response.data.message || "Account created successfully!"
      );

      setSubmitted(true);
      setForm(initialForm);
      setAgreed(false);
      setShowSuccess(true);
  } catch (error) {
    if (error.response) {
      setErrorMessage(
        error.response.data?.message || "Signup failed."
      );
    } else if (error.code === "ECONNABORTED") {
      setErrorMessage("Request timed out. Please try again.");
    } else {
      setErrorMessage(
        "Unable to connect to the server. Please try again."
      );
    }
  } finally {
    setLoading(false);
  }
};


  const inputClass =
    "w-full rounded-xl border border-stone-200 bg-white px-4 py-3 text-sm text-stone-800 outline-none transition placeholder:text-stone-400 focus:border-rose-400 focus:ring-4 focus:ring-rose-100";

  const labelClass =
    "mb-2 block text-sm font-medium text-stone-700";

  return (
    <section className="flex min-h-screen items-center justify-center bg-[#faf7f5] px-4 py-10 sm:px-6">
      
    
      {showSuccess && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 px-4">
          <div
            role="dialog"
            aria-modal="true"
            className="w-full max-w-sm rounded-2xl bg-white p-8 text-center shadow-2xl"
          >
            <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-full bg-green-100 text-3xl text-green-600">
              ✓
            </div>

            <h2 className="text-2xl font-bold text-gray-900">
              You created account successfully!
            </h2>

            <p className="mt-3 text-sm text-gray-500">
              Welcome! Your account has been created successfully.
            </p>

            <button
              type="button"
              onClick={() => router.push(getPostAuthDestination("/profile/userProfile"))}
              className="mt-7 w-full rounded-xl bg-rose-700 px-5 py-3.5 font-semibold text-white transition hover:bg-rose-800"
            >
              {nextPath ? "Continue" : "Go to Profile"}
            </button>
          </div>
        </div>
      )}

      
      <div className="w-full max-w-lg rounded-3xl border border-stone-100 bg-white p-6 shadow-xl shadow-stone-200/40 sm:p-9">
        {/* Brand */}
        <div className="mb-7 text-center">
          <Link
            href="/"
            className="flex items-center justify-center"
          >
            <Image src="/selaigor1.png" width={100} height={100} alt="selaigor"
            className="border-2 border-gray-300 rounded-[1rem]"
            />
          </Link>

          <p className="mt-2 text-sm text-stone-500">
            Wear your elegance, every day.
          </p>
        </div>

        <div className="mb-7">
          <h1 className="font-serif text-3xl font-semibold text-stone-900">
            Create an account
          </h1>

          <p className="mt-2 text-sm text-stone-500">
            Sign up to discover your favourite styles.
          </p>
        </div>

        <form onSubmit={handleSubmit} noValidate>
          {/* Full Name */}
          <div className="mb-5">
            <label htmlFor="name" className={labelClass}>
              Full Name
            </label>

            <input
              id="name"
              name="name"
              type="text"
              autoComplete="name"
              placeholder="Enter your full name"
              value={form.name}
              onChange={updateField}
              className={inputClass}
              required
              aria-invalid={form.name.length > 0 && !nameValid}
            />

            {form.name.length > 0 && !nameValid && (
              <p className="mt-1.5 text-xs text-red-600">
                Please enter at least 3 characters in your name.
              </p>
            )}
          </div>

          {/* Phone Number */}
          <div className="mb-5">
            <label htmlFor="number" className={labelClass}>
              Mobile Number
            </label>

            <input
              id="number"
              name="number"
              type="tel"
              inputMode="tel"
              autoComplete="tel"
              placeholder="01XXXXXXXXX"
              value={form.number}
              onChange={updateField}
              className={inputClass}
              required
              aria-invalid={
                form.number.length > 0 && !numberValid
              }
            />

            {form.number.length > 0 && !numberValid && (
              <p className="mt-1.5 text-xs text-red-600">
                Enter a valid Bangladeshi mobile number.
              </p>
            )}
          </div>

          {/* Email */}
          <div className="mb-5">
            <label htmlFor="email" className={labelClass}>
              Email Address
            </label>

            <input
              id="email"
              name="email"
              type="email"
              autoComplete="email"
              placeholder="you@example.com"
              value={form.email}
              onChange={updateField}
              className={inputClass}
              required
              aria-invalid={
                form.email.length > 0 && !emailValid
              }
            />

            {form.email.length > 0 && !emailValid && (
              <p className="mt-1.5 text-xs text-red-600">
                Please enter a valid email address.
              </p>
            )}
          </div>

          {/* Password */}
          <div className="mb-5">
            <label htmlFor="password" className={labelClass}>
              Password
            </label>

            <div className="relative">
              <input
                id="password"
                name="password"
                type={showPassword ? "text" : "password"}
                autoComplete="new-password"
                placeholder="At least 8 characters"
                value={form.password}
                onChange={updateField}
                className={`${inputClass} pr-20`}
                required
                minLength={8}
                aria-invalid={
                  form.password.length > 0 && !passwordValid
                }
              />

              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-xs font-medium text-stone-500 hover:text-rose-700"
              >
                {showPassword ? "Hide" : "Show"}
              </button>
            </div>

            {form.password.length > 0 && !passwordValid && (
              <p className="mt-1.5 text-xs text-red-600">
                Password must be at least 8 characters.
              </p>
            )}
          </div>

          {/* Confirm Password */}
          <div className="mb-5">
            <label
              htmlFor="confirmPassword"
              className={labelClass}
            >
              Confirm Password
            </label>

            <div className="relative">
              <input
                id="confirmPassword"
                name="confirmPassword"
                type={showConfirmPassword ? "text" : "password"}
                autoComplete="new-password"
                placeholder="Re-enter your password"
                value={form.confirmPassword}
                onChange={updateField}
                className={`${inputClass} pr-20`}
                required
                aria-invalid={
                  form.confirmPassword.length > 0 &&
                  !passwordsMatch
                }
              />

              <button
                type="button"
                onClick={() =>
                  setShowConfirmPassword((prev) => !prev)
                }
                className="absolute right-4 top-1/2 -translate-y-1/2 text-xs font-medium text-stone-500 hover:text-rose-700"
              >
                {showConfirmPassword ? "Hide" : "Show"}
              </button>
            </div>

            {form.confirmPassword.length > 0 &&
              !passwordsMatch && (
                <p className="mt-1.5 text-xs text-red-600">
                  Passwords do not match.
                </p>
              )}

            {passwordsMatch && (
              <p className="mt-1.5 text-xs text-green-700">
                Passwords match.
              </p>
            )}
          </div>

          {/* Terms & Conditions */}
          <label className="mb-6 flex cursor-pointer items-start gap-3 text-sm text-stone-600">
            <input
              type="checkbox"
              checked={agreed}
              onChange={(e) => {
                setAgreed(e.target.checked);
                setSubmitted(false);
              }}
              className="mt-1 h-4 w-4 shrink-0 accent-rose-700"
              required
            />

            <span>
              I agree to the{" "}
              <Link
                href="/terms"
                className="font-medium text-rose-700 underline underline-offset-2 cursor-pointer"
              >
                Terms & Conditions
              </Link>{" "}
              and{" "}
              <Link
                href="/privacy"
                className="font-medium text-rose-700 underline underline-offset-2"
              >
                Privacy Policy
              </Link>
              .
            </span>
          </label>
          
          {/* succes or error message */}
          {errorMessage && (
            <p role="alert" className="mb-4 text-sm text-red-600">
              {errorMessage}
            </p>
          )}

          {successMessage && (
            <p role="status" className="mb-4 text-sm text-green-700">
              {successMessage}
            </p>
          )}

          {/* Signup Button */}
          <button
            type="submit"
           disabled={!formValid || loading}
            className="w-full rounded-xl bg-rose-700 px-5 py-3.5 text-sm font-semibold text-white transition duration-300 hover:bg-rose-800 disabled:cursor-not-allowed disabled:bg-stone-300 disabled:text-stone-500"
          >
            {loading ? "Creating Account..." : "Create Account"}
          </button>

         
        </form>

        {/* Login Link */}
        <p className="mt-7 text-center text-sm text-stone-600">
          Already have an account?{" "}
          <Link
            href={nextPath ? `/login?next=${encodeURIComponent(nextPath)}` : "/login"}
            className="font-semibold text-rose-700 hover:text-rose-900"
          >
            Login now
          </Link>
        </p>
      </div>
    </section>
  );
}
