import type { Metadata } from "next";
import { OrderLookup } from "@/components/order-lookup";
import { RingSizeFinder } from "@/components/ring-size-finder";
import { formatPrice } from "@/lib/format";
import { deliveryMethods } from "@/lib/shop-config";

export const metadata: Metadata = {
  title: "Ring sizes, delivery, and orders",
  description: "Find your ring size at home, see delivery prices, and look up an order.",
};

export default function HelpPage() {
  return (
    <div className="px-gutter pt-6 pb-24 md:pt-10">
      <h1 className="flush text-[clamp(3rem,9vw,8.5rem)] text-terracotta-600">Help</h1>

      <div className="mt-10 grid gap-x-16 gap-y-16 md:mt-14 lg:grid-cols-3">
        <section id="ring-size" aria-labelledby="ring-size-title" className="max-w-md">
          <h2 id="ring-size-title" className="text-4xl">
            Ring sizes
          </h2>
          <div className="mt-5">
            <RingSizeFinder />
          </div>
        </section>

        <section id="delivery" aria-labelledby="delivery-title" className="max-w-md">
          <h2 id="delivery-title" className="text-4xl">
            Delivery
          </h2>
          <dl className="mt-5 space-y-5">
            {deliveryMethods.map((method) => (
              <div key={method.id} className="flex items-baseline justify-between gap-4">
                <dt>
                  <span className="block font-medium">
                    {method.zone === "home" ? `US ${method.label.toLowerCase()}` : method.label}
                  </span>
                  <span className="text-muted">
                    {method.minDays} to {method.maxDays} business days
                  </span>
                </dt>
                <dd className="tabular-nums">
                  {method.costCents === 0 ? "Free" : formatPrice(method.costCents)}
                </dd>
              </div>
            ))}
          </dl>
          <p className="mt-6 text-muted">International prices do not include import duties.</p>
        </section>

        <section id="find-order" aria-labelledby="find-order-title" className="max-w-md">
          <h2 id="find-order-title" className="text-4xl">
            Find an order
          </h2>
          <OrderLookup />
        </section>
      </div>
    </div>
  );
}
