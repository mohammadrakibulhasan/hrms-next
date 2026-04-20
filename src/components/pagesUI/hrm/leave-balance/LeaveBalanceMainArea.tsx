"use client";
import React, { useEffect, useState } from "react";
import Link from "next/link";
import { apiService } from "@/services/apiService";
import { toast } from "sonner";
import LeaveBalanceTable from "./LeaveBalanceTable";
import { ILeaveCategory } from "@/interface/table.interface";
import { isWorkFromHomeCategoryName } from "@/lib/teamLeavesDashboard";

const LeaveBalanceMainArea = () => {
    const [loading, setLoading] = useState(true);
    const [tableData, setTableData] = useState<any[]>([]);
    const [categories, setCategories] = useState<ILeaveCategory[]>([]);

    const fetchData = async () => {
        setLoading(true);
        try {
            const summaryRes = await apiService.get("/tenant/leave-balances/summary");

            if (!summaryRes?.success || !summaryRes.data) {
                toast.error(summaryRes?.message || "Failed to fetch leave balance summary");
                setTableData([]);
                setCategories([]);
                return;
            }

            const { categories: headerCategories, rows } = summaryRes.data;
            const balanceCategories: ILeaveCategory[] = (headerCategories || []).map((c: { id: number; name: string }) => ({
                id: c.id,
                name: c.name,
                is_paid: true,
                requires_documentation: false,
                is_active: true,
            }));

            setCategories(
                balanceCategories.filter((cat) => !isWorkFromHomeCategoryName(cat.name)),
            );

            const processedData = (rows || []).map((row: { user: any; balances: { categoryId: number; used: number; total: number }[] }) => ({
                user: row.user,
                balances: row.balances.map((b) => ({
                    categoryId: b.categoryId,
                    used: b.used,
                    total: b.total,
                    remaining: Math.max(0, b.total - b.used),
                })),
            }));

            setTableData(processedData);
        } catch (error: any) {
            console.error("Failed to fetch data:", error);
            toast.error(error?.message || "Failed to fetch leave balance data");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchData();
    }, []);

    return (
        <div className="app__slide-wrapper">
            <div className="breadcrumb__wrapper mb-[25px]">
                <nav>
                    <ol className="breadcrumb flex items-center mb-0">
                        <li className="breadcrumb-item">
                            <Link href="/">Home</Link>
                        </li>
                        <li className="breadcrumb-item active" aria-current="page">
                            Leave Balance
                        </li>
                    </ol>
                </nav>
            </div>

            <div className="grid grid-cols-12 gap-x-6 maxXs:gap-x-0">
                <div className="col-span-12">
                    <LeaveBalanceTable data={tableData} categories={categories} loading={loading} />
                </div>
            </div>
        </div>
    );
};

export default LeaveBalanceMainArea;
