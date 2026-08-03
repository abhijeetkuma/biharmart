import { cardClass, inputClass, labelClass, primaryButtonClass } from "@/lib/adminUi";

export default async function AdminLogin({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const { error } = await searchParams;

  return (
    <div className="min-h-screen flex items-center justify-center bg-admin-bg p-8 font-sans">
      <div className="w-full max-w-sm">
        <div className="mb-6 text-center">
          <p className="text-2xl font-semibold tracking-tight text-admin-ink">Bihar Mart</p>
          <p className="text-sm text-admin-ink-subtle">Admin Panel</p>
        </div>
        <form action="/api/admin/login" method="POST" className={`${cardClass} flex flex-col gap-4 p-8`}>
          <h1 className="text-lg font-semibold text-admin-ink">Log in</h1>
          {error && (
            <p className="rounded-md bg-[#d03b3b]/10 px-3 py-2 text-sm text-[#d03b3b]">
              Invalid username or password.
            </p>
          )}
          <label className={labelClass}>
            Username
            <input name="username" required autoFocus className={inputClass} />
          </label>
          <label className={labelClass}>
            Password
            <input name="password" type="password" required className={inputClass} />
          </label>
          <button type="submit" className={`${primaryButtonClass} mt-2 w-full`}>
            Log in
          </button>
        </form>
      </div>
    </div>
  );
}
