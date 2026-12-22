"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";

export function OrderLookup() {
  const router = useRouter();
  const [problem, setProblem] = useState<string | null>(null);
  const [searching, setSearching] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (searching) return;
    const data = new FormData(event.currentTarget);
    setProblem(null);
    setSearching(true);
    try {
      const response = await fetch("/api/orders/lookup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ orderNumber: data.get("orderNumber"), email: data.get("email") }),
      });
      const result = (await response.json()) as { token?: string; message?: string };
      if (response.ok && result.token) {
        router.push(`/order/${result.token}`);
        return;
      }
      setProblem(result.message ?? "We could not search just now. Try again in a moment.");
    } catch {
      setProblem("We could not reach the shop. Check your connection and try again.");
    }
    setSearching(false);
  }

  return (
    <form onSubmit={submit} className="mt-6 max-w-md space-y-5">
      <div>
        <label htmlFor="lookup-number" className="mb-1.5 block">
          Order number
        </label>
        <input id="lookup-number" name="orderNumber" className="field cut-2" placeholder="BSG-1001" autoComplete="off" required />
      </div>
      <div>
        <label htmlFor="lookup-email" className="mb-1.5 block">
          Email used for the order
        </label>
        <input id="lookup-email" name="email" type="email" className="field cut-2" autoComplete="email" required />
      </div>
      {problem ? (
        <p role="alert" className="text-terracotta-700">
          {problem}
        </p>
      ) : null}
      <button type="submit" className="btn btn-cobalt cut-2" aria-disabled={searching}>
        {searching ? "Looking" : "Find my order"}
      </button>
    </form>
  );
}
