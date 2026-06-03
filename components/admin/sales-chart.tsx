import { formatMoney } from '@/lib/utils/money';

interface SalesChartProps {
  data: { label: string; value: number }[];
  currency?: string;
}

export function SalesChart({ data, currency }: SalesChartProps) {
  const max = data.reduce((acc, d) => (d.value > acc ? d.value : acc), 0);

  return (
    <div className="flex items-end gap-1.5" style={{ height: '180px' }}>
      {data.map((d, i) => {
        const heightPct = max > 0 ? (d.value / max) * 100 : 0;
        return (
          <div
            key={`${d.label}-${i}`}
            className="flex flex-1 flex-col items-center gap-1.5"
          >
            <div className="flex w-full flex-1 items-end rounded-sm bg-surface-muted">
              <div
                className="w-full rounded-sm bg-primary"
                style={{ height: `${heightPct}%` }}
                title={`${d.label}: ${formatMoney(d.value, currency)}`}
              />
            </div>
            <span className="text-[10px] leading-none text-muted">
              {d.label}
            </span>
          </div>
        );
      })}
    </div>
  );
}
