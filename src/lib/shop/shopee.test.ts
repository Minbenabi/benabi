import { describe, expect, it } from "vitest";
import { isShopeeUrl } from "./shopee";

describe("isShopeeUrl", () => {
  it("accepts public Shopee Malaysia links", () => {
    expect(isShopeeUrl("https://shopee.com.my/benabi")).toBe(true);
    expect(isShopeeUrl("https://shopee.com.my/Buku-i.123.456")).toBe(true);
    expect(isShopeeUrl("https://shp.ee/abc123")).toBe(true);
  });

  it("rejects empty, non-https, look-alike, login and Seller Centre links", () => {
    expect(isShopeeUrl("")).toBe(false);
    expect(isShopeeUrl(undefined)).toBe(false);
    expect(isShopeeUrl("http://shopee.com.my/benabi")).toBe(false);
    expect(isShopeeUrl("https://shopee.com.my.evil.example/benabi")).toBe(false);
    expect(isShopeeUrl("https://notshopee.com.my/x")).toBe(false);
    expect(isShopeeUrl("https://seller.shopee.com.my/")).toBe(false);
    expect(isShopeeUrl("https://accounts.shopee.com.my/seller/login")).toBe(false);
    expect(isShopeeUrl("javascript:alert(1)")).toBe(false);
  });
});
