import type { Product } from "@/lib/business";

/** Frame mouldings for the Signature Wall. */
export const FINISHES: Record<Product["finish"], string> = {
  gilt: "linear-gradient(135deg,#7a5c1c 0%,#f6e9bd 22%,#c9aa45 42%,#6e5615 62%,#e8d27f 82%,#8c6c25 100%)",
  walnut: "linear-gradient(135deg,#3d2614 0%,#86593a 30%,#4a2e18 55%,#7a5233 78%,#3a2312 100%)",
  ebony: "linear-gradient(135deg,#0b0b0a 0%,#3a3733 28%,#121110 52%,#2c2a27 76%,#0e0d0c 100%)",
};
