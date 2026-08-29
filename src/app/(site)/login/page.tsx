import type { Metadata } from "next";
import Link from "next/link";
import { containerClass, primaryButtonClass } from "@/lib/siteUi";
import { buildMetadata } from "@/lib/site";

export const metadata: Metadata = buildMetadata({
  title: "Log In",
  description: "Log in to your Biharmart account to manage your business listings, enquiries and reviews.",
  path: "/login",
  noindex: true,
});

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const { error } = await searchParams;

  return (
    <div className={`${containerClass} py-14 sm:py-20 flex justify-center`}>
      <div className="w-full max-w-sm">
        <h1 className="text-2xl font-bold text-[#FFAB00] mb-6 text-center">Log in</h1>
        <form
          action="/api/auth/login"
          method="POST"
          className="flex flex-col gap-4 rounded-xl border border-gray-200 bg-white p-8 shadow-sm"
        >
          {error && (
            <p className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-600">
              Invalid email or password.
            </p>
          )}
          <label className="flex flex-col gap-1.5 text-sm font-medium text-gray-700">
            Email
            <input
              name="email"
              type="email"
              required
              autoFocus
              className="w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm shadow-sm focus:outline-none focus:ring-2 focus:ring-black focus:border-black"
            />
          </label>
          <label className="flex flex-col gap-1.5 text-sm font-medium text-gray-700">
            Password
            <input
              name="password"
              type="password"
              required
              className="w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm shadow-sm focus:outline-none focus:ring-2 focus:ring-black focus:border-black"
            />
          </label>
          <button type="submit" className={`${primaryButtonClass} mt-2 w-full`}>
            Log in
          </button>
        </form>
        <p className="mt-4 text-center text-sm text-gray-600">
          Don&apos;t have an account?{" "}
          <Link href="/register" className="font-medium text-black hover:underline">
            Register
          </Link>
        </p>
      </div>
    </div>
  );
}
