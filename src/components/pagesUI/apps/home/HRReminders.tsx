"use client";
import React, { useEffect, useState } from "react";
import { apiService } from "@/services/apiService";
import { IEmployee } from "@/interface/employeeClient.interface";
import Avatar from '@mui/material/Avatar';
import avatarImg from '../../../../../public/assets/images/avatar/avatar.png';
import Link from "next/link";

const HRReminders = () => {
    const [birthdays, setBirthdays] = useState<IEmployee[]>([]);
    const [anniversaries, setAnniversaries] = useState<IEmployee[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchData = async () => {
            try {
                setLoading(true);
                const usersResponse = await apiService.get("/tenant/users");
                console.log(usersResponse);
                const users: IEmployee[] = Array.isArray(usersResponse) ? usersResponse : (usersResponse?.data || []);

                const today = new Date();
                const nextWeek = new Date();
                nextWeek.setDate(today.getDate() + 7);

                const isWithinNext7Days = (dateStr?: string) => {
                    if (!dateStr) return false;
                    const date = new Date(dateStr);
                    // Match day and month
                    const currentYearDate = new Date(today.getFullYear(), date.getMonth(), date.getDate());
                    // Handle edge case for year wrap (Dec to Jan) ?? For simple "next 7 days" ignoring year wrap logic for MVP:
                    // If currentYearDate is before today, maybe it's next year? 
                    // Let's stick to simple "upcoming this month" or "next 7 days" logic

                    if (currentYearDate < today) {
                        currentYearDate.setFullYear(today.getFullYear() + 1);
                    }

                    // Simple check: is it between today and next week?
                    // We need to be careful. Let's just normalize to "Month/Day"

                    const d = new Date(dateStr);
                    const t = new Date();
                    d.setFullYear(t.getFullYear());

                    const diffTime = d.getTime() - t.getTime();
                    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

                    // Allow today (0) to +7
                    // Need to handle if date passed already this year? 
                    // If d < t, add year.
                    if (d < new Date(t.setHours(0, 0, 0, 0))) {
                        d.setFullYear(t.getFullYear() + 1);
                    }

                    const diff = (d.getTime() - new Date().getTime()) / (1000 * 3600 * 24);
                    return diff >= -1 && diff <= 7;
                };

                const upcomingBirthdays = users.filter(u => isWithinNext7Days(u.birthday));
                const upcomingAnniversaries = users.filter(u => isWithinNext7Days(u.date_of_join));

                setBirthdays(upcomingBirthdays);
                setAnniversaries(upcomingAnniversaries);

            } catch (error) {
                console.error("Failed to load reminders", error);
            } finally {
                setLoading(false);
            }
        };

        fetchData();
    }, []);

    const renderList = (title: string, list: IEmployee[], emptyMsg: string, icon: string) => (
        <div className="card__wrapper mb-6">
            <div className="card__title-wrap flex items-center gap-2 mb-4">
                <i className={`${icon} text-primary text-xl`}></i>
                <h5 className="card__heading-title">{title}</h5>
            </div>
            <div className="flex flex-col gap-4">
                {list.length > 0 ? (
                    list.map((emp, idx) => (
                        <div key={idx} className="flex items-center gap-3 border-b border-gray-100 last:border-0 pb-2 last:pb-0">
                            <Avatar
                                src={(emp.image as string) || avatarImg.src}
                                alt={emp.name}
                                sx={{ width: 40, height: 40 }}
                            />
                            <div>
                                <h6 className="text-sm font-semibold text-gray-800">{emp.name}</h6>
                                <p className="text-xs text-gray-500">
                                    {title === "Birthdays"
                                        ? new Date(emp.birthday!).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })
                                        : `Joined ${new Date(emp.date_of_join!).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })}`
                                    }
                                </p>
                            </div>
                        </div>
                    ))
                ) : (
                    <p className="text-sm text-gray-400 italic">{emptyMsg}</p>
                )}
            </div>
        </div>
    );

    if (loading) return <div className="card__wrapper"><p>Loading reminders...</p></div>;

    return (
        <div className="flex flex-col gap-6">
            {renderList("Upcoming Birthdays", birthdays, "No upcoming birthdays.", "fa-light fa-cake-candles")}
            {renderList("Work Anniversaries", anniversaries, "No upcoming anniversaries.", "fa-light fa-medal")}
        </div>
    );
};

export default HRReminders;
