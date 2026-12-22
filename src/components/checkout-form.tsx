"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  useEffect,
  useRef,
  useState,
  type ComponentProps,
  type FocusEvent,
  type FormEvent,
  type ReactNode,
} from "react";
import { flushSync } from "react-dom";
import { CartNotices, EmptyCart } from "@/components/cart-lines";
import { clearCart, refreshCart, useCart, type CartLine } from "@/lib/cart-store";
import { parseCheckout, usStates, validateTestCard, type FieldErrors } from "@/lib/checkout-schema";
import { countries } from "@/lib/countries";
import { formatPrice } from "@/lib/format";
import { deliveryMethodsFor, findDeliveryMethod, HOME_COUNTRY, TEST_CARD } from "@/lib/shop-config";

type Status = "editing" | "sending" | "done";

const detailFields = [
  "email",
  "phone",
  "fullName",
  "addressLine1",
  "addressLine2",
  "city",
  "region",
  "postalCode",
  "country",
  "deliveryMethod",
  "giftNote",
] as const;

export function CheckoutForm() {
  const router = useRouter();
  const { lines, ready, notices, subtotalCents } = useCart();
  const [country, setCountry] = useState<string>(HOME_COUNTRY);
  const [deliveryId, setDeliveryId] = useState<string>(deliveryMethodsFor(HOME_COUNTRY)[0].id);
  const [isGift, setIsGift] = useState(false);
  const [card, setCard] = useState({ number: "", expiry: "", cvc: "" });
  const [errors, setErrors] = useState<FieldErrors>({});
  const [problem, setProblem] = useState<string | null>(null);
  const [status, setStatus] = useState<Status>("editing");
  /** Stays the same across retries, so a flaky connection cannot order twice. */
  const orderKey = useRef<string | null>(null);

  useEffect(() => {
    void refreshCart();
  }, []);

  const deliveryOptions = deliveryMethodsFor(country);
  const deliveryCents = findDeliveryMethod(deliveryId)?.costCents ?? 0;
  const totalCents = subtotalCents + deliveryCents;
  const inUs = country === HOME_COUNTRY;

  function changeCountry(next: string) {
    setCountry(next);
    setDeliveryId(deliveryMethodsFor(next)[0].id);
    setErrors((current) => ({ ...current, region: undefined, postalCode: undefined }));
  }

  /** Checks a field when the shopper leaves it, but never complains about one they skipped. */
  function checkOnBlur(event: FocusEvent<HTMLFormElement>) {
    const { name, value } = event.target as unknown as HTMLInputElement;
    if (!name || !value) return;
    const found = findErrors(event.currentTarget);
    setErrors((current) => ({ ...current, [name]: found[name] }));
  }

  /** Clears a message as soon as the field is fixed. */
  function checkOnChange(event: FormEvent<HTMLFormElement>) {
    const { name } = event.target as HTMLInputElement;
    if (!errors[name]) return;
    const found = findErrors(event.currentTarget);
    setErrors((current) => ({ ...current, [name]: found[name] }));
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (status !== "editing") return;
    const form = event.currentTarget;

    const found = findErrors(form);
    if (Object.keys(found).length > 0) {
      showErrors(form, found);
      return;
    }

    setErrors({});
    setProblem(null);
    setStatus("sending");
    orderKey.current ??= createId();

    try {
      const response = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          idempotencyKey: orderKey.current,
          expectedTotalCents: totalCents,
          items: lines.map(({ variantId, quantity }) => ({ variantId, quantity })),
          details: readDetails(form),
        }),
      });
      const result = (await response.json()) as {
        token?: string;
        message?: string;
        errors?: FieldErrors;
      };

      if (response.ok && result.token) {
        setStatus("done");
        clearCart();
        router.push(`/order/${result.token}`);
        return;
      }

      setStatus("editing");
      if (result.errors) showErrors(form, result.errors);
      if (response.status === 409) await refreshCart();
      setProblem(result.message ?? "We could not place your order. Try again in a moment.");
    } catch {
      setStatus("editing");
      setProblem("We could not reach the shop. Check your connection and try again. You will not be charged twice.");
    }
  }

  function showErrors(form: HTMLFormElement, found: FieldErrors) {
    flushSync(() => {
      setErrors(found);
      setProblem("Check the highlighted fields");
    });
    form.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus();
  }

  if (status === "done") {
    return (
      <div className="grid min-h-[60svh] place-items-center px-gutter text-center" role="status">
        <p className="sharp text-3xl">Opening your receipt</p>
      </div>
    );
  }
  if (!ready) return <div className="min-h-[60svh]" aria-busy="true" />;
  if (lines.length === 0) {
    return (
      <div className="min-h-[60svh] px-gutter py-14">
        <h1 className="sr-only">Checkout</h1>
        <CartNotices notices={notices} />
        <EmptyCart />
      </div>
    );
  }

  const summary = (
    <Summary lines={lines} subtotalCents={subtotalCents} deliveryCents={deliveryCents} totalCents={totalCents} />
  );

  return (
    <div className="grid gap-x-16 gap-y-8 px-gutter pt-6 pb-24 md:pt-10 lg:grid-cols-[minmax(0,42rem)_24rem] lg:justify-between">
      <div className="lg:col-span-2">
        <h1 className="flush mb-4 text-[clamp(3rem,9vw,8.5rem)] text-terracotta-600">Checkout</h1>
        <CartNotices notices={notices} />
      </div>

      <details className="group bg-sand-200 cut-3 lg:hidden">
        <summary className="flex min-h-15 list-none items-center justify-between gap-4 px-5 [&::-webkit-details-marker]:hidden">
          <span className="link">
            <span className="group-open:hidden">Show order</span>
            <span className="hidden group-open:inline">Hide order</span>
          </span>
          <span className="sharp text-2xl tabular-nums">{formatPrice(totalCents)}</span>
        </summary>
        <div className="px-5 pt-2 pb-6">{summary}</div>
      </details>

      <form noValidate onSubmit={submit} onBlur={checkOnBlur} onChange={checkOnChange} className="space-y-12">
        <Group title="Contact">
          <Field label="Email" name="email" type="email" autoComplete="email" error={errors.email} />
          <Field label="Phone" optional name="phone" type="tel" autoComplete="tel" error={errors.phone} />
        </Group>

        <Group title="Delivery address">
          <Labelled label="Country" name="country" error={errors.country} wide>
            <select
              id="field-country"
              name="country"
              autoComplete="country"
              className="field cut-2"
              value={country}
              onChange={(event) => changeCountry(event.target.value)}
            >
              {countries.map((option) => (
                <option key={option.code} value={option.code}>
                  {option.name}
                </option>
              ))}
            </select>
          </Labelled>
          <Field label="Full name" name="fullName" autoComplete="name" error={errors.fullName} wide />
          <Field label="Street address" name="addressLine1" autoComplete="address-line1" error={errors.addressLine1} wide />
          <Field label="Apartment, suite, or floor" optional name="addressLine2" autoComplete="address-line2" error={errors.addressLine2} wide />
          <Field label="City" name="city" autoComplete="address-level2" error={errors.city} wide={inUs} />
          {inUs ? (
            <Labelled label="State" name="region" error={errors.region}>
              <select
                id="field-region"
                name="region"
                autoComplete="address-level1"
                defaultValue=""
                className="field cut-2"
                aria-invalid={errors.region ? true : undefined}
                aria-describedby={errors.region ? "error-region" : undefined}
              >
                <option value="" disabled>
                  Choose a state
                </option>
                {usStates.map((state) => (
                  <option key={state}>{state}</option>
                ))}
              </select>
            </Labelled>
          ) : (
            <Field key="region" label="Region or province" optional name="region" autoComplete="address-level1" error={errors.region} />
          )}
          <Field
            key={inUs ? "zip" : "postcode"}
            label={inUs ? "ZIP code" : "Postal code"}
            optional={!inUs}
            name="postalCode"
            autoComplete="postal-code"
            inputMode={inUs ? "numeric" : undefined}
            error={errors.postalCode}
          />
        </Group>

        <fieldset>
          <legend className="sharp text-3xl">Delivery method</legend>
          <div className="mt-4 grid gap-2">
            {deliveryOptions.map((option) => (
              <label key={option.id} className="relative block">
                <input
                  type="radio"
                  name="deliveryMethod"
                  value={option.id}
                  checked={option.id === deliveryId}
                  onChange={() => setDeliveryId(option.id)}
                  className="peer absolute inset-0 size-full cursor-pointer appearance-none"
                />
                <span className="cut-2 pointer-events-none flex items-center justify-between gap-4 bg-white px-5 py-4 transition-colors peer-checked:bg-cobalt-600 peer-checked:text-white">
                  <span>
                    <span className="block font-medium">{option.label}</span>
                    <span className="block text-sm">
                      {option.minDays} to {option.maxDays} business days
                    </span>
                  </span>
                  <span className="tabular-nums">
                    {option.costCents === 0 ? "Free" : formatPrice(option.costCents)}
                  </span>
                </span>
              </label>
            ))}
          </div>
          <label className="mt-5 flex cursor-pointer items-center gap-3 py-1">
            <input
              type="checkbox"
              checked={isGift}
              onChange={(event) => setIsGift(event.target.checked)}
              className="size-5 accent-cobalt-600"
            />
            This is a gift
          </label>
          {isGift ? (
            <Labelled label="Note to go in the parcel" name="giftNote" error={errors.giftNote} className="mt-3">
              <textarea id="field-giftNote" name="giftNote" rows={3} maxLength={240} className="field cut-2 resize-y" />
            </Labelled>
          ) : null}
        </fieldset>

        <Group title="Payment">
          <div className="bg-sand-200 p-5 cut-3 sm:col-span-2">
            <p>
              <strong className="font-medium">Payments are in test mode.</strong> No card is charged, and only the
              test card <span className="whitespace-nowrap">{TEST_CARD}</span> is accepted.
            </p>
            <button
              type="button"
              className="link mt-1 py-1.5"
              onClick={() => {
                setCard({ number: TEST_CARD, expiry: "12 / 30", cvc: "123" });
                setErrors((current) => ({
                  ...current,
                  cardNumber: undefined,
                  cardExpiry: undefined,
                  cardCvc: undefined,
                }));
              }}
            >
              Fill in the test card
            </button>
          </div>
          <Field
            label="Card number"
            name="cardNumber"
            inputMode="numeric"
            autoComplete="off"
            maxLength={19}
            value={card.number}
            onChange={(event) => setCard({ ...card, number: groupDigits(event.target.value) })}
            error={errors.cardNumber}
            wide
          />
          <Field
            label="Expiry date"
            name="cardExpiry"
            inputMode="numeric"
            autoComplete="off"
            placeholder="MM / YY"
            maxLength={7}
            value={card.expiry}
            onChange={(event) => setCard({ ...card, expiry: formatExpiry(event.target.value, card.expiry) })}
            error={errors.cardExpiry}
          />
          <Field
            label="Security code"
            name="cardCvc"
            inputMode="numeric"
            autoComplete="off"
            maxLength={4}
            value={card.cvc}
            onChange={(event) => setCard({ ...card, cvc: event.target.value.replace(/\D/g, "") })}
            error={errors.cardCvc}
          />
        </Group>

        <div>
          {problem ? (
            <p role="alert" className="mb-4 font-medium text-terracotta-700">
              {problem}
            </p>
          ) : null}
          <button
            type="submit"
            className="btn btn-cobalt cut-2 min-h-15 w-full text-lg"
            aria-disabled={status === "sending"}
          >
            {status === "sending" ? "Placing your order" : `Place order for ${formatPrice(totalCents)}`}
          </button>
        </div>
      </form>

      <aside aria-label="Order summary" className="hidden self-start bg-sand-200 p-6 cut-4 lg:sticky lg:top-22 lg:block">
        <div className="mb-4 flex items-baseline justify-between">
          <h2 className="text-2xl">Your order</h2>
          <Link href="/cart" className="link">
            Edit cart
          </Link>
        </div>
        {summary}
      </aside>
    </div>
  );
}

