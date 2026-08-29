import type { Metadata } from "next";
import Link from "next/link";
import { containerClass, primaryButtonClass } from "@/lib/siteUi";
import { buildMetadata } from "@/lib/site";

export const metadata: Metadata = buildMetadata({
  title: "Create an Account",
  description: "Create a free Biharmart account to list your business and reach customers across Bihar.",
  path: "/register",
  noindex: true,
});

const fieldClass =
  "w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm shadow-sm focus:outline-none focus:ring-2 focus:ring-black focus:border-black";
const labelClass = "flex flex-col gap-1.5 text-sm font-medium text-gray-700";

export default async function RegisterPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const { error } = await searchParams;

  return (
    <div className={`${containerClass} py-14 sm:py-20 flex justify-center`}>
      <div className="w-full max-w-sm">
        <h1 className="text-2xl font-bold text-[#FFAB00] mb-6 text-center">Create an account</h1>
        <form
          action="/api/auth/register"
          method="POST"
          className="flex flex-col gap-4 rounded-xl border border-gray-200 bg-white p-8 shadow-sm"
        >
          {error && (
            <p className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-600">
              {error}
            </p>
          )}
          <label className={labelClass}>
            Name
            <input name="name" required autoFocus className={fieldClass} />
          </label>
          <label className={labelClass}>
            Email
            <input name="email" type="email" required className={fieldClass} />
          </label>
          <label className={labelClass}>
            Phone
            <input name="phone" type="tel" className={fieldClass} />
          </label>
          <label className={labelClass}>
            Password
            <input name="password" type="password" required minLength={6} className={fieldClass} />
          </label>
          <label className={labelClass}>
            Confirm Password
            <input name="confirm_password" type="password" required minLength={6} className={fieldClass} />
          </label>
          <button type="submit" className={`${primaryButtonClass} mt-2 w-full`}>
            Register
          </button>
        </form>
        <p className="mt-4 text-center text-sm text-gray-600">
          Already have an account?{" "}
          <Link href="/login" className="font-medium text-black hover:underline">
            Log in
          </Link>
        </p>
      </div>
    </div>
  );
}
