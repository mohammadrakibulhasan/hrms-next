"use client";
import React, { useEffect, useState } from "react";
import dynamic from 'next/dynamic'; // Dynamic import for ApexCharts to avoid SSR issues
import { apiService } from "@/services/apiService";
import { IEmployee } from "@/interface/employeeClient.interface";

// Dynamically import Chart component
const Chart = dynamic(() => import('react-apexcharts'), { ssr: false });

const AdminCharts = () => {
    const [deptSeries, setDeptSeries] = useState<number[]>([]);
    const [deptLabels, setDeptLabels] = useState<string[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchData = async () => {
            try {
                setLoading(true);
                // Fetch Users to aggregate by Department
                const usersResponse = await apiService.get("/tenant/users");
                const users: IEmployee[] = Array.isArray(usersResponse) ? usersResponse : (usersResponse?.data || []);

                // Aggregate
                const deptMap: Record<string, number> = {};
                users.forEach(u => {
                    const deptName = (u.department_id as any)?.name || (typeof u.department_id === 'string' ? u.department_id : 'Unknown');
                    // Note: 'department_id' in IEmployee is `number | string`, but API might return object or we need to find relation.
                    // If it is just ID, we can't show names without fetching departments. 
                    // Let's assume for now it might have name populated or we group by ID if needed.
                    // Inspecting authService 'UserInfo' showed 'department?: Department { name: string }'.
                    // Let's try to access nested name if available, or fallback.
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

    const chartOptions: ApexCharts.ApexOptions = {
        chart: {
            type: 'pie',
            fontFamily: 'inherit',
            foreColor: 'inherit',
        },
        labels: deptLabels,
        colors: ['#4F46E5', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6', '#EC4899'],
        legend: {
            position: 'bottom',
            fontSize: 'inherit',
            fontFamily: 'inherit',
            fontWeight: 'inherit',
            labels: {
                colors: 'inherit',
                useSeriesColors: false
            }
        },
        dataLabels: {
            enabled: true
        },
        responsive: [{
            breakpoint: 480,
            options: {
                chart: {
                    width: 300
                },
                legend: {
                    position: 'bottom'
                }
            }
        }]
    };

    if (loading) return <div className="card__wrapper"><p>Loading analytics...</p></div>;
    if (deptSeries.length === 0) return null;

    return (
        <div className="card__wrapper mb-6">
            <div className="card__title-wrap mb-4">
                <h5 className="card__heading-title">Department Distribution</h5>
            </div>
            <div className="flex justify-center">
                <Chart
                    options={chartOptions}
                    series={deptSeries}
                    type="pie"
                    height={350}
                    width={"100%"}
                />
            </div>
        </div>
    );
};

export default AdminCharts;