function Summary({
  lines,
  subtotalCents,
  deliveryCents,
  totalCents,
}: {
  lines: CartLine[];
  subtotalCents: number;
  deliveryCents: number;
  totalCents: number;
}) {
  return (
    <>
      <ul className="space-y-4">
        {lines.map((line) => (
          <li key={line.variantId} className="grid grid-cols-[3.5rem_1fr_auto] gap-3.5">
            <span className="relative block aspect-4/5 overflow-hidden bg-sand-100 cut-2">
              <Image src={line.image} alt="" fill sizes="56px" className="object-cover" />
            </span>
            <span>
              <span className="block font-medium">{line.name}</span>
              <span className="block text-sm text-muted">
                {[line.option, line.quantity > 1 ? `Quantity: ${line.quantity}` : null].filter(Boolean).join(", ")}
              </span>
            </span>
            <span className="tabular-nums">{formatPrice(line.unitPriceCents * line.quantity)}</span>
          </li>
        ))}
      </ul>
      <dl className="mt-6 space-y-1.5">
        <div className="flex justify-between">
          <dt>Subtotal</dt>
          <dd className="tabular-nums">{formatPrice(subtotalCents)}</dd>
        </div>
        <div className="flex justify-between">
          <dt>Delivery</dt>
          <dd className="tabular-nums">{deliveryCents === 0 ? "Free" : formatPrice(deliveryCents)}</dd>
        </div>
        <div className="flex items-baseline justify-between pt-2">
          <dt className="font-medium">Total</dt>
          <dd className="sharp text-3xl tabular-nums">{formatPrice(totalCents)}</dd>
        </div>
      </dl>
    </>
  );
}

