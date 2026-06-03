"use client";
import React, { useState } from "react";
import PageBreadcrumb from "@/common/Breadcrumb/PageBreadcrumb";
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
                <PageBreadcrumb
                    olClassName="breadcrumb flex items-center mb-0"
                    actions={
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
                    }
                />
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
