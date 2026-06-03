"use client";
import PageBreadcrumb from "@/common/Breadcrumb/PageBreadcrumb";
import React, { useState } from "react";
import DesignationsTable from "../designations/DesignationsTable";
import AddNewDesignationModal from "../designations/AddNewDesignationModal";
import HolidayTable from "./HolidayTable";
import AddNewHoliday from "./AddNewHoliday";
import { usePermission } from "@/hooks/usePermission";

const HolidaysMainArea = () => {
  const [modalOpen, setModalOpen] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);
  const { checkPermission } = usePermission();

  const handleRefresh = () => {
    setRefreshKey((prev) => prev + 1);
  };

  const canCreateHoliday = checkPermission('create holidays');
  const canEditHoliday = checkPermission('edit holidays');
  const canDeleteHoliday = checkPermission('delete holidays');

  return (
    <>
      <div className="app__slide-wrapper">
        <PageBreadcrumb
          olClassName="breadcrumb flex items-center mb-0"
          actions={
          <div className="breadcrumb__btn flex flex-wrap gap-2">
            {canCreateHoliday && (
              <>
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={() => setModalOpen(true)}
                >
                  Add Holidays
                </button>
              </>
            )}
          </div>
          }
        />
        {/* table */}
        <HolidayTable refreshKey={refreshKey} canEditHoliday={canEditHoliday} canDeleteHoliday={canDeleteHoliday} />

        {modalOpen && (
          <AddNewHoliday
            open={modalOpen}
            setOpen={setModalOpen}
            refetch={handleRefresh}
          />
        )}
      </div>
    </>
  );
};

export default HolidaysMainArea;
