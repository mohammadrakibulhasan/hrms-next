"use client";
import React, { useState, useEffect } from "react";
import { Dialog, DialogTitle, DialogContent, IconButton } from "@mui/material";
import { toast } from "sonner";
import { apiService } from "@/services/apiService";
import { statePropsType } from "@/interface/common.interface";

interface IMarkAttendanceModalProps extends statePropsType {
    todayRecord?: any;
}

const MarkAttendanceModal = ({ open, setOpen, refetch, todayRecord }: IMarkAttendanceModalProps) => {
    const [loading, setLoading] = useState(false);
    const [currentTime, setCurrentTime] = useState(new Date());

    useEffect(() => {
        const timer = setInterval(() => {
            setCurrentTime(new Date());
        }, 1000);
        return () => clearInterval(timer);
    }, []);

    const handleToggle = () => setOpen(!open);

    const handleMarkAttendance = async (type: "clock_in" | "clock_out") => {
        setLoading(true);
        try {
            const payload = {
                type: type,
                date: currentTime.toLocaleDateString('en-CA'), // YYYY-MM-DD
                time: currentTime.toLocaleTimeString('en-GB', { hour12: false }), // HH:mm:ss
            };

            const response = await apiService.post("/user/punch", payload);

            if (response.success) {
                toast.success(response?.message || `Successfully marked ${type === "clock_in" ? "Clock In" : "Clock Out"}!`);
                if (refetch) refetch();
                setTimeout(() => setOpen(false), 500);
            } else {
                toast.error(response?.message || `Failed to mark ${type === "clock_in" ? "Clock In" : "Clock Out"}!`);
            }
        } catch (error: any) {
            toast.error(error?.message || "An error occurred while marking attendance.");
        } finally {
            setLoading(false);
        }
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

    const lastLog = todayRecord?.logs && todayRecord.logs.length > 0 ? todayRecord.logs[todayRecord.logs.length - 1] : null;
    const rawOutTime = todayRecord?.end_datetime || lastLog?.end_time;

    const isClockedIn = todayRecord && todayRecord.start_datetime && !rawOutTime;
    const isClockedOut = !!rawOutTime;

    const inTimeDisplay = todayRecord?.start_datetime
        ? new Date(todayRecord.start_datetime).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: true })
        : null;

    const outTimeDisplay = rawOutTime
        ? new Date(rawOutTime).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: true })
        : null;

    return (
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
                            {inTimeDisplay && (
                                <div className="text-sm text-success font-semibold px-3 py-1 bg-success/10 rounded-full mt-2">
                                    Clocked In at: {inTimeDisplay}
                                </div>
                            )}
                            {outTimeDisplay && (
                                <div className="text-sm text-danger font-semibold px-3 py-1 bg-danger/10 rounded-full mt-1">
                                    Clocked Out at: {outTimeDisplay}
                                </div>
                            )}
                        </div>

                        {/* Actions */}
                        <div className="w-full">
                            {!isClockedIn && !isClockedOut && (
                                <button
                                    onClick={() => handleMarkAttendance("clock_in")}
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

                            {isClockedOut && (
                                <div className="text-center p-4 bg-gray-100 rounded-2xl text-gray-500 font-medium">
                                    <i className="fa-solid fa-circle-check text-success mr-2"></i>
                                    Attendance completed for today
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
    );
};

export default MarkAttendanceModal;
