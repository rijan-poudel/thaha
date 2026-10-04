import type { ReactNode } from "react";
import Link from "next/link";
import { BrandMark } from "@/components/social/shell";
import { ThemeSync } from "@/components/social/theme";

/** Auth pages float a single card on the paper canvas, outside the app rail. */
export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <div className="authWrap">
      <ThemeSync />
      <div style={{ width: "min(100%, 440px)" }}>
        <div className="authBrand">
          <Link href="/" aria-label="Campus Nepal home">
            <BrandMark />
          </Link>
        </div>
        {children}
      </div>
    </div>
  );
}