function Group({ title, children }: { title: string; children: ReactNode }) {
  return (
    <fieldset>
      <legend className="sharp text-3xl">{title}</legend>
      <div className="mt-4 grid gap-x-4 gap-y-5 sm:grid-cols-2">{children}</div>
    </fieldset>
  );
}

type LabelledProps = {
  label: string;
  name: string;
  error?: string;
  optional?: boolean;
  wide?: boolean;
  className?: string;
  children: ReactNode;
};

function Labelled({ label, name, error, optional, wide, className = "", children }: LabelledProps) {
  return (
    <div className={`${wide ? "sm:col-span-2" : ""} ${className}`}>
      <label htmlFor={`field-${name}`} className="mb-1.5 block">
        {label}
        {optional ? <span className="text-muted"> (optional)</span> : null}
      </label>
      {children}
      {error ? (
        <p id={`error-${name}`} className="mt-1.5 text-terracotta-700">
          {error}
        </p>
      ) : null}
    </div>
  );
}

type FieldProps = Omit<LabelledProps, "children"> & Omit<ComponentProps<"input">, "name">;

function Field({ label, name, error, optional, wide, className, ...input }: FieldProps) {
  return (
    <Labelled label={label} name={name} error={error} optional={optional} wide={wide} className={className}>
      <input
        id={`field-${name}`}
        name={name}
        className="field cut-2"
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? `error-${name}` : undefined}
        aria-required={optional ? undefined : true}
        {...input}
      />
    </Labelled>
  );
}

