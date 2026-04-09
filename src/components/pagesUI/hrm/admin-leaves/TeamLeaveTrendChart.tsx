"use client";

import React, { useEffect, useMemo, useState } from "react";
import dynamic from "next/dynamic";
import type { ApexOptions } from "apexcharts";
import { buildLeaveStartTrend, LEAVE_TREND_COLOR_PALETTE, type LeaveCategoryRef, type TrendView } from "@/lib/teamLeavesDashboard";
import { useDocumentDark } from "./useDocumentDark";
import TeamLeaveSelect from "./TeamLeaveSelect";

const Chart = dynamic(() => import("react-apexcharts"), { ssr: false });

export type TeamLeaveTrendChartProps = {
  /** Approved rows in range (caller filters); WFH excluded. */
  tableData: any[];
  /** Categories for series (WFH excluded by caller). */
  leaveCategories: LeaveCategoryRef[];
  rangeStartYmd: string;
  rangeEndYmd: string;
};

function chartColors(seriesCount: number): string[] {
  const out: string[] = [];
  for (let i = 0; i < seriesCount; i++) {
    out.push(LEAVE_TREND_COLOR_PALETTE[i % LEAVE_TREND_COLOR_PALETTE.length]);
  }
  return out;
}

const TeamLeaveTrendChart: React.FC<TeamLeaveTrendChartProps> = ({
  tableData,
  leaveCategories,
  rangeStartYmd,
  rangeEndYmd,
}) => {
  const isDark = useDocumentDark();
  const [mounted, setMounted] = useState(false);
  const [view, setView] = useState<TrendView>("week");

  useEffect(() => {
    setMounted(true);
  }, []);

  const trend = useMemo(
    () =>
      buildLeaveStartTrend(
        tableData || [],
        view,
        leaveCategories || [],
        rangeStartYmd,
        rangeEndYmd,
      ),
    [tableData, view, leaveCategories, rangeStartYmd, rangeEndYmd],
  );

  const colors = useMemo(() => chartColors(trend.series.length), [trend.series.length]);

  const maxVal = useMemo(() => {
    let m = 0;
    const n = trend.labels.length;
    for (let i = 0; i < n; i++) {
      let day = 0;
      for (const s of trend.series) {
        day += s.data[i] ?? 0;
      }
      if (day > m) m = day;
    }
    return m < 2 ? 2 : Math.ceil(m);
  }, [trend]);

  const strokeColors = useMemo(
    () => (isDark ? colors.map(() => "rgba(15,23,42,0.88)") : undefined),
    [isDark, colors],
  );

  const options: ApexOptions = useMemo(
    () => ({
      chart: {
        type: "bar",
        stacked: true,
        toolbar: { show: false },
        zoom: { enabled: false },
        fontFamily: "inherit",
        foreColor: isDark ? "#cbd5e1" : "#64748b",
        background: "transparent",
      },
      theme: { mode: isDark ? "dark" : "light" },
      plotOptions: {
        bar: {
          horizontal: false,
          columnWidth: "58%",
          borderRadius: 3,
        },
      },
      colors,
      dataLabels: { enabled: false },
      stroke: {
        show: isDark,
        width: isDark ? 1 : 0,
        colors: strokeColors,
      },
      xaxis: {
        categories: trend.labels,
        labels: {
          rotate: -40,
          rotateAlways: trend.labels.length > 7,
          style: { fontSize: "11px", colors: isDark ? "#cbd5e1" : undefined },
        },
      },
      yaxis: {
        min: 0,
        max: maxVal,
        tickAmount: Math.min(5, maxVal),
        labels: {
          style: { colors: isDark ? "#94a3b8" : undefined },
          formatter: (v: number) => (Number.isInteger(v) ? String(v) : v.toFixed(1)),
        },
      },
      grid: {
        borderColor: isDark ? "rgba(148,163,184,0.15)" : "rgba(100,116,139,0.12)",
        strokeDashArray: 4,
      },
      legend: {
        position: "top",
        horizontalAlign: "center",
        labels: { colors: isDark ? "#e2e8f0" : "#334155" },
        markers: { width: 10, height: 10, radius: 2 },
      },
      tooltip: {
        theme: isDark ? "dark" : "light",
      },
    }),
    [colors, isDark, maxVal, strokeColors, trend.labels],
  );

  const series = trend.series;
  const chartHeight = Math.min(420, 240 + Math.ceil(series.length / 3) * 28);

  return (
    <div className="card__wrapper flex h-full min-h-[320px] flex-col rounded-xl border border-borderLightest dark:border-borderLightest-dark">
      <div className="mb-3 flex flex-wrap items-end justify-between gap-4">
        <h5 className="card__heading-title mb-0 text-heading dark:text-slate-100">Leave trend</h5>
        <div className="flex flex-col items-end gap-1">
          <TeamLeaveSelect
            id="team-leave-trend-period"
            label="Period"
            value={view}
            onChange={(v) => setView(v as TrendView)}
            options={[
              { value: "week", label: "Weekly view (7 bars)" },
              { value: "month", label: "14-day view (14 bars)" },
            ]}
          />
          <span className="max-w-[min(100%,20rem)] text-right text-[11px] leading-snug text-slate-500 dark:text-slate-400">
            The full selected range is divided into equal time buckets. Each stack sums approved leave by start date and total days (short ranges: one bar per day).
          </span>
        </div>
      </div>
      <div className="min-h-[260px] flex-1">
        {!leaveCategories?.length ? (
          <div className="flex min-h-[240px] items-center justify-center px-4 text-center text-sm text-slate-500 dark:text-slate-400">
            No active leave categories. Add categories under Leave Category settings to see trends.
          </div>
        ) : !mounted ? (
          <div className="flex h-[280px] items-center justify-center text-sm text-slate-500 dark:text-slate-400">
            Loading chart…
          </div>
        ) : trend.labels.length === 0 ? (
          <div className="flex min-h-[240px] items-center justify-center px-4 text-center text-sm text-slate-500 dark:text-slate-400">
            Adjust the dashboard date range to include at least one day to see the trend.
          </div>
        ) : (
          <Chart options={options} series={series} type="bar" height={chartHeight} />
        )}
      </div>
    </div>
  );
};

export default TeamLeaveTrendChart;
