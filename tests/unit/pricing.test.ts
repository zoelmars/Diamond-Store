import { describe, expect, it } from "vitest";
import { PRICE_PER_DIAMOND } from "@/lib/constants";
import { ServiceError } from "@/lib/errors";
import { calculateOrderPrice } from "@/server/services/pricing";

describe("calculateOrderPrice", () => {
  it("menghitung total dari harga tetap Rp1.000 per diamond", () => {
    expect(PRICE_PER_DIAMOND).toBe(1000);
    expect(calculateOrderPrice(1)).toEqual({
      diamondAmount: 1,
      pricePerDiamond: 1000,
      totalPrice: 1000,
    });
    expect(calculateOrderPrice(500).totalPrice).toBe(500_000);
    expect(calculateOrderPrice(100_000).totalPrice).toBe(100_000_000);
  });

  it("menolak nominal nol, negatif, dan pecahan", () => {
    for (const amount of [0, -10, 1.5, 0.25, Number.NaN, Number.POSITIVE_INFINITY]) {
      expect(() => calculateOrderPrice(amount)).toThrow(ServiceError);
    }
  });

  it("menolak nominal di luar batas", () => {
    expect(() => calculateOrderPrice(100_001)).toThrowError(
      /antara 1 dan 100000/,
    );
  });
});