function readDetails(form: HTMLFormElement) {
  const data = new FormData(form);
  return Object.fromEntries(detailFields.map((field) => [field, String(data.get(field) ?? "")]));
}

function findErrors(form: HTMLFormElement): FieldErrors {
  const data = new FormData(form);
  const checkout = parseCheckout(readDetails(form));
  return {
    ...(checkout.ok ? {} : checkout.errors),
    ...validateTestCard(
      {
        number: String(data.get("cardNumber") ?? ""),
        expiry: String(data.get("cardExpiry") ?? ""),
        cvc: String(data.get("cardCvc") ?? ""),
      },
      new Date(),
    ),
  };
}

function groupDigits(value: string) {
  return value
    .replace(/\D/g, "")
    .slice(0, 16)
    .replace(/(\d{4})(?=\d)/g, "$1 ");
}

function formatExpiry(value: string, previous: string) {
  const digits = value.replace(/\D/g, "").slice(0, 4);
  const deleting = value.length < previous.length;
  if (digits.length < 2 || (digits.length === 2 && deleting)) return digits;
  return `${digits.slice(0, 2)} / ${digits.slice(2)}`;
}

/** crypto.randomUUID only exists on https pages; this also works on a plain local address. */
function createId() {
  if (typeof crypto.randomUUID === "function") return crypto.randomUUID();
  const bytes = crypto.getRandomValues(new Uint8Array(16));
  bytes[6] = (bytes[6] & 0x0f) | 0x40;
  bytes[8] = (bytes[8] & 0x3f) | 0x80;
  const hex = Array.from(bytes, (byte) => byte.toString(16).padStart(2, "0")).join("");
  return [hex.slice(0, 8), hex.slice(8, 12), hex.slice(12, 16), hex.slice(16, 20), hex.slice(20)].join("-");
}
