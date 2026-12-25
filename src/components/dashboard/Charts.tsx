"use client";

import { Area, AreaChart, Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import type { Day } from "@/lib/dashboard";
import { panel } from "./ui";

export interface Series { key: string; label: string; color: string; unit?: string }
export type Point = Day & { date: string };

const axis = { tickLine: false, axisLine: false, tick: { fill: "var(--color-muted)", fontSize: 13 } } as const;

function ChartTip({ active, payload, label, series }: { active?: boolean; payload?: readonly { payload?: unknown }[]; label?: string | number; series: Series[] }) {
  const point = payload?.[0]?.payload as Record<string, number> | undefined;
  if (!active || !point) return null;
  return (
    <div className="rounded-xl bg-invert px-3.5 py-2.5 text-sm text-on-invert shadow-[0_12px_30px_-10px_rgba(0,0,0,.6)]">
      <p className="mb-1 opacity-75">{label}</p>
      {series.map((s) => (
        <p key={s.key} className="flex items-center gap-2">
          <span aria-hidden="true" className="h-0.5 w-3 rounded-full" style={{ background: s.color }} />
          <strong>{point[s.key]}{s.unit}</strong> {s.label}
        </p>
      ))}
    </div>
  );
}

/** Title, legend, chart and the same numbers as a table. */
function ChartPanel({ title, note, series, data, className = "", children }: { title: string; note: string; series: Series[]; data: Point[]; className?: string; children: React.ReactElement }) {
  return (
    <section className={`${panel} min-w-0 p-5 sm:p-6 ${className}`}>
      <div className="mb-5 flex flex-wrap items-start justify-between gap-x-6 gap-y-3">
        <div>
          <h2 className="text-xl font-bold tracking-tight">{title}</h2>
          <p className="mt-0.5 text-[15px] text-muted">{note}</p>
        </div>
        {series.length > 1 && (
          <ul className="flex flex-wrap gap-x-4 gap-y-1 pt-1 text-sm">
            {series.map((s) => <li key={s.key} className="flex items-center gap-1.5"><span aria-hidden="true" className="size-2.5 rounded-[3px]" style={{ background: s.color }} />{s.label}</li>)}
          </ul>
        )}
      </div>
      <div className="h-60"><ResponsiveContainer width="100%" height="100%">{children}</ResponsiveContainer></div>
      <details className="mt-4 text-sm">
        <summary className="w-fit py-1 font-semibold underline decoration-fg/30 underline-offset-4">Show as a table</summary>
        <div className="scroll-row mt-3 max-h-64 overflow-y-auto" tabIndex={0} role="region" aria-label={`${title}, table`}>
          <table className="w-full text-left tabular-nums">
            <thead className="sticky top-0 bg-surface"><tr><th className="py-2 font-semibold">Day</th>{series.map((s) => <th key={s.key} className="py-2 text-right font-semibold">{s.label}</th>)}</tr></thead>
            <tbody>
              {data.toReversed().map((d) => (
                <tr key={d.daysAgo} className="border-t border-line"><td className="py-2">{d.date}</td>{series.map((s) => <td key={s.key} className="py-2 text-right">{(d as unknown as Record<string, number>)[s.key]}{s.unit}</td>)}</tr>
              ))}
            </tbody>
          </table>
        </div>
      </details>
    </section>
  );
}

const outcome: Series[] = [
  { key: "resolved", label: "Resolved by the bot", color: "var(--chart-resolved)" },
  { key: "handedOff", label: "Handed to a person", color: "var(--chart-handoff)" },
];

export function OutcomeChart({ data, className }: { data: Point[]; className?: string }) {
  return (
    <ChartPanel title="Finished conversations" note="Per day" series={outcome} data={data} className={className}>
      <BarChart data={data} margin={{ top: 4, right: 0, bottom: 0, left: -18 }}>
        <CartesianGrid vertical={false} stroke="var(--color-line)" />
        <XAxis dataKey="date" {...axis} interval="equidistantPreserveStart" minTickGap={28} tickMargin={8} />
        <YAxis {...axis} allowDecimals={false} width={52} />
        <Tooltip cursor={{ fill: "var(--color-raised)" }} content={(p) => <ChartTip {...p} series={outcome} />} />
        <Bar dataKey="resolved" name={outcome[0].label} stackId="a" fill={outcome[0].color} stroke="var(--color-surface)" strokeWidth={2} maxBarSize={26} isAnimationActive={false} />
        <Bar dataKey="handedOff" name={outcome[1].label} stackId="a" fill={outcome[1].color} stroke="var(--color-surface)" strokeWidth={2} maxBarSize={26} radius={[5, 5, 0, 0]} isAnimationActive={false} />
      </BarChart>
    </ChartPanel>
  );
}

const speed: Series[] = [{ key: "firstReplySeconds", label: "Average first reply", color: "var(--chart-resolved)", unit: " s" }];

export function SpeedChart({ data, className }: { data: Point[]; className?: string }) {
  return (
    <ChartPanel title="Time to first reply" note="Average seconds per day" series={speed} data={data} className={className}>
      <AreaChart data={data} margin={{ top: 8, right: 6, bottom: 0, left: -18 }}>
        <CartesianGrid vertical={false} stroke="var(--color-line)" />
        <XAxis dataKey="date" {...axis} interval="equidistantPreserveStart" minTickGap={28} tickMargin={8} />
        <YAxis {...axis} width={52} domain={[0, 3]} ticks={[0, 1, 2, 3]} unit=" s" />
        <Tooltip cursor={{ stroke: "var(--color-muted)", strokeWidth: 1 }} content={(p) => <ChartTip {...p} series={speed} />} />
        <Area
          dataKey="firstReplySeconds" name={speed[0].label} type="monotone" stroke={speed[0].color} strokeWidth={2} fill={speed[0].color} fillOpacity={0.1}
          activeDot={{ r: 5, stroke: "var(--color-surface)", strokeWidth: 2 }} isAnimationActive={false}
        />
      </AreaChart>
    </ChartPanel>
  );
}
