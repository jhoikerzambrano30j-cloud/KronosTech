import Image from "next/image";
import Link from "next/link";

const sizes = {
  sm: { icon: 32, text: 13, gap: 9 },
  md: { icon: 40, text: 17, gap: 11 },
  lg: { icon: 56, text: 22, gap: 14 },
};

export default function BrandLogo({
  size = "md",
  href = "/",
  priority = false,
  className = "",
}: {
  size?: keyof typeof sizes;
  href?: string | null;
  priority?: boolean;
  className?: string;
}) {
  const s = sizes[size];

  const content = (
    <span
      className={`brand-logo ${className}`}
      style={{ gap: s.gap }}
    >
      <Image
        src="/brand/isotipo-1024.png"
        alt="KRONOSTECH"
        width={s.icon}
        height={s.icon}
        priority={priority}
        quality={95}
        sizes={`${s.icon}px`}
        className="brand-logo-icon"
      />
      <span className="brand-logo-text" style={{ fontSize: s.text }}>
        KRONOSTECH
      </span>
    </span>
  );

  if (!href) return content;

  return (
    <Link href={href} aria-label="KRONOSTECH · Inicio">
      {content}
    </Link>
  );
}
