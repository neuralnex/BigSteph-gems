import { z } from "zod";
import { isCountryCode } from "@/lib/countries";
import {
  deliveryMethods,
  deliveryMethodsFor,
  TEST_CARD,
  type DeliveryMethodId,
} from "@/lib/shop-config";

export const usStates = [
  "Alabama", "Alaska", "Arizona", "Arkansas", "California", "Colorado", "Connecticut", "Delaware",
  "District of Columbia", "Florida", "Georgia", "Hawaii", "Idaho", "Illinois", "Indiana", "Iowa",
  "Kansas", "Kentucky", "Louisiana", "Maine", "Maryland", "Massachusetts", "Michigan", "Minnesota",
  "Mississippi", "Missouri", "Montana", "Nebraska", "Nevada", "New Hampshire", "New Jersey",
  "New Mexico", "New York", "North Carolina", "North Dakota", "Ohio", "Oklahoma", "Oregon",
  "Pennsylvania", "Rhode Island", "South Carolina", "South Dakota", "Tennessee", "Texas", "Utah",
  "Vermont", "Virginia", "Washington", "West Virginia", "Wisconsin", "Wyoming",
] as const;

const text = (max: number) => z.string().trim().max(max, `Keep this under ${max} characters`);

const checkoutSchema = z.object({
  email: z.string().trim().max(254).pipe(z.email("Enter an email address, like name@example.com")),
  phone: text(30).refine(
    (value) => value === "" || /^[+()\d\s.-]{7,}$/.test(value),
    "Enter a full phone number, or leave this blank",
  ),
  fullName: text(120).min(2, "Enter the full name for the parcel"),
  addressLine1: text(160).min(3, "Enter a street address"),
  addressLine2: text(160),
  city: text(100).min(2, "Enter a town or city"),
  region: text(100),
  postalCode: text(20),
  country: z.string().refine(isCountryCode, "Choose a country"),
  deliveryMethod: z.enum(
    deliveryMethods.map((method) => method.id) as [DeliveryMethodId, ...DeliveryMethodId[]],
    "Choose a delivery method",
  ),
  giftNote: text(240),
});

export type CheckoutDetails = z.infer<typeof checkoutSchema>;
export type FieldErrors = Partial<Record<string, string>>;
type CheckoutResult = { ok: true; data: CheckoutDetails } | { ok: false; errors: FieldErrors };

/** Used by the form while typing and again by the server, so the rules never drift apart. */
export function parseCheckout(input: unknown): CheckoutResult {
  const result = checkoutSchema.safeParse(input);
  const errors: FieldErrors = {};
  if (!result.success) {
    for (const issue of result.error.issues) {
      const field = String(issue.path[0] ?? "form");
      errors[field] ??= issue.message;
    }
  }

  const raw = (typeof input === "object" && input !== null ? input : {}) as Record<string, unknown>;
  const read = (field: string) => String(raw[field] ?? "").trim();

  if (read("country") === "US") {
    if (!usStates.some((state) => state === read("region"))) errors.region ??= "Choose a state";
    if (!/^\d{5}(-\d{4})?$/.test(read("postalCode"))) {
      errors.postalCode ??= "Enter a 5-digit ZIP code";
    }
  }
  if (
    isCountryCode(read("country")) &&
    !deliveryMethodsFor(read("country")).some((method) => method.id === read("deliveryMethod"))
  ) {
    errors.deliveryMethod ??= "Choose a delivery method for this country";
  }

  return result.success && Object.keys(errors).length === 0
    ? { ok: true, data: result.data }
    : { ok: false, errors };
}

/**
 * Card details are checked in the browser and go no further. Only the test
 * card passes, so nobody can type a real card number into a shop that is not
 * connected to a payment provider yet.
 */
export function validateTestCard(card: { number: string; expiry: string; cvc: string }, now: Date) {
  const errors: FieldErrors = {};
  if (card.number.replace(/\D/g, "") !== TEST_CARD.replace(/\D/g, "")) {
    errors.cardNumber = `Payments are in test mode. Use card ${TEST_CARD}`;
  }

  const expiry = /^\s*(0[1-9]|1[0-2])\s*\/\s*(\d{2})\s*$/.exec(card.expiry);
  if (!expiry) {
    errors.cardExpiry = "Enter the expiry date as MM / YY";
  } else {
    const endOfMonth = new Date(2000 + Number(expiry[2]), Number(expiry[1]), 1);
    if (endOfMonth <= now) errors.cardExpiry = "This date has passed. Use one in the future";
  }

  if (!/^\d{3,4}$/.test(card.cvc.trim())) errors.cardCvc = "Enter the 3-digit security code";
  return errors;
}

export const orderRequestSchema = z.object({
  idempotencyKey: z.uuid(),
  /** What the shopper saw. The order is refused if the real total differs. */
  expectedTotalCents: z.number().int().nonnegative(),
  items: z
    .array(
      z.object({
        variantId: z.number().int().positive(),
        quantity: z.number().int().min(1).max(50),
      }),
    )
    .min(1)
    .max(50),
  details: z.unknown(),
});
export type OrderRequest = z.infer<typeof orderRequestSchema>;
