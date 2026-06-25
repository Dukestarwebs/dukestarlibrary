export default function Logo({ className = 'h-9 w-9' }: { className?: string }) {
  return (
    <svg viewBox="0 0 100 100" className={className} aria-hidden="true">
      <path d="M20 20 L80 20 L80 80 L20 80 Z" fill="none" stroke="#D4AF37" strokeWidth="2" />
      <path d="M35 35 L65 35 M35 50 L65 50 M35 65 L50 65" stroke="#D4AF37" strokeWidth="3" strokeLinecap="round" />
      <path d="M70 15 L85 15 L85 30" fill="none" stroke="#D4AF37" strokeWidth="2" />
    </svg>
  );
}
