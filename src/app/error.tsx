"use client";

import Link from "next/link";
import { useEffect } from "react";

export default function ErrorPage({ error, retry }: { error: unknown; retry: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="min-h-[70svh] px-gutter pt-6 pb-20 md:pt-10">
      <h1 className="max-w-4xl text-[clamp(3rem,9vw,8.5rem)] text-terracotta-600">
        This page did not load
      </h1>
      <p className="mt-6 max-w-md text-lg">
        Something went wrong on our side. Your cart is safe, so try again in a moment.
      </p>
      <div className="mt-8 flex flex-wrap items-center gap-5">
        <button type="button" className="btn btn-cobalt cut-2" onClick={retry}>
          Try again
        </button>
        <Link href="/" className="link py-2">
          Go to the front page
        </Link>
      </div>
    </div>
  );
}
