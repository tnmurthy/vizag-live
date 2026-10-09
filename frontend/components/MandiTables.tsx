import type { MandiSnapshot } from '@/lib/mandi';
import { fmtDate, inr } from '@/lib/mandi';

interface Props {
  data: MandiSnapshot;
}

export function MandiSource({ data }: Props) {
  return (
    <p className="text-[11px] text-slate-500 dark:text-slate-400">
      Source:{' '}
      <a href={data.sourceUrl} target="_blank" rel="noopener noreferrer" className="underline">{data.source}</a>.
      Wholesale prices at regulated markets in {data.state}, per quintal (100 kg). Retail prices are higher.
    </p>
  );
}

export function BasketTable({ data, limit }: Props & { limit?: number }) {
  const rows = limit ? data.basket.slice(0, limit) : data.basket;
  return (
    <div className="space-y-2">
      <p className="text-xs text-slate-500 dark:text-slate-400">
        Average price, {fmtDate(data.fromDate)} – {fmtDate(data.toDate)}, with the same days a year ago.
      </p>
      <table className="w-full text-sm">
        <thead>
          <tr className="text-[10px] uppercase tracking-wider text-slate-500 text-left">
            <th className="py-2 font-semibold">Commodity</th>
            <th className="py-2 font-semibold text-right">Price</th>
            <th className="py-2 font-semibold text-right">A year ago</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((c) => {
            const change = c.yearAgo ? Math.round(((c.price - c.yearAgo) / c.yearAgo) * 100) : null;
            return (
              <tr key={c.name} className="border-t border-slate-100 dark:border-white/5">
                <td className="py-2 text-slate-700 dark:text-slate-300">{c.name}</td>
                <td className="py-2 text-right font-bold text-slate-900 dark:text-white">{inr(c.price)}</td>
                <td className="py-2 text-right text-slate-500">
                  {c.yearAgo && change !== null ? (
                    <>
                      {inr(c.yearAgo)}{' '}
                      <span className={change >= 0 ? 'text-orange-500' : 'text-emerald-600'}>({change >= 0 ? '+' : ''}{change}%)</span>
                    </>
                  ) : '—'}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

export function MspTable({ data }: Props) {
  return (
    <div className="space-y-2">
      <p className="text-xs text-slate-500 dark:text-slate-400">
        Minimum Support Prices{data.mspSeason ? ` for ${data.mspSeason}` : ''}, with the latest market price where at least {data.minArrivalTonnes} tonnes were traded.
      </p>
      <table className="w-full text-sm">
        <thead>
          <tr className="text-[10px] uppercase tracking-wider text-slate-500 text-left">
            <th className="py-2 font-semibold">Crop</th>
            <th className="py-2 font-semibold text-right">MSP</th>
            <th className="py-2 font-semibold text-right">Market</th>
          </tr>
        </thead>
        <tbody>
          {data.msp.map((c) => (
            <tr key={c.name} className="border-t border-slate-100 dark:border-white/5">
              <td className="py-2 text-slate-700 dark:text-slate-300">{c.name}</td>
              <td className="py-2 text-right font-bold text-amber-600 dark:text-amber-400">{inr(c.msp)}</td>
              <td className="py-2 text-right">
                {c.price != null ? (
                  <span className={c.price < c.msp ? 'text-orange-500' : 'text-slate-900 dark:text-white'}>{inr(c.price)}</span>
                ) : (
                  <span className="text-[11px] text-slate-500">{c.arrivalTonnes != null ? 'too few sales' : 'not traded'}</span>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <p className="text-[11px] text-slate-500">Market prices below MSP are shown in orange.</p>
    </div>
  );
}
