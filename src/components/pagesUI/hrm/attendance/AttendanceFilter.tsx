"use client";
import React, { useEffect, useState } from "react";
import { FormControl, MenuItem, Select, SelectChangeEvent } from "@mui/material";
import { apiService } from "@/services/apiService";
import { IDepartment } from "@/interface/common.interface";

interface AttendanceFilterProps {
    onFilterChange: (filters: { month: string; year: string; department: string; email: string; day: string }) => void;
}

const getDefaultTeamAttendanceFilters = () => {
    const n = new Date();
    return {
        month: String(n.getMonth() + 1),
        year: String(n.getFullYear()),
        department: "",
        email: "",
        day: String(n.getDate()),
    };
};

const AttendanceFilter = ({ onFilterChange }: AttendanceFilterProps) => {
    const [departments, setDepartments] = useState<IDepartment[]>([]);

    const [filters, setFilters] = useState(getDefaultTeamAttendanceFilters);

    // Generate month options
    const months = [
        { value: "1", label: "January" },
        { value: "2", label: "February" },
        { value: "3", label: "March" },
        { value: "4", label: "April" },
        { value: "5", label: "May" },
        { value: "6", label: "June" },
        { value: "7", label: "July" },
        { value: "8", label: "August" },
        { value: "9", label: "September" },
        { value: "10", label: "October" },
        { value: "11", label: "November" },
        { value: "12", label: "December" }
    ];

    // Generate day options (1-31)
    const days = Array.from({ length: 31 }, (_, i) => String(i + 1));

    // Generate year options (current year ± 5 years)
    const currentYear = new Date().getFullYear();
    const years = Array.from({ length: 11 }, (_, i) => currentYear - 5 + i);

    // Fetch departments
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

    const handleChange = (field: string, value: string) => {
        const newFilters = { ...filters, [field]: value };
        setFilters(newFilters);
        onFilterChange(newFilters);
    };

    const handleSelectChange = (event: SelectChangeEvent<string>, field: string) => {
        handleChange(field, event.target.value);
    };

    return (
        <>
            <div className="grid grid-cols-12 gap-x-5 maxXs:gap-x-0 mb-[20px]">


                <div className="col-span-12 md:col-span-6 xxl:col-span-2">
                    <div className="card__wrapper">
                        <div className="from__input-box select-wrapper">
                            <div className="mz-default-select">
                                <FormControl sx={{ m: 1, minWidth: '100%' }}>
                                    <Select
                                        displayEmpty
                                        value={filters.day}
                                        onChange={(e) => handleSelectChange(e, "day")}
                                        renderValue={(selected) => {
                                            if (selected.length === 0) {
                                                return <span className="text-gray-400">Day</span>;
                                            }
                                            return selected;
                                        }}
                                        MenuProps={{
                                            disableScrollLock: true,
                                        }}
                                        sx={{
                                            '.MuiSelect-select': {
                                                padding: '10px 14px',
                                            }
                                        }}
                                    >
                                        <MenuItem value="">
                                            <em>All Days</em>
                                        </MenuItem>
                                        {days.map((day) => (
                                            <MenuItem key={day} value={day} className="menu-item">
                                                {day}
                                            </MenuItem>
                                        ))}
                                    </Select>
                                </FormControl>
                            </div>
                        </div>
                    </div>
                </div>
                <div className="col-span-12 md:col-span-6 xxl:col-span-2">
                    <div className="card__wrapper">
                        <div className="from__input-box select-wrapper">
                            <div className="mz-default-select">
                                <FormControl sx={{ m: 1, minWidth: '100%' }}>
                                    <Select
                                        displayEmpty
                                        value={filters.month}
                                        onChange={(e) => handleSelectChange(e, "month")}
                                        renderValue={(selected) => {
                                            if (selected.length === 0) {
                                                return <span className="text-gray-400">Month</span>;
                                            }
                                            const selectedMonth = months.find(m => m.value === selected);
                                            return selectedMonth ? selectedMonth.label : selected;
                                        }}
                                        MenuProps={{
                                            disableScrollLock: true,
                                        }}
                                        sx={{
                                            '.MuiSelect-select': {
                                                padding: '10px 14px',
                                            }
                                        }}
                                    >
                                        <MenuItem value="">
                                            <em>All Months</em>
                                        </MenuItem>
                                        {months.map((month) => (
                                            <MenuItem key={month.value} value={month.value} className="menu-item">
                                                {month.label}
                                            </MenuItem>
                                        ))}
                                    </Select>
                                </FormControl>
                            </div>
                        </div>
                    </div>
                </div>



                <div className="col-span-12 md:col-span-6 xxl:col-span-2">
                    <div className="card__wrapper">
                        <div className="from__input-box select-wrapper">
                            <div className="mz-default-select">
                                <FormControl sx={{ m: 1, minWidth: '100%' }}>
                                    <Select
                                        displayEmpty
                                        value={filters.year}
                                        onChange={(e) => handleSelectChange(e, "year")}
                                        renderValue={(selected) => {
                                            if (selected.length === 0) {
                                                return <span className="text-gray-400">Year</span>;
                                            }
                                            return selected;
                                        }}
                                        MenuProps={{
                                            disableScrollLock: true,
                                        }}
                                        sx={{
                                            '.MuiSelect-select': {
                                                padding: '10px 14px',
                                            }
                                        }}
                                    >
                                        <MenuItem value="">
                                            <em>All Years</em>
                                        </MenuItem>
                                        {years.map((year) => (
                                            <MenuItem key={year} value={String(year)} className="menu-item">
                                                {year}
                                            </MenuItem>
                                        ))}
                                    </Select>
                                </FormControl>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="col-span-12 md:col-span-6 xxl:col-span-3">
                    <div className="card__wrapper">
                        <div className="from__input-box select-wrapper">
                            <div className="mz-default-select">
                                <FormControl sx={{ m: 1, minWidth: '100%' }}>
                                    <Select
                                        displayEmpty
                                        value={filters.department}
                                        onChange={(e) => handleSelectChange(e, "department")}
                                        renderValue={(selected) => {
                                            if (selected.length === 0) {
                                                return <span className="text-gray-400">Department</span>;
                                            }
                                            const selectedDep = departments.find(d => String(d.id) === selected);
                                            return selectedDep ? selectedDep.name : selected;
                                        }}
                                        MenuProps={{
                                            disableScrollLock: true,
                                        }}
                                        sx={{
                                            '.MuiSelect-select': {
                                                padding: '10px 14px',
                                            }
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

                <div className="col-span-12 md:col-span-6 xxl:col-span-3">
                    <div className="card__wrapper">
                        <div className="search-box">
                            <input
                                type="text"
                                className="form-control"
                                placeholder="Email"
                                value={filters.email}
                                onChange={(e) => handleChange("email", e.target.value)}
                            />
                        </div>
                    </div>
                </div>
            </div>
        </>
    );
};

export default AttendanceFilter;
