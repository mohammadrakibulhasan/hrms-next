"use client";
import React, { useState } from "react";
import Breadcrumb from "@/common/Breadcrumb/breadcrumb";
import RolesTable from './RolesTable';
import PermissionsTable from "./PermissionsTable";
import AddPermissionModal from "./AddPermissionModal";

const RolesPermissionsMainArea = () => {
    const [activeTab, setActiveTab] = useState("roles");

    return (
        <>
            <div className="app__slide-wrapper">
                <Breadcrumb breadTitle="Roles & Permissions" subTitle="Administration" />

                <div className="grid grid-cols-12 gap-x-6 max-md:gap-x-0">
                    <div className="col-span-12">
                        <div className="mb-6 flex flex-wrap gap-2 border-b border-borderLightest dark:border-borderLightest-dark sm:gap-6">
                            <button
                                type="button"
                                className={`pb-2.5 px-3 font-medium leading-normal tracking-normal transition-colors sm:px-4 ${activeTab === "roles" ? "border-primary text-primary border-b-2" : "text-gray-500 hover:text-gray-700 dark:text-slate-400 dark:hover:text-slate-200"}`}
                                onClick={() => setActiveTab("roles")}
                            >
                                Roles
                            </button>
                            <button
                                type="button"
                                className={`pb-2.5 px-3 font-medium leading-normal tracking-normal transition-colors sm:px-4 ${activeTab === "permissions" ? "border-primary text-primary border-b-2" : "text-gray-500 hover:text-gray-700 dark:text-slate-400 dark:hover:text-slate-200"}`}
                                onClick={() => setActiveTab("permissions")}
                            >
                                Permissions
                            </button>
                        </div>

                        {activeTab === "roles" ? (
                            <RolesTable />
                        ) : (
                            <PermissionsTable />
                        )}
                    </div>
                </div>
            </div>
        </>
    );
};

export default RolesPermissionsMainArea;
