export const price = (kobo: number | null) =>
  kobo == null ? "Request price" : new Intl.NumberFormat("en-NG", { style: "currency", currency: "NGN" }).format(kobo / 100);
