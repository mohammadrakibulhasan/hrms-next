"use client";
import React, { useState } from "react";
import Link from "next/link";
import DepartmentsTable from "./DepartmentsTable";
import AddNewDepartmentModal from "./AddNewDepartmentModal";
import { usePermission } from "@/hooks/usePermission";

const DepartmentsMainArea = () => {
    const [modalOpen, setModalOpen] = useState(false);
    const [refreshKey, setRefreshKey] = useState(0);
    const { checkPermission } = usePermission();

    const handleRefresh = () => {
        setRefreshKey((prev) => prev + 1);
    };

    const canCreateDepartment = checkPermission('create departments');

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
                                Departments
                            </li>
                        </ol>
                    </nav>
                    <div className="breadcrumb__btn">
                        {canCreateDepartment && (
                            <button
                                type="button"
                                className="btn btn-primary"
                                onClick={() => setModalOpen(true)}
                            >
                                Add Department
                            </button>
                        )}
                    </div>
                </div>
                {/* table */}
                <DepartmentsTable refreshKey={refreshKey} />

                {modalOpen && (
                    <AddNewDepartmentModal
                        open={modalOpen}
                        setOpen={setModalOpen}
                        refetch={handleRefresh}
                    />
                )}
            </div>
        </>
    );
};

export default DepartmentsMainArea;
