"use client";
import React, { useState } from "react";
import Breadcrumb from "@/common/Breadcrumb/breadcrumb";
import RolesTable from './RolesTable';
import PermissionsTable from "./PermissionsTable";
import AddPermissionModal from "./AddPermissionModal";

const RolesPermissionsMainArea = () => {
    const [activeTab, setActiveTab] = useState("roles");
    const [refreshKey, setRefreshKey] = useState(0);

    return (
        <>
            <div className="app__slide-wrapper">
                <Breadcrumb breadTitle="Roles & Permissions" subTitle="Administration" />

                <div className="grid grid-cols-12 gap-x-6 max-md:gap-x-0">
                    <div className="col-span-12">
                        <div className="flex flex-wrap gap-4 mb-6 border-b">
                            <button
                                className={`pb-2 px-4 font-medium transition-colors ${activeTab === "roles" ? "text-primary border-b-2 border-primary" : "text-gray-500 hover:text-gray-700"}`}
                                onClick={() => setActiveTab("roles")}
                            >
                                Roles
                            </button>
                            <button
                                className={`pb-2 px-4 font-medium transition-colors ${activeTab === "permissions" ? "text-primary border-b-2 border-primary" : "text-gray-500 hover:text-gray-700"}`}
                                onClick={() => setActiveTab("permissions")}
                            >
                                Permissions
                            </button>
                        </div>

                        {activeTab === "roles" ? (
                            <RolesTable />
                        ) : (
                            <PermissionsTable key={refreshKey} />
                        )}
                    </div>
                </div>
            </div>
        </>
    );
};

export default RolesPermissionsMainArea;
