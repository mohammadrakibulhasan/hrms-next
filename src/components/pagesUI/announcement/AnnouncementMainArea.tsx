"use client";
import PageBreadcrumb from "@/common/Breadcrumb/PageBreadcrumb";
import React, { useState } from "react";
import AnnouncementTable from "./AnnouncementTable";
import AddNewAnnouncementModal from "./AddNewAnnouncementModal";
import { usePermission } from "@/hooks/usePermission";

const AnnouncementMainArea = () => {
  const [modalOpen, setModalOpen] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);
  const { checkPermission, hasRole } = usePermission();

  const handleRefresh = () => {
    setRefreshKey((prev) => prev + 1);
  };

  const canCreateAnnouncement = checkPermission('create announcements');
  const User = hasRole('Employee');

  return (
    <>
      <div className="app__slide-wrapper min-w-0 w-full">
        <PageBreadcrumb
          olClassName="breadcrumb flex items-center mb-0"
          actions={
          <div className="breadcrumb__btn">
            {canCreateAnnouncement && (
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => setModalOpen(true)}
              >
                Add Announcement
              </button>
            )}
          </div>
          }
        />
        {/* table */}
        <AnnouncementTable refreshKey={refreshKey} />
        {modalOpen && (
          <AddNewAnnouncementModal
            open={modalOpen}
            setOpen={setModalOpen}
            refetch={handleRefresh}
          />
        )}
      </div>
    </>
  );
};

export default AnnouncementMainArea;
