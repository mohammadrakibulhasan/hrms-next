"use client";
import PageBreadcrumb from "@/common/Breadcrumb/PageBreadcrumb";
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
        <PageBreadcrumb
          olClassName="breadcrumb flex items-center mb-0"
          actions={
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
          }
        />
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
