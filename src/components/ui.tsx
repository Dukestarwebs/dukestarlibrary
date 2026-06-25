import { formatUGX } from '@/lib/utils';
import { cn } from '@/lib/utils';

export function PriceTag({
  priceUGX,
  compareAtPriceUGX,
  size = 'md',
  className,
}: {
  priceUGX: number;
  compareAtPriceUGX?: number | null;
  size?: 'md' | 'lg';
  className?: string;
}) {
  return (
    <div className={cn('flex items-baseline gap-2', className)}>
      <span className={cn('font-body text-price-tag text-primary', size === 'lg' && 'text-2xl')}>
        {formatUGX(priceUGX)}
      </span>
      {compareAtPriceUGX && compareAtPriceUGX > priceUGX && (
        <span className="font-body text-sm text-outline line-through">{formatUGX(compareAtPriceUGX)}</span>
      )}
    </div>
  );
}

export function Chip({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <span
      className={cn(
        'inline-flex items-center rounded bg-surface-container-high px-2.5 py-1 font-body text-label-md uppercase tracking-wide text-primary',
        className
      )}
    >
      {children}
    </span>
  );
}
