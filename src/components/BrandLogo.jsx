// The BioDev brand mark: code brackets around a DNA helix (bio + dev).
export function BioDevMark({ className }) {
  return (
    <svg
      className={className}
      viewBox="0 0 64 64"
      fill="none"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      <path d="M25 17 L 12.5 32 L 25 47" stroke="var(--biodev-bracket, #e05a6c)" strokeWidth="5.5" />
      <path d="M39 17 L 51.5 32 L 39 47" stroke="var(--biodev-bracket, #e05a6c)" strokeWidth="5.5" />
      <path d="M27.5 21.5 C 41 29, 23 35, 36.5 42.5" stroke="var(--biodev-helix, #ffffff)" strokeWidth="4.6" />
      <path
        d="M36.5 21.5 C 23 29, 41 35, 27.5 42.5"
        stroke="var(--biodev-helix, #ffffff)"
        strokeWidth="4.6"
        opacity="0.5"
      />
    </svg>
  );
}

export default function BrandLogo() {
  return (
    <span className="brand-logo" aria-label="BioDev — Mahmood Faqe">
      <BioDevMark className="brand-logo__mark" />
      <span className="brand-logo__word" aria-hidden="true">
        <span className="brand-logo__bio">Bio</span>
        <span className="brand-logo__dev">Dev</span>
      </span>
    </span>
  );
}
