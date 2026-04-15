"use client";
import React, { useState, useEffect } from "react";
import { Dialog, DialogTitle, DialogContent, IconButton } from "@mui/material";
import { toast } from "sonner";
import { apiService } from "@/services/apiService";
import { statePropsType } from "@/interface/common.interface";
import { useAuth } from "@/contexts/AuthContext";
import { useNonWorkingDay } from "@/hooks/useNonWorkingDay";
import { isCheckInLateVersusDepartment } from "@/lib/attendanceLateCheck";
import LateCheckInModal from "@/components/common/LateCheckInModal";
import {
    buildAttendanceSessionsForDisplay,
    formatAttendanceClock,
    getOpenLog,
    hasPriorCheckInToday,
    isCheckedInFromDayRow,
} from "@/lib/todayAttendance";

interface IMarkAttendanceModalProps extends statePropsType {
    todayRecord?: any;
}

const MarkAttendanceModal = ({ open, setOpen, refetch, todayRecord }: IMarkAttendanceModalProps) => {
    const { user } = useAuth();
    const { isNonWorkingDay, isWeekend, publicHolidayTitle } = useNonWorkingDay();
    const [loading, setLoading] = useState(false);
    const [lateModalOpen, setLateModalOpen] = useState(false);
    const [currentTime, setCurrentTime] = useState(new Date());

    useEffect(() => {
        const timer = setInterval(() => {
            setCurrentTime(new Date());
        }, 1000);
        return () => clearInterval(timer);
    }, []);

    const handleToggle = () => setOpen(!open);

    const handleMarkAttendance = async (type: "clock_in" | "clock_out", lateReason?: string) => {
        setLoading(true);
        try {
            const payload: Record<string, string> = {
                type,
                date: currentTime.toLocaleDateString("en-CA"),
                time: currentTime.toLocaleTimeString("en-GB", { hour12: false }),
            };
            if (type === "clock_in" && lateReason?.trim()) {
                payload.late_reason = lateReason.trim();
            }

            const response = await apiService.post("/user/punch", payload);

            if (response.success) {
                toast.success(
                    response?.message ||
                        `Successfully marked ${type === "clock_in" ? "Clock In" : "Clock Out"}!`,
                );
                setLateModalOpen(false);
                if (refetch) refetch();
                setTimeout(() => setOpen(false), 500);
            } else {
                toast.error(
                    response?.message ||
                        `Failed to mark ${type === "clock_in" ? "Clock In" : "Clock Out"}!`,
                );
            }
        } catch (error: any) {
            const status = error?.response?.status;
            const data = error?.response?.data;
            if (status === 422 && data?.errors?.requires_late_reason) {
                setLateModalOpen(true);
                toast.error(data?.message || "Please provide a reason for late check-in.");
            } else {
                toast.error(error?.message || "An error occurred while marking attendance.");
            }
        } finally {
            setLoading(false);
        }
    };

    const onClockInClick = () => {
        const skipLateModal = hasPriorCheckInToday(todayRecord);
        if (
            !isNonWorkingDay &&
            !skipLateModal &&
            isCheckInLateVersusDepartment(currentTime, user?.department?.in_time)
        ) {
            setLateModalOpen(true);
            return;
        }
        void handleMarkAttendance("clock_in");
    };

    const formattedTime = currentTime.toLocaleTimeString('en-US', {
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        hour12: true
    });

    const formattedDate = currentTime.toLocaleDateString('en-GB', {
        weekday: 'long',
        day: 'numeric',
        month: 'long',
        year: 'numeric'
    });

    const displaySessions = buildAttendanceSessionsForDisplay(todayRecord);
    const openLog = getOpenLog(todayRecord?.logs);
    const isClockedIn = isCheckedInFromDayRow({ attendance: todayRecord });
    const hasAttendanceToday = !!todayRecord?.start_datetime;
    const checkInLocation =
        typeof todayRecord?.location === "string" && todayRecord.location.trim() !== ""
            ? todayRecord.location.trim().toLowerCase() === "office"
                ? "Office"
                : todayRecord.location.trim().toLowerCase() === "remote"
                  ? "Remote"
                  : todayRecord.location.trim()
            : null;

    return (
        <>
        <Dialog
            open={open}
            onClose={handleToggle}
            fullWidth
            maxWidth="xs"
            PaperProps={{
                sx: {
                    borderRadius: "20px",
                    overflow: "hidden",
                    boxShadow: "0 25px 50px -12px rgba(0, 0, 0, 0.25)",
                    background: "linear-gradient(135deg, #ffffff 0%, #f9fafb 100%)",
                }
            }}
        >
            <div className="relative">
                {/* Decorative background element */}
                <div className="absolute top-0 left-0 w-full h-2 bg-gradient-to-r from-primary via-secondary to-primary" />

                <DialogTitle className="flex justify-between items-center pt-6 px-6 border-b border-gray-100">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center text-primary">
                            <i className="fa-solid fa-calendar-check text-lg"></i>
                        </div>
                        <h5 className="text-xl font-bold text-gray-800">Attendance</h5>
                    </div>
                    <IconButton
                        onClick={handleToggle}
                        className="text-gray-400 hover:text-gray-600 hover:bg-gray-100 transition-all"
                        size="small"
                    >
                        <i className="fa-solid fa-xmark"></i>
                    </IconButton>
                </DialogTitle>

                <DialogContent className="p-8">
                    <div className="flex flex-col items-center">
                        {/* Time Section */}
                        <div className="mb-8 text-center">
                            <div className="text-4xl font-black text-gray-900 tracking-tight transition-all duration-300">
                                {formattedTime}
                            </div>
                            <div className="mt-2 text-primary font-semibold text-sm uppercase tracking-widest opacity-80">
                                Current Local Time
                            </div>
                        </div>

                        {/* Date Card */}
                        <div className="w-full bg-white rounded-2xl p-4 shadow-sm border border-gray-100 mb-6 flex flex-col items-center justify-center gap-1 group transition-all hover:shadow-md">
                            <div className="flex items-center gap-2">
                                <i className="fa-regular fa-clock text-gray-400 group-hover:text-primary transition-colors"></i>
                                <span className="text-gray-600 font-medium">{formattedDate}</span>
                            </div>
                            {displaySessions.length > 0 ? (
                                <div className="w-full mt-3 space-y-2 max-h-40 overflow-y-auto text-left">
                                    {displaySessions.map((log, idx) => (
                                        <div
                                            key={`${log.start_time}-${log.end_time ?? "open"}-${idx}`}
                                            className="text-xs sm:text-sm rounded-lg border border-gray-100 bg-gray-50/80 px-3 py-2 text-gray-700"
                                        >
                                            <span className="font-semibold text-gray-800">Block {idx + 1}</span>
                                            <span className="mx-1 text-gray-400">·</span>
                                            <span className="text-success font-medium">In {formatAttendanceClock(log.start_time)}</span>
                                            {log.end_time ? (
                                                <>
                                                    <span className="mx-1 text-gray-400">·</span>
                                                    <span className="text-danger font-medium">Out {formatAttendanceClock(log.end_time)}</span>
                                                </>
                                            ) : (
                                                <span className="ml-1 text-primary font-medium">(in progress)</span>
                                            )}
                                        </div>
                                    ))}
                                </div>
                            ) : null}
                            {checkInLocation ? (
                                <p className="mt-2 text-center text-xs text-gray-500">
                                    Check-in location:{" "}
                                    <span className="font-semibold text-gray-700">{checkInLocation}</span>
                                </p>
                            ) : null}
                        </div>

                        {/* Actions */}
                        <div className="w-full">
                            {isNonWorkingDay && !isClockedIn && (
                                <div className="rounded-2xl border border-violet-200 bg-violet-50/90 px-4 py-5 text-center text-sm text-violet-900 dark:border-violet-500/40 dark:bg-violet-950/40 dark:text-violet-100">
                                    <i className="fa-regular fa-calendar-xmark mb-2 text-lg opacity-80" aria-hidden />
                                    <p className="font-semibold mb-1">
                                        {publicHolidayTitle
                                            ? isWeekend
                                                ? "Weekend & holiday"
                                                : "Public holiday"
                                            : "Weekend"}
                                    </p>
                                    <p className="text-xs leading-relaxed opacity-90">
                                        {publicHolidayTitle
                                            ? `${publicHolidayTitle}. Check-in is not available today.`
                                            : "Check-in is not required on company weekends (Friday/Saturday)."}
                                    </p>
                                </div>
                            )}

                            {!isNonWorkingDay && !isClockedIn && !hasAttendanceToday && (
                                <button
                                    onClick={onClockInClick}
                                    disabled={loading}
                                    className="group relative overflow-hidden flex flex-col items-center justify-center gap-2 p-5 rounded-2xl w-full transition-all active:scale-95 disabled:opacity-70"
                                    style={{
                                        background: "linear-gradient(45deg, #6C5FFC 0%, #8A80FF 100%)",
                                        boxShadow: "0 10px 15px -3px rgba(108, 95, 252, 0.3)"
                                    }}
                                >
                                    <div className="absolute inset-0 bg-white/10 opacity-0 group-hover:opacity-100 transition-opacity" />
                                    <div className="w-12 h-12 rounded-xl bg-white/20 flex items-center justify-center text-white mb-1 group-hover:scale-110 transition-transform">
                                        <i className="fa-solid fa-right-to-bracket text-xl font-bold"></i>
                                    </div>
                                    <span className="text-white font-bold tracking-wide text-lg">Clock In</span>
                                </button>
                            )}

                            {!isNonWorkingDay && !isClockedIn && hasAttendanceToday && (
                                <button
                                    onClick={onClockInClick}
                                    disabled={loading}
                                    className="group relative overflow-hidden flex flex-col items-center justify-center gap-2 p-5 rounded-2xl w-full transition-all active:scale-95 disabled:opacity-70"
                                    style={{
                                        background: "linear-gradient(45deg, #6C5FFC 0%, #8A80FF 100%)",
                                        boxShadow: "0 10px 15px -3px rgba(108, 95, 252, 0.3)"
                                    }}
                                >
                                    <div className="absolute inset-0 bg-white/10 opacity-0 group-hover:opacity-100 transition-opacity" />
                                    <div className="w-12 h-12 rounded-xl bg-white/20 flex items-center justify-center text-white mb-1 group-hover:scale-110 transition-transform">
                                        <i className="fa-solid fa-right-to-bracket text-xl font-bold"></i>
                                    </div>
                                    <span className="text-white font-bold tracking-wide text-lg">Check In again</span>
                                    <span className="text-white/90 text-xs font-medium px-2">Start another on-site block today</span>
                                </button>
                            )}

                            {isClockedIn && (
                                <button
                                    onClick={() => handleMarkAttendance("clock_out")}
                                    disabled={loading}
                                    className="group relative overflow-hidden flex flex-col items-center justify-center gap-2 p-5 rounded-2xl w-full transition-all active:scale-95 disabled:opacity-70"
                                    style={{
                                        background: "linear-gradient(45deg, #FF3A29 0%, #FF6B5E 100%)",
                                        boxShadow: "0 10px 15px -3px rgba(255, 58, 41, 0.3)"
                                    }}
                                >
                                    <div className="absolute inset-0 bg-white/10 opacity-0 group-hover:opacity-100 transition-opacity" />
                                    <div className="w-12 h-12 rounded-xl bg-white/20 flex items-center justify-center text-white mb-1 group-hover:scale-110 transition-transform">
                                        <i className="fa-solid fa-right-from-bracket text-xl font-bold"></i>
                                    </div>
                                    <span className="text-white font-bold tracking-wide text-lg">Clock Out</span>
                                </button>
                            )}

                            {!isNonWorkingDay && !isClockedIn && hasAttendanceToday && (
                                <div className="text-center p-3 bg-gray-100 rounded-xl text-gray-500 text-sm font-medium">
                                    <i className="fa-solid fa-circle-check text-success mr-2"></i>
                                    {displaySessions.length > 1
                                        ? "You're between visits — clock in when you're back."
                                        : "You're clocked out — check in again if you return today."}
                                </div>
                            )}
                        </div>

                        {/* Bottom Info */}
                        <div className="mt-8 text-center text-xs text-gray-400 flex items-center gap-2">
                            <i className="fa-solid fa-shield-check text-success/70"></i>
                            <span>Secure attendance logging enabled</span>
                        </div>
                    </div>
                </DialogContent>
            </div>
        </Dialog>

        <LateCheckInModal
            open={lateModalOpen}
            onClose={() => !loading && setLateModalOpen(false)}
            onConfirm={(reason) => void handleMarkAttendance("clock_in", reason)}
            loading={loading}
            departmentInTime={user?.department?.in_time}
        />
        </>
    );
};

export default MarkAttendanceModal;
