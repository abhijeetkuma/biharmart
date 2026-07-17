import Link from "next/link";

export default function Home() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center gap-8 p-8">
      <h1 className="text-4xl font-bold">Bihar Mart</h1>
      <p className="text-lg text-center max-w-xl">
        Directory of shops, offices and companies across Bihar.
      </p>
      <div className="flex gap-4 flex-wrap justify-center">
        <Link href="/shops" className="rounded-lg border border-solid border-black/8 dark:border-white/[.145] px-6 py-3 hover:bg-[#f2f2f2] dark:hover:bg-[#1a1a1a]">
          Shops
        </Link>
        <Link href="/office" className="rounded-lg border border-solid border-black/8 dark:border-white/[.145] px-6 py-3 hover:bg-[#f2f2f2] dark:hover:bg-[#1a1a1a]">
          Office
        </Link>
        <Link href="/company" className="rounded-lg border border-solid border-black/8 dark:border-white/[.145] px-6 py-3 hover:bg-[#f2f2f2] dark:hover:bg-[#1a1a1a]">
          Company
        </Link>
      </div>
    </div>
  );
}
