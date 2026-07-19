"use client";
import React, { useEffect, useState } from "react";
import { apiService } from "@/services/apiService";
import { IEmployee } from "@/interface/employeeClient.interface";
import Avatar from '@mui/material/Avatar';
import { DEFAULT_AVATAR_SRC, resolveAvatarSrc } from "@/lib/utils/imageUrl";

const HRReminders = () => {
    const [birthdays, setBirthdays] = useState<IEmployee[]>([]);
    const [anniversaries, setAnniversaries] = useState<IEmployee[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchData = async () => {
            try {
                setLoading(true);
                const usersResponse = await apiService.get("/tenant/users");
                const users: IEmployee[] = Array.isArray(usersResponse) ? usersResponse : (usersResponse?.data || []);

                const isWithinNext7Days = (dateStr?: string) => {
                    if (!dateStr) return false;
                    const d = new Date(dateStr);
                    const t = new Date();
                    d.setFullYear(t.getFullYear());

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

    const renderSection = (
        title: string,
        list: IEmployee[],
        emptyMsg: string,
        icon: string,
        dateLine: (emp: IEmployee) => string,
    ) => (
        <section className="min-w-0" aria-labelledby={`hr-reminder-${title.replace(/\s+/g, '-').toLowerCase()}`}>
            <div className="mb-3 flex items-center gap-2">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary dark:bg-primary-dark/15 dark:text-primary-dark">
                    <i className={`${icon} text-base`} aria-hidden />
                </span>
                <h2 id={`hr-reminder-${title.replace(/\s+/g, '-').toLowerCase()}`} className="card__heading-title mb-0 text-base">
                    {title}
                </h2>
            </div>
            <ul className="m-0 list-none space-y-0 divide-y divide-borderLightest p-0 dark:divide-white/10">
                {list.length > 0 ? (
                    list.map((emp, idx) => (
                        <li key={`${emp.id ?? idx}-${title}`} className="flex items-center gap-3 py-3 first:pt-0">
                            <Avatar
                                src={resolveAvatarSrc((emp as any).avatar_url)}
                                alt=""
                                sx={{ width: 40, height: 40 }}
                                variant="circular"
                                imgProps={{
                                    className: 'object-cover',
                                    onError: (event) => {
                                        (event.currentTarget as HTMLImageElement).src = DEFAULT_AVATAR_SRC;
                                    },
                                }}
                            />
                            <div className="min-w-0 flex-1">
                                <p className="mb-0 truncate text-sm font-semibold text-title dark:text-title-dark">{emp.name}</p>
                                <p className="mb-0 mt-0.5 text-xs text-muted">{dateLine(emp)}</p>
                            </div>
                        </li>
                    ))
                ) : (
                    <li className="py-2 text-sm text-muted">{emptyMsg}</li>
                )}
            </ul>
        </section>
    );

    if (loading) {
        return (
            <div className="card__wrapper mb-0 flex h-full min-h-[280px] flex-col sm:min-h-[320px]">
                <div className="mb-4 h-6 w-40 animate-pulse rounded-md bg-bgLightest dark:bg-white/10" />
                <div className="space-y-4">
                    {[1, 2, 3].map((k) => (
                        <div key={k} className="flex gap-3">
                            <div className="h-10 w-10 shrink-0 animate-pulse rounded-full bg-bgLightest dark:bg-white/10" />
                            <div className="flex-1 space-y-2 pt-1">
                                <div className="h-4 w-[72%] max-w-[180px] animate-pulse rounded bg-bgLightest dark:bg-white/10" />
                                <div className="h-3 w-24 animate-pulse rounded bg-bgLightest dark:bg-white/10" />
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        );
    }

    return (
        <div className="card__wrapper mb-0 flex h-full min-h-0 w-full flex-col overflow-hidden">
            <div className="card__title-wrap mb-4 shrink-0 border-b border-borderLightest pb-3 dark:border-white/10">
                <h5 className="card__heading-title mb-0">Upcoming milestones</h5>
                <p className="mb-0 mt-1 text-xs text-muted">Birthdays and work anniversaries in the next 7 days</p>
            </div>
            <div className="flex min-h-0 flex-1 flex-col gap-8">
                {renderSection(
                    "Birthdays",
                    birthdays,
                    "No upcoming birthdays in the next week.",
                    "fa-light fa-cake-candles",
                    (emp) =>
                        new Date(emp.birthday!).toLocaleDateString("en-GB", { day: "numeric", month: "short" }),
                )}
                {renderSection(
                    "Work anniversaries",
                    anniversaries,
                    "No upcoming anniversaries in the next week.",
                    "fa-light fa-medal",
                    (emp) =>
                        `Joined ${new Date(emp.date_of_join!).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })}`,
                )}
                <div className="min-h-0 flex-1" aria-hidden />
            </div>
        </div>
    );
};

export default HRReminders;
