import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="flex min-h-[70vh] flex-col items-center justify-center px-4 text-center">
      <span className="rounded-full bg-orange-100 px-3 py-1 text-xs font-semibold text-primary-700">
        404
      </span>
      <h1 className="mt-3 font-display text-3xl font-bold text-secondary">Page not found</h1>
      <p className="mt-2 max-w-md text-sm text-gray-600">
        The page you are looking for does not exist or has been moved.
      </p>
      <Link href="/" className="mt-6">
        <Button>Back to Home</Button>
      </Link>
    </div>
  );
}
