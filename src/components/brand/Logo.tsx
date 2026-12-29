import Image from "next/image";
import { cn } from "@/lib/utils";
import { SITE_CONFIG } from "@/lib/env";

interface LogoProps {
  size?: number;
  showText?: boolean;
  textClassName?: string;
  className?: string;
  logoUrl?: string;
  brandName?: string;
}

export function Logo({
  size = 40,
  showText = true,
  textClassName,
  className,
  logoUrl = "/images/logo.png",
  brandName = SITE_CONFIG.brandName,
}: LogoProps) {
  return (
    <span className={cn("inline-flex items-center gap-2.5 shrink-0", className)}>
      <Image
        src={logoUrl}
        alt={`Logo ${brandName}`}
        width={size}
        height={size}
        sizes={`${size}px`}
        unoptimized={!logoUrl.startsWith("/images/")}
        className="rounded-full object-contain shrink-0 bg-surface"
        priority
      />
      {showText && (
        <span
          className={cn(
            "font-bold tracking-tight text-forest-ink leading-tight text-sm sm:text-base whitespace-nowrap",
            textClassName
          )}
        >
          {brandName}
        </span>
      )}
    </span>
  );
}
