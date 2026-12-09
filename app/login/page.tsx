
"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  Eye,
  EyeOff,
  LockKeyhole,
  Mail,
  Sparkles,
  CalendarDays,
  Users,
  Ticket,
  Check,
} from "lucide-react";

export default function LoginPage() {
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleLogin = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ email, password }),
      });

      const data = await response.json();

      if (!response.ok) {
        setError(
          data.message || data.error || "Invalid email or password."
        );
        return;
      }

      router.push("/dashboard");
      router.refresh();
    } catch {
      setError("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="relative min-h-dvh w-full overflow-x-hidden bg-[#DAF7EC] lg:grid lg:grid-cols-2">

      {/* LEFT PANEL - Desktop */}
      <section className="relative hidden min-h-dvh flex-col justify-between overflow-hidden bg-[#DAF7EC] px-10 py-10 lg:flex xl:px-16 xl:py-12">

        {/* Decorative Background */}
        <div className="pointer-events-none absolute -left-32 top-1/3 h-80 w-80 rounded-full bg-[#E8FF78]/70 blur-3xl" />

        <div className="pointer-events-none absolute -bottom-32 -right-20 h-96 w-96 rounded-full bg-[#FF5A36]/10 blur-3xl" />

        {/* Logo */}
        <Link href="/" className="relative z-10 flex w-fit items-center gap-2">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#FF5A36] text-white">
            <Sparkles size={23} />
          </div>

          <span className="text-2xl font-black tracking-tight text-[#171717]">
            eventflow<span className="text-[#FF5A36]">.</span>
          </span>
        </Link>

        {/* Main Content */}
        <div className="relative z-10 my-10 max-w-xl">

          <span className="mb-6 inline-flex items-center gap-2 rounded-full bg-[#E8FF78] px-4 py-2 text-xs font-bold uppercase tracking-wider text-[#171717]">
            <Sparkles size={14} />
            Events made effortless
          </span>

          <h1 className="text-5xl font-black leading-[1.12] tracking-tight text-[#171717] xl:text-6xl">
            Your events.
            <br />
            Your people.
            <br />
            <span className="text-[#FF5A36]">One platform.</span>
          </h1>

          <p className="mt-6 max-w-md text-base leading-7 text-[#555B56] xl:text-lg">
            Everything you need to create beautiful events,
            manage registrations and bring people together.
          </p>

          {/* Feature Cards */}
          <div className="mt-10 grid max-w-lg grid-cols-2 gap-3">

            <div className="rounded-2xl border border-black/5 bg-white/80 p-4 backdrop-blur-sm">
              <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-xl bg-[#E8FF78]">
                <CalendarDays size={20} />
              </div>

              <p className="font-bold text-[#171717]">
                Create events
              </p>

              <p className="mt-1 text-xs text-gray-500">
                Build and publish events.
              </p>
            </div>

            <div className="rounded-2xl border border-black/5 bg-white/80 p-4 backdrop-blur-sm">
              <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-xl bg-[#FF5A36]/10">
                <Users size={20} className="text-[#FF5A36]" />
              </div>

              <p className="font-bold text-[#171717]">
                Manage people
              </p>

              <p className="mt-1 text-xs text-gray-500">
                Organize registrations.
              </p>
            </div>

            <div className="rounded-2xl border border-black/5 bg-white/80 p-4 backdrop-blur-sm">
              <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-xl bg-[#FF5A36]/10">
                <Ticket size={20} className="text-[#FF5A36]" />
              </div>

              <p className="font-bold text-[#171717]">
                Manage tickets
              </p>

              <p className="mt-1 text-xs text-gray-500">
                Set ticket types and limits.
              </p>
            </div>

            <div className="rounded-2xl border border-black/5 bg-white/80 p-4 backdrop-blur-sm">
              <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-xl bg-[#E8FF78]">
                <Sparkles size={20} />
              </div>

              <p className="font-bold text-[#171717]">
                Beautiful pages
              </p>

              <p className="mt-1 text-xs text-gray-500">
                Customize your event page.
              </p>
            </div>

          </div>
        </div>

        {/* Bottom Text */}
        <div className="relative z-10 flex items-center gap-2 text-sm font-medium text-[#171717]/50">
          <Check size={16} />
          Everything you need to host a great event.
        </div>
      </section>

      {/* RIGHT PANEL - Login */}
      <section className="relative flex min-h-dvh items-center justify-center bg-[#F7F8F4] px-4 py-8 sm:px-8 lg:px-10 xl:px-16">

        {/* Mobile Background Decoration */}
        <div className="pointer-events-none absolute -right-24 -top-24 h-64 w-64 rounded-full bg-[#E8FF78]/60 blur-3xl lg:hidden" />

        <div className="relative z-10 w-full max-w-[440px]">

          {/* Mobile Logo */}
          <Link
            href="/"
            className="mb-7 flex items-center justify-center gap-2 lg:hidden"
          >
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#FF5A36] text-white">
              <Sparkles size={21} />
            </div>

            <span className="text-2xl font-black tracking-tight text-[#171717]">
              eventflow<span className="text-[#FF5A36]">.</span>
            </span>
          </Link>

          {/* Login Card */}
          <div className="rounded-[24px] border border-black/5 bg-white p-5 shadow-[0_20px_70px_rgba(23,23,23,0.07)] sm:rounded-[28px] sm:p-8 lg:p-9">

            {/* Heading */}
            <div className="mb-7 text-center">

              <span className="mb-4 inline-flex items-center gap-2 rounded-full bg-[#E8FF78] px-4 py-2 text-[10px] font-bold uppercase tracking-wider text-[#171717] sm:text-xs">
                <Sparkles size={14} />
                Welcome back
              </span>

              <h1 className="text-2xl font-black leading-tight tracking-tight text-[#171717] sm:text-3xl">
                Lets get
                <br />
                <span className="text-[#FF5A36]">
                  things happening.
                </span>
              </h1>

              <p className="mx-auto mt-3 max-w-sm text-xs leading-5 text-[#737373] sm:text-sm sm:leading-6">
                Sign in to manage your events and bring
                your next big idea to life.
              </p>
            </div>

            {/* Login Form */}
            <form onSubmit={handleLogin} className="space-y-5">

              {/* Email */}
              <div>
                <label
                  htmlFor="email"
                  className="mb-2 block text-xs font-bold text-[#171717] sm:text-sm"
                >
                  Email address
                </label>

                <div className="relative">
                  <Mail
                    size={18}
                    className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
                  />

                  <input
                    id="email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    autoComplete="email"
                    required
                    className="h-12 w-full min-w-0 rounded-xl border border-gray-200 bg-[#FAFAF8] pl-11 pr-4 text-sm text-[#171717] outline-none transition placeholder:text-gray-400 focus:border-[#FF5A36] focus:ring-4 focus:ring-[#FF5A36]/10"
                  />
                </div>
              </div>

              {/* Password */}
              <div>
                <div className="mb-2 flex items-center justify-between">
                  <label
                    htmlFor="password"
                    className="block text-xs font-bold text-[#171717] sm:text-sm"
                  >
                    Password
                  </label>

                  <span className="text-[10px] font-medium text-gray-400 sm:text-xs">
                    Secure login
                  </span>
                </div>

                <div className="relative">
                  <LockKeyhole
                    size={18}
                    className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
                  />

                  <input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter your password"
                    autoComplete="current-password"
                    required
                    className="h-12 w-full min-w-0 rounded-xl border border-gray-200 bg-[#FAFAF8] pl-11 pr-12 text-sm text-[#171717] outline-none transition placeholder:text-gray-400 focus:border-[#FF5A36] focus:ring-4 focus:ring-[#FF5A36]/10"
                  />

                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={
                      showPassword ? "Hide password" : "Show password"
                    }
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 transition hover:text-[#171717]"
                  >
                    {showPassword ? (
                      <EyeOff size={18} />
                    ) : (
                      <Eye size={18} />
                    )}
                  </button>
                </div>
              </div>

              {/* Error Message */}
              {error && (
                <div
                  role="alert"
                  className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-600 sm:text-sm"
                >
                  {error}
                </div>
              )}

              {/* Submit Button */}
              <button
                type="submit"
                disabled={loading}
                className="group flex min-h-12 w-full items-center justify-center gap-2 rounded-full bg-[#FF5A36] px-4 py-3 text-sm font-bold text-white transition hover:bg-[#e94b2a] hover:shadow-lg hover:shadow-[#FF5A36]/20 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {loading ? "Signing you in..." : "Sign in to EventFlow"}

                {!loading && (
                  <ArrowRight
                    size={18}
                    className="transition-transform group-hover:translate-x-1"
                  />
                )}
              </button>
            </form>

            {/* Signup Link */}
            <div className="mt-6 border-t border-gray-100 pt-5 text-center">
              <p className="text-xs text-gray-500 sm:text-sm">
                New to EventFlow?{" "}
                <Link
                  href="/signup"
                  className="font-bold text-[#FF5A36] transition hover:text-[#171717]"
                >
                  Create an account
                </Link>
              </p>
            </div>
          </div>

          {/* Footer */}
          <p className="mt-5 text-center text-[10px] font-medium text-[#171717]/50 sm:text-xs">
            Create experiences. Bring people together.
          </p>
        </div>
      </section>
    </main>
  );
}
