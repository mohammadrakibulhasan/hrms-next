"use client";
import React, { useEffect, useState } from "react";
import { FormControl, MenuItem, Select, SelectChangeEvent } from "@mui/material";
import DatePicker from "react-datepicker";
import { apiService } from "@/services/apiService";
import { IDepartment } from "@/interface/common.interface";

export type TeamAttendanceFilters = {
    month: string;
    year: string;
    department: string;
    search: string;
    day: string;
};

interface AttendanceFilterProps {
    onFilterChange: (filters: TeamAttendanceFilters) => void;
}

const getDefaultTeamAttendanceFilters = (): TeamAttendanceFilters => {
    const n = new Date();
    return {
        month: String(n.getMonth() + 1),
        year: String(n.getFullYear()),
        department: "",
        search: "",
        day: String(n.getDate()),
    };
};

const dateFromFilterParts = (day: string, month: string, year: string): Date => {
    const d = parseInt(day, 10) || 1;
    const m = parseInt(month, 10) || 1;
    const y = parseInt(year, 10) || new Date().getFullYear();
    return new Date(y, m - 1, d);
};

const AttendanceFilter = ({ onFilterChange }: AttendanceFilterProps) => {
    const [departments, setDepartments] = useState<IDepartment[]>([]);
    const [filters, setFilters] = useState<TeamAttendanceFilters>(() => getDefaultTeamAttendanceFilters());
    const [selectedDate, setSelectedDate] = useState<Date>(() => {
        const d = getDefaultTeamAttendanceFilters();
        return dateFromFilterParts(d.day, d.month, d.year);
    });

    useEffect(() => {
        const fetchDepartments = async () => {
            try {
                const depRes = await apiService.get("/tenant/departments");
                if (depRes) {
                    const data = Array.isArray(depRes) ? depRes : (depRes.data || []);
                    setDepartments(data);
                }
            } catch (err) {
                console.error("Failed to fetch departments", err);
            }
        };
        fetchDepartments();
    }, []);

    const pushFilters = (next: TeamAttendanceFilters) => {
        setFilters(next);
        onFilterChange(next);
    };

    const handleDateChange = (date: Date | null) => {
        if (!date) return;
        setSelectedDate(date);
        const next: TeamAttendanceFilters = {
            ...filters,
            day: String(date.getDate()),
            month: String(date.getMonth() + 1),
            year: String(date.getFullYear()),
        };
        pushFilters(next);
    };

    const handleChange = (field: keyof TeamAttendanceFilters, value: string) => {
        const newFilters = { ...filters, [field]: value };
        pushFilters(newFilters);
    };

    const handleSelectChange = (event: SelectChangeEvent<string>, field: keyof TeamAttendanceFilters) => {
        handleChange(field, event.target.value);
    };

    return (
        <>
            <div className="grid grid-cols-12 gap-x-5 maxXs:gap-x-0 mb-[20px] items-stretch">
                <div className="col-span-12 md:col-span-6 xxl:col-span-4 flex">
                    <div className="card__wrapper w-full flex flex-col min-h-[52px]">
                        <div className="from__input-box flex-1 flex items-center py-1">
                            <div className="datepicker-style w-full">
                                <DatePicker
                                    selected={selectedDate}
                                    onChange={handleDateChange}
                                    showYearDropdown
                                    showMonthDropdown
                                    useShortMonthInDropdown
                                    showPopperArrow={false}
                                    dropdownMode="select"
                                    dateFormat="dd/MM/yyyy"
                                    placeholderText="Select date"
                                    className="w-full"
                                    wrapperClassName="w-full block"
                                    popperClassName="attendance-datepicker-popper"
                                    popperProps={{ strategy: "fixed" }}
                                />
                            </div>
                        </div>
                    </div>
                </div>

                <div className="col-span-12 md:col-span-6 xxl:col-span-4 flex">
                    <div className="card__wrapper w-full flex flex-col min-h-[52px]">
                        <div className="from__input-box select-wrapper flex-1 flex items-center py-1">
                            <div className="mz-default-select w-full">
                                <FormControl sx={{ m: 0, width: "100%", minWidth: "100%" }}>
                                    <Select
                                        displayEmpty
                                        value={filters.department}
                                        onChange={(e) => handleSelectChange(e, "department")}
                                        renderValue={(selected) => {
                                            if (selected.length === 0) {
                                                return <span className="text-gray-400">Department</span>;
                                            }
                                            const selectedDep = departments.find((d) => String(d.id) === selected);
                                            return selectedDep ? selectedDep.name : selected;
                                        }}
                                        MenuProps={{
                                            disableScrollLock: true,
                                        }}
                                        sx={{
                                            ".MuiSelect-select": {
                                                padding: "10px 14px",
                                            },
                                        }}
                                    >
                                        <MenuItem value="">
                                            <em>All Departments</em>
                                        </MenuItem>
                                        {departments.map((option) => (
                                            <MenuItem key={option.id} value={String(option.id)} className="menu-item">
                                                {option.name}
                                            </MenuItem>
                                        ))}
                                    </Select>
                                </FormControl>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="col-span-12 md:col-span-6 xxl:col-span-4 flex">
                    <div className="card__wrapper w-full flex flex-col min-h-[52px]">
                        <div className="search-box flex-1 flex items-center py-1">
                            <input
                                type="text"
                                className="form-control"
                                placeholder="Employee ID or name"
                                value={filters.search}
                                onChange={(e) => handleChange("search", e.target.value)}
                            />
                        </div>
                    </div>
                </div>
            </div>
        </>
    );
};

export default AttendanceFilter;
