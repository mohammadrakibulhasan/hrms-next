"use client";
import Link from "next/link";
import React, { useState } from "react";
import AddNewDesignationModal from "./AddNewDesignationModal";
import DesignationsTable from "./DesignationsTable";
import { usePermission } from "@/hooks/usePermission";

const DesignationsMainArea = () => {
  const [modalOpen, setModalOpen] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);
  const { checkPermission } = usePermission();

  const handleRefresh = () => {
    setRefreshKey((prev) => prev + 1);
  };

  const canCreateDesignation = checkPermission('create designations');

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
                Designations
              </li>
            </ol>
          </nav>
          <div className="breadcrumb__btn">
            {canCreateDesignation && (
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => setModalOpen(true)}
              >
                Add Designation
              </button>
            )}
          </div>
        </div>
        {/* table */}
        <DesignationsTable refreshKey={refreshKey} />

        {modalOpen && (
          <AddNewDesignationModal
            open={modalOpen}
            setOpen={setModalOpen}
            refetch={handleRefresh}
          />
        )}
      </div>
    </>
  );
};

export default DesignationsMainArea;
