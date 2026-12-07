/** Only public Shopee Malaysia links (or Shopee's short links) may be shown as purchase links. */
const HOSTS = ["shopee.com.my", "shp.ee"];

export function isShopeeUrl(value: string | undefined | null): value is string {
  if (!value) return false;
  try {
    const u = new URL(value);
    if (u.protocol !== "https:") return false;
    const host = u.hostname.toLowerCase();
    if (host.startsWith("seller.") || host.startsWith("accounts.")) return false;
    return HOSTS.some((h) => host === h || host.endsWith(`.${h}`));
  } catch {
    return false;
  }
}
