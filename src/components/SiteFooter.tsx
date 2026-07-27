import { containerClass } from "@/lib/siteUi";

export default function SiteFooter() {
  return (
    <footer className="border-t border-gray-200 bg-gray-50 mt-16">
      <div className={`${containerClass} py-8 flex flex-col sm:flex-row items-center justify-between gap-4`}>
        <p className="text-sm text-black">&copy; {new Date().getFullYear()} Bihar Mart. All rights reserved.</p>
        <p className="text-sm text-black">Directory of business listings, offices and companies across Bihar.</p>
      </div>
    </footer>
  );
}
