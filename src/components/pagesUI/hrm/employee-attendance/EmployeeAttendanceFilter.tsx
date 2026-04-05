"use client";
import React, { useState } from "react";
import { FormControl, MenuItem, Select, SelectChangeEvent } from "@mui/material";

interface EmployeeAttendanceFilterProps {
    onFilterChange: (filters: { month: string; year: string }) => void;
}

const getCurrentMonthYear = () => {
    const n = new Date();
    return { month: String(n.getMonth() + 1), year: String(n.getFullYear()) };
};

const EmployeeAttendanceFilter = ({ onFilterChange }: EmployeeAttendanceFilterProps) => {
    const [filters, setFilters] = useState(getCurrentMonthYear);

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

    // Generate year options (current year ± 5 years)
    const currentYear = new Date().getFullYear();
    const years = Array.from({ length: 11 }, (_, i) => currentYear - 5 + i);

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
                <div className="col-span-12 md:col-span-6 xxl:col-span-6">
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
                                                return <span className="text-gray-400">Select Month</span>;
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

                <div className="col-span-12 md:col-span-6 xxl:col-span-6">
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
                                                return <span className="text-gray-400">Select Year</span>;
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
            </div>
        </>
    );
};

export default EmployeeAttendanceFilter;
