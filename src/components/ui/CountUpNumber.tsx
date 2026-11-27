import { useCountUp } from '@/src/hooks/useCountUp';
import { formatRupiah } from '@/src/utils/format';

interface CountUpNumberProps {
  value: number;
  type?: 'rupiah' | 'percent';
  showSign?: boolean;
  className?: string;
}

export function CountUpNumber({
  value,
  type = 'rupiah',
  showSign = false,
  className = '',
}: CountUpNumberProps) {
  const animated = useCountUp(Math.round(value), 480);

  if (type === 'percent') {
    return <span className={`tabular-nums ${className}`}>{animated}%</span>;
  }

  return (
    <span className={`tabular-nums ${className}`}>
      {formatRupiah(animated, showSign)}
    </span>
  );
}
