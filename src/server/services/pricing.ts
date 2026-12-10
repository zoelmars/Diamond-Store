import { MAX_DIAMONDS, MIN_DIAMONDS, PRICE_PER_DIAMOND } from "@/lib/constants";
import { ServiceError } from "@/lib/errors";

export type PriceBreakdown = {
  diamondAmount: number;
  pricePerDiamond: number;
  totalPrice: number;
};

/**
 * Single source of truth for pricing. Always called on the server; client-side
 * totals are display estimates only and never trusted.
 */
export function calculateOrderPrice(diamondAmount: number): PriceBreakdown {
  if (!Number.isInteger(diamondAmount)) {
    throw new ServiceError("VALIDATION", "Nominal diamond harus bilangan bulat");
  }
  if (diamondAmount < MIN_DIAMONDS || diamondAmount > MAX_DIAMONDS) {
    throw new ServiceError(
      "VALIDATION",
      `Nominal diamond harus antara ${MIN_DIAMONDS} dan ${MAX_DIAMONDS}`,
    );
  }

  return {
    diamondAmount,
    pricePerDiamond: PRICE_PER_DIAMOND,
    totalPrice: diamondAmount * PRICE_PER_DIAMOND,
  };
}
