import { inputClass, primaryButtonClass } from "@/lib/adminUi";

export default async function AdminLogin({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const { error } = await searchParams;

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-slate-950 p-8">
      <div className="w-full max-w-sm">
        <div className="mb-6 text-center">
          <p className="text-2xl font-bold text-slate-900 dark:text-white">Bihar Mart</p>
          <p className="text-sm text-slate-500">Admin Panel</p>
        </div>
        <form
          action="/api/admin/login"
          method="POST"
          className="flex flex-col gap-4 rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 p-8 shadow-sm"
        >
          <h1 className="text-lg font-semibold text-slate-900 dark:text-white">Log in</h1>
          {error && (
            <p className="rounded-md bg-red-50 dark:bg-red-950 px-3 py-2 text-sm text-red-600 dark:text-red-400">
              Invalid username or password.
            </p>
          )}
          <label className="flex flex-col gap-1.5 text-sm font-medium text-gray-700 dark:text-gray-300">
            Username
            <input name="username" required autoFocus className={inputClass} />
          </label>
          <label className="flex flex-col gap-1.5 text-sm font-medium text-gray-700 dark:text-gray-300">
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
