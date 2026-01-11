"use client"
import CustomDropdown from '@/components/dropdown/CustomDropdown';
import { dropdownItems } from '@/data/dropdown-data';
import React, { useState } from 'react';
import { toast } from 'sonner';
import { apiService } from '@/services/apiService';

const MarkAttendance = () => {
    const [loading, setLoading] = useState(false);

    const handleMarkAttendance = async (type: "clock_in" | "clock_out") => {
        setLoading(true);
        try {
            const payload = {
                type: type,
                date: new Date().toLocaleDateString('en-CA'),
                time: new Date().toLocaleTimeString('en-GB', { hour12: false }),
            };

            const response = await apiService.post("/tenant/attendances", payload);

            if (response.success) {
                toast.success(response?.message || `Successfully marked ${type === "clock_in" ? "Clock In" : "Clock Out"}!`);
            } else {
                toast.error(response?.message || `Failed to mark ${type === "clock_in" ? "Clock In" : "Clock Out"}!`);
            }
        } catch (error: any) {
            toast.error(error?.message || "An error occurred while marking attendance.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <>
            <div className="card__wrapper no-height">
                <div className="card__title-wrap flex items-center justify-between mb-[20px]">
                    <h5 className="card__heading-title">Mark Attendance</h5>
                    <CustomDropdown items={dropdownItems} />
                </div>
                <p className="text-muted">Office Time: 09:00AM to 06:00PM</p>
                <div className="flex items-center gap-[15px]">
                    <div className="">
                        <button
                            type="button"
                            onClick={() => handleMarkAttendance("clock_in")}
                            disabled={loading}
                            className="btn btn-primary"
                        >
                            Clock In
                        </button>
                    </div>
                    <div className="">
                        <button
                            type="button"
                            onClick={() => handleMarkAttendance("clock_out")}
                            disabled={loading}
                            className="btn btn-danger"
                        >
                            Clock Out
                        </button>
                    </div>
                </div>
            </div>
        </>
    );
};

export default MarkAttendance;