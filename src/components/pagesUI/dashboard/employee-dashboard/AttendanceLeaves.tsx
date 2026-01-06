"use client"
import Link from 'next/link';
import React, { useState } from 'react';
import EmployeeAttendanceSummary from '../../hrm/employee-attendance/EmployeeAttendanceSummary';
import EmployeeAttendanceTable from '../../hrm/employee-attendance/EmployeeAttendanceTable';

const AttendanceLeaves = () => {
    return (
        <>
            <div className="app__slide-wrapper">
                <div className="breadcrumb__wrapper mb-[25px]">
                    <nav>
                        <ol className="breadcrumb flex items-center mb-0">
                            <li className="breadcrumb-item">
                                <Link href="/">Home</Link>
                            </li>
                            <li className="breadcrumb-item active" aria-current="page">
                                My Attendance
                            </li>
                        </ol>
                    </nav>
                    <div className="breadcrumb__btn">
                        <button
                            type="button"
                            className="btn btn-primary"
                        >
                            Mark Attendance
                        </button>
                    </div>
                </div>
                <div className="grid grid-cols-12 gap-x-6 maxXs:gap-x-0">
                    {/* <EmployeeAttendanceSummary /> */}
                    <EmployeeAttendanceTable />
                </div>
            </div>
        </>
    );
};

export default AttendanceLeaves;
