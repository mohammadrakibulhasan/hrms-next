"use client";
import React, { useEffect, useMemo, useState } from "react";
import dynamic from 'next/dynamic';
import { apiService } from "@/services/apiService";
import { IEmployee } from "@/interface/employeeClient.interface";

const Chart = dynamic(() => import('react-apexcharts'), { ssr: false });

const DEPT_COLORS = [
    '#4F46E5', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6', '#EC4899',
    '#06B6D4', '#84CC16', '#F97316', '#6366F1', '#14B8A6', '#A855F7', '#E11D48',
];

function useDocumentDark(): boolean {
    const [dark, setDark] = useState(false);
    useEffect(() => {
        const el = document.documentElement;
        const sync = () => setDark(el.classList.contains("dark"));
        sync();
        const obs = new MutationObserver(sync);
        obs.observe(el, { attributes: true, attributeFilter: ["class"] });
        return () => obs.disconnect();
    }, []);
    return dark;
}

/**
 * Bottom legend wraps into rows — height scales with row count.
 * Avoids a tall right-hand list inside a fixed Apex viewBox (which caused clipping + scrollbars).
 */
function heightForBottomLegend(seriesCount: number): number {
    if (seriesCount === 0) return 440;
    const donutBlock = 300;
    /** Assume ~2 items per row on narrow cards so we do not underestimate when Apex wraps. */
    const rows = Math.max(1, Math.ceil(seriesCount / 2));
    const rowPx = 48;
    const padding = 64;
    return Math.min(900, Math.max(400, donutBlock + rows * rowPx + padding));
}

const AdminCharts = () => {
    const isDark = useDocumentDark();
    const [deptSeries, setDeptSeries] = useState<number[]>([]);
    const [deptLabels, setDeptLabels] = useState<string[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchData = async () => {
            try {
                setLoading(true);
                const usersResponse = await apiService.get("/tenant/users");
                const users: IEmployee[] = Array.isArray(usersResponse) ? usersResponse : (usersResponse?.data || []);

                const deptMap: Record<string, number> = {};
                users.forEach(u => {
                    const name = (u as any).department?.name || 'Unassigned';
                    deptMap[name] = (deptMap[name] || 0) + 1;
                });

                setDeptLabels(Object.keys(deptMap));
                setDeptSeries(Object.values(deptMap));

            } catch (error) {
                console.error("Failed to load chart data", error);
            } finally {
                setLoading(false);
            }
        };

        fetchData();
    }, []);

    const totalHeadcount = useMemo(
        () => deptSeries.reduce((a, b) => a + b, 0),
        [deptSeries],
    );

    const chartHeight = useMemo(
        () => heightForBottomLegend(deptSeries.length),
        [deptSeries.length],
    );

    const chartOptions: ApexCharts.ApexOptions = useMemo(() => ({
        chart: {
            type: 'donut',
            height: chartHeight,
            fontFamily: 'inherit',
            foreColor: isDark ? '#e5e7eb' : '#374151',
            background: 'transparent',
            toolbar: { show: false },
            animations: { enabled: true },
        },
        theme: { mode: isDark ? 'dark' : 'light' },
        labels: deptLabels,
        colors: deptLabels.map((_, i) => DEPT_COLORS[i % DEPT_COLORS.length]),
        legend: {
            show: true,
            position: 'bottom',
            horizontalAlign: 'center',
            floating: false,
            fontSize: '12px',
            fontFamily: 'inherit',
            fontWeight: 500,
            itemMargin: { horizontal: 12, vertical: 6 },
            markers: { width: 10, height: 10, radius: 10 },
            labels: {
                colors: isDark ? '#f3f4f6' : '#1f2937',
                useSeriesColors: false,
            },
            formatter(seriesName, opts) {
                const n = opts.w.globals.series[opts.seriesIndex] ?? 0;
                const pct = totalHeadcount > 0
                    ? ((n / totalHeadcount) * 100).toFixed(1)
                    : '0';
                return `${seriesName} — ${n} (${pct}%)`;
            },
        },
        dataLabels: {
            enabled: false,
        },
        stroke: {
            width: isDark ? 2 : 1,
            colors: isDark ? ['#111827'] : ['#ffffff'],
        },
        plotOptions: {
            pie: {
                expandOnClick: false,
                donut: {
                    size: '68%',
                    background: 'transparent',
                    labels: {
                        show: true,
                        name: { show: false },
                        value: { show: false },
                        total: {
                            show: true,
                            showAlways: true,
                            label: 'Employees',
                            fontSize: '26px',
                            fontWeight: 700,
                            color: isDark ? '#f9fafb' : '#111827',
                            formatter: (w) =>
                                String(
                                    (w.globals?.seriesTotals ?? []).reduce(
                                        (a: number, b: number) => a + b,
                                        0,
                                    ),
                                ),
                        },
                    },
                },
            },
        },
        tooltip: {
            enabled: true,
            theme: isDark ? 'dark' : 'light',
            y: {
                formatter: (val: number) => `${val} (${totalHeadcount > 0 ? ((val / totalHeadcount) * 100).toFixed(1) : '0'}%)`,
            },
        },
        responsive: [
            {
                breakpoint: 640,
                options: {
                    chart: { height: chartHeight },
                    legend: { fontSize: '11px', itemMargin: { horizontal: 8, vertical: 5 } },
                    plotOptions: {
                        pie: {
                            donut: {
                                size: '62%',
                                labels: {
                                    total: { fontSize: '22px' },
                                },
                            },
                        },
                    },
                },
            },
        ],
    }), [deptLabels, isDark, totalHeadcount, chartHeight]);

    if (loading) {
        return (
            <div className="card__wrapper mb-0 flex h-full min-h-[380px] flex-col justify-center lg:min-h-[420px]">
                <div className="mb-4 flex items-center justify-between gap-2">
                    <div className="h-5 w-48 animate-pulse rounded-md bg-bgLightest dark:bg-white/10" />
                </div>
                <div className="mx-auto flex aspect-square w-full max-w-[min(100%,420px)] items-center justify-center lg:max-w-[480px]">
                    <div className="h-full w-full animate-pulse rounded-full bg-bgLightest dark:bg-white/10" />
                </div>
                <p className="mt-4 text-center text-sm text-muted">Loading analytics…</p>
            </div>
        );
    }

    if (deptSeries.length === 0) return null;

    return (
        <div className="card__wrapper mb-0 flex h-full min-h-0 w-full min-w-0 flex-col">
            <div className="card__title-wrap mb-4 shrink-0 border-b border-borderLightest pb-3 dark:border-white/10">
                <h5 className="card__heading-title mb-0">Department distribution</h5>
                <p className="mb-0 mt-1 text-xs text-muted">Headcount by department</p>
            </div>
            <div className="min-h-0 w-full min-w-0 max-w-full flex-1 overflow-x-hidden">
                <Chart
                    options={chartOptions}
                    series={deptSeries}
                    type="donut"
                    height={chartHeight}
                    width="100%"
                />
            </div>
        </div>
    );
};

export default AdminCharts;
