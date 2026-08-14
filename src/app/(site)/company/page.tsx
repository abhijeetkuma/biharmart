import { containerClass } from "@/lib/siteUi";

export default function Company() {
  return (
    <div className={`${containerClass} py-16 sm:py-24 text-center flex flex-col items-center gap-3`}>
      <h1 className="text-3xl font-bold tracking-tight text-[#FFAB00]">Company</h1>
      <p className="text-gray-600 max-w-md">Company listings are coming soon.</p>
    </div>
  );
}
