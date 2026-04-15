"use client";
import Link from "next/link";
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
        <div className="breadcrumb__wrapper mb-[25px]">
          <nav>
            <ol className="breadcrumb flex items-center mb-0">
              <li className="breadcrumb-item">
                <Link href="/">Home</Link>
              </li>
              <li className="breadcrumb-item active" aria-current="page">
                Announcement
              </li>
            </ol>
          </nav>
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
        </div>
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
