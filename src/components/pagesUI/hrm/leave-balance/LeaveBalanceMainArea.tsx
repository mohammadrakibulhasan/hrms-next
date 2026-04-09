"use client";
import React, { useEffect, useState } from "react";
import Link from "next/link";
import { apiService } from "@/services/apiService";
import { toast } from "sonner";
import LeaveBalanceTable from "./LeaveBalanceTable";
import { ILeaveCategory, IEmployeeLeave } from "@/interface/table.interface";
import { usedDaysForLeaveCategory, isHalfDayCategoryName } from "@/lib/leaveBalance";
import { isWorkFromHomeCategoryName } from "@/lib/teamLeavesDashboard";

const LeaveBalanceMainArea = () => {
    const [loading, setLoading] = useState(true);
    const [tableData, setTableData] = useState<any[]>([]);
    const [categories, setCategories] = useState<ILeaveCategory[]>([]);

    const fetchData = async () => {
        setLoading(true);
        try {
            // Fetch all required data in parallel
            const [usersResponse, leavesResponse, categoriesResponse] = await Promise.all([
                apiService.get("/tenant/users"), // Get all users
                apiService.get("/tenant/leaves/leave-data"), // Get all leave requests (Admin perspective)
                apiService.get("/user/leave-categories/available"), // Get leave categories
            ]);

            const users = usersResponse?.data || (Array.isArray(usersResponse) ? usersResponse : []);
            // For admin leaves, the structure might be different. Let's assume standard response structure or handle it.
            // Based on AdminLeavesMainArea, /tenant/leaves/leave-data returns { count: ..., leave_requests: [...] }
            const leaveRequests = leavesResponse?.success ? leavesResponse.data.leave_requests : (Array.isArray(leavesResponse) ? leavesResponse : []);

            const fetchedCategories = categoriesResponse?.success ? categoriesResponse.data : (Array.isArray(categoriesResponse) ? categoriesResponse : []);
            const balanceCategories = fetchedCategories.filter(
                (cat: ILeaveCategory) => !isWorkFromHomeCategoryName(cat.name),
            );
            setCategories(balanceCategories);

            // Process data to calculate balances for each user
            const processedData = users.map((user: any) => {
                const userLeaves = leaveRequests.filter((leave: IEmployeeLeave) => leave.user_id === user.id && leave.status === 'approved');

                const balances = balanceCategories.map((cat: ILeaveCategory) => {
                    const used = usedDaysForLeaveCategory(userLeaves, cat);
                    let total = (cat as any).days_per_year || (cat as any).days || 0;
                    if (isHalfDayCategoryName(cat.name)) {
                        total = total * 2;
                    }

                    return {
                        categoryId: cat.id,
                        categoryName: cat.name,
                        used,
                        total,
                        remaining: Math.max(0, total - used)
                    };
                });

                return {
                    user,
                    balances
                };
            });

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
