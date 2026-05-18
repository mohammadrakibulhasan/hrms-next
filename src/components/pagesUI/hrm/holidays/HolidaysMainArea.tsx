"use client";
import Link from "next/link";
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
        <div className="breadcrumb__wrapper mb-[25px]">
          <nav>
            <ol className="breadcrumb flex items-center mb-0">
              <li className="breadcrumb-item">
                <Link href="/">Home</Link>
              </li>
              <li className="breadcrumb-item active" aria-current="page">
                Holidays
              </li>
            </ol>
          </nav>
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
        </div>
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
