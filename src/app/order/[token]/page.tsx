import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { countryName } from "@/lib/countries";
import { deliveryWindow, formatDate, formatOrderNumber, formatPrice } from "@/lib/format";
import { getOrder } from "@/lib/orders";
import { findDeliveryMethod } from "@/lib/shop-config";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Your order", robots: { index: false } };

export default async function OrderPage({ params }: PageProps<"/order/[token]">) {
  const order = await getOrder((await params).token);
  if (!order) notFound();

  const method = findDeliveryMethod(order.deliveryMethod);
  const firstName = order.fullName.split(/\s+/)[0];
  const cityLine = [order.city, [order.region, order.postalCode].filter(Boolean).join(" ")]
    .filter(Boolean)
    .join(", ");

  return (
    <>
      <div className="px-gutter pt-6 md:pt-10">
        <h1 className="text-[clamp(3rem,9vw,8.5rem)] wrap-anywhere text-terracotta-600">
          Thank you, {firstName}
        </h1>
        <p className="mt-5 text-lg">
          Order {formatOrderNumber(order.id)}, placed {formatDate(order.createdAt)}
        </p>
        {order.paymentStatus === "test" ? <p className="text-lg">This is a test, so no card was charged.</p> : null}
      </div>

      <div className="grid gap-x-16 gap-y-12 px-gutter pt-10 pb-24 md:pt-14 lg:grid-cols-[minmax(0,1fr)_24rem]">
        <section aria-labelledby="items">
          <h2 id="items" className="text-3xl">
            What you ordered
          </h2>
          <ul className="mt-5 space-y-6">
            {order.items.map((item) => (
              <li key={item.id} className="grid grid-cols-[5.5rem_1fr_auto] gap-4">
                <Link
                  href={`/product/${item.slug}`}
                  tabIndex={-1}
                  aria-hidden="true"
                  className="relative block aspect-4/5 overflow-hidden bg-sand-200 cut-2"
                >
                  <Image src={item.imageSrc} alt="" fill sizes="88px" className="object-cover" />
                </Link>
                <div>
                  <Link href={`/product/${item.slug}`} className="font-medium transition-colors hover:text-cobalt-600">
                    {item.name}
                  </Link>
                  {item.option ? <p className="text-sm text-muted">{item.option}</p> : null}
                  {item.quantity > 1 ? <p className="text-sm text-muted">Quantity: {item.quantity}</p> : null}
                </div>
                <p className="tabular-nums">{formatPrice(item.unitPriceCents * item.quantity)}</p>
              </li>
            ))}
          </ul>
          <dl className="mt-8 space-y-1.5 bg-sand-200 p-6 cut-4">
            <div className="flex justify-between">
              <dt>Subtotal</dt>
              <dd className="tabular-nums">{formatPrice(order.subtotalCents)}</dd>
            </div>
            <div className="flex justify-between">
              <dt>Delivery</dt>
              <dd className="tabular-nums">
                {order.deliveryCents === 0 ? "Free" : formatPrice(order.deliveryCents)}
              </dd>
            </div>
            <div className="flex items-baseline justify-between pt-2">
              <dt className="font-medium">Total</dt>
              <dd className="sharp text-3xl tabular-nums">{formatPrice(order.totalCents)}</dd>
            </div>
          </dl>
        </section>

        <div className="space-y-9">
          <section aria-labelledby="delivery">
            <h2 id="delivery" className="text-2xl">
              Delivery
            </h2>
            {method ? (
              <p className="mt-3">
                {method.label}, expected {deliveryWindow(order.createdAt, method.minDays, method.maxDays)}
              </p>
            ) : null}
            <address className="mt-3 text-muted not-italic">
              {order.fullName}
              <br />
              {order.addressLine1}
              <br />
              {order.addressLine2 ? (
                <>
                  {order.addressLine2}
                  <br />
                </>
              ) : null}
              {cityLine}
              <br />
              {countryName(order.countryCode)}
            </address>
          </section>

          {order.giftNote ? (
            <section aria-labelledby="gift">
              <h2 id="gift" className="text-2xl">
                Gift note
              </h2>
              <p className="mt-3 whitespace-pre-line">{order.giftNote}</p>
            </section>
          ) : null}

          <section aria-labelledby="later">
            <h2 id="later" className="text-2xl">
              Come back to this order
            </h2>
            <p className="mt-3">
              Bookmark this page, or look it up with your order number and email.
            </p>
            <Link href="/help#find-order" className="link mt-1 inline-block py-2">
              Find an order
            </Link>
          </section>

          <Link href="/shop" className="btn btn-cobalt cut-2">
            Keep shopping
          </Link>
        </div>
      </div>
    </>
  );
}
