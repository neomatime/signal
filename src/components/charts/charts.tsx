import { useReducedMotion } from 'motion/react';
import { useId, useState } from 'react';
import { Area, AreaChart as RAreaChart, CartesianGrid, Cell, Line, LineChart, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { cn } from '@/lib/utils';

export interface ChartPoint {
  label: string;
  value: number;
  tooltipLabel?: string;
}

const AXIS = { fontSize: 11, fill: 'var(--fg-muted)' };

function ChartTooltip({ active, payload, fmt }: { active?: boolean; payload?: readonly { payload?: unknown }[]; fmt: (n: number) => string }) {
  if (!active || !payload?.length) return null;
  const p = payload[0].payload as ChartPoint;
  return (
    <div className="rounded-[var(--radius-sm)] border border-line bg-surface-raised px-3 py-2 shadow-pop">
      <p className="text-[11px] text-fg-muted">{p.tooltipLabel ?? p.label}</p>
      <p className="text-sm font-medium text-fg tabular-nums">{fmt(p.value)}</p>
    </div>
  );
}

/** Vermilion area chart with a soft gradient and an end-point dot (Overview / Analytics). */
export function AreaChart({ data, height = 220, valueFormatter, ariaLabel, showAxes = true, ticks }: { data: ChartPoint[]; height?: number; valueFormatter: (n: number) => string; ariaLabel: string; showAxes?: boolean; ticks?: number }) {
  const id = useId().replace(/:/g, '');
  const reduce = useReducedMotion();
  const last = data[data.length - 1];
  return (
    <div role="img" aria-label={ariaLabel} style={{ height }} className="w-full">
      <ResponsiveContainer width="100%" height="100%">
        <RAreaChart data={data} margin={{ top: 10, right: 14, bottom: 0, left: showAxes ? 0 : 0 }}>
          <defs>
            <linearGradient id={`fill-${id}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="var(--accent)" stopOpacity={0.3} />
              <stop offset="100%" stopColor="var(--accent)" stopOpacity={0} />
            </linearGradient>
          </defs>
          {showAxes && <CartesianGrid vertical={false} stroke="var(--border)" strokeDasharray="0" strokeOpacity={0.7} />}
          {showAxes && <XAxis dataKey="label" tick={AXIS} tickLine={false} axisLine={{ stroke: 'var(--border)' }} interval="preserveStartEnd" minTickGap={18} />}
          {showAxes && <YAxis tick={AXIS} tickLine={false} axisLine={{ stroke: 'var(--border)' }} width={46} tickFormatter={valueFormatter} tickCount={ticks ?? 6} />}
          <Tooltip content={(p) => <ChartTooltip active={p.active} payload={p.payload} fmt={valueFormatter} />} cursor={{ stroke: 'var(--border-strong)', strokeDasharray: '3 3' }} />
          <Area
            type="monotone"
            dataKey="value"
            stroke="var(--accent)"
            strokeWidth={1.75}
            fill={`url(#fill-${id})`}
            isAnimationActive={!reduce}
            animationDuration={550}
            animationEasing="ease-out"
            activeDot={{ r: 4, fill: 'var(--accent)', stroke: 'var(--surface-raised)', strokeWidth: 2 }}
            dot={(props: { cx?: number; cy?: number; index?: number }) =>
              props.index === data.length - 1 && last ? <circle key="end" cx={props.cx} cy={props.cy} r={4} fill="var(--accent)" /> : <g key={props.index} />
            }
          />
        </RAreaChart>
      </ResponsiveContainer>
    </div>
  );
}

/** Subtle trend line for channel rows. */
export function Sparkline({ values, className, label }: { values: number[]; className?: string; label: string }) {
  const reduce = useReducedMotion();
  const data = values.map((v, i) => ({ i, v }));
  return (
    <div className={cn('h-7 w-16', className)} role="img" aria-label={label}>
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data} margin={{ top: 3, bottom: 3, left: 0, right: 0 }}>
          <YAxis hide domain={['dataMin', 'dataMax']} />
          <Line type="monotone" dataKey="v" stroke="var(--accent)" strokeWidth={1.4} dot={false} isAnimationActive={!reduce} animationDuration={500} />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}

export interface DonutDatum {
  key: string;
  name: string;
  value: number;
  colour: string;
}

/** Donut with an interactive legend: toggling a series re-normalises shares without changing values. */
export function DonutChart({ data, centerValue, centerLabel, formatter }: { data: DonutDatum[]; centerValue: (visibleTotal: number) => string; centerLabel: string; formatter: (n: number) => string }) {
  const reduce = useReducedMotion();
  const [hidden, setHidden] = useState<string[]>([]);
  const visible = data.filter((d) => !hidden.includes(d.key));
  const total = visible.reduce((s, d) => s + d.value, 0);
  return (
    <div className="flex flex-col items-center gap-6 sm:flex-row sm:gap-10">
      <div className="relative size-48 shrink-0" role="img" aria-label={`${centerLabel}: ${centerValue(total)}`}>
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie data={visible} dataKey="value" nameKey="name" innerRadius="64%" outerRadius="100%" paddingAngle={0} stroke="none" startAngle={90} endAngle={-270} isAnimationActive={!reduce} animationDuration={600}>
              {visible.map((d) => (
                <Cell key={d.key} fill={d.colour} />
              ))}
            </Pie>
            <Tooltip content={(p) => (p.active && p.payload?.length ? <div className="rounded-[var(--radius-sm)] border border-line bg-surface-raised px-3 py-2 text-sm shadow-pop">{p.payload[0].name}: {formatter(Number(p.payload[0].value))}</div> : null)} />
          </PieChart>
        </ResponsiveContainer>
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
          <span className="type-metric-sm">{centerValue(total)}</span>
          <span className="mt-1 text-xs text-fg-muted">{centerLabel}</span>
        </div>
      </div>
      <ul className="w-full space-y-3">
        {data.map((d) => {
          const off = hidden.includes(d.key);
          const share = total > 0 && !off ? d.value / total : 0;
          return (
            <li key={d.key}>
              <button
                type="button"
                aria-pressed={!off}
                onClick={() => setHidden((h) => (off ? h.filter((k) => k !== d.key) : visible.length > 1 ? [...h, d.key] : h))}
                className={cn('flex w-full items-center gap-3 rounded-[var(--radius-sm)] py-1 text-left text-[15px] transition-opacity', off && 'opacity-40')}
                title={off ? `Show ${d.name}` : `Hide ${d.name}`}
              >
                <span className="size-3 rounded-full" style={{ background: d.colour }} aria-hidden />
                <span className="flex-1 text-fg">{d.name}</span>
                <span className="tabular-nums text-fg">{off ? '—' : `${Math.round(share * 100)}%`}</span>
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
