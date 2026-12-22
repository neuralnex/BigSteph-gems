import Link from "next/link";

export default function NotFound() {
  return (
    <div className="min-h-[70svh] px-gutter pt-6 pb-20 md:pt-10">
      <h1 className="max-w-4xl text-[clamp(3rem,9vw,8.5rem)] text-terracotta-600">
        This page is not in the case
      </h1>
      <p className="mt-6 max-w-md text-lg">The piece may have been retired, or the address has a typo.</p>
      <Link href="/shop" className="btn btn-cobalt cut-2 mt-8">
        See everything in the shop
      </Link>
    </div>
  );
}
