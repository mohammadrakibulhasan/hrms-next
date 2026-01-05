"use client";
import React, { useState } from "react";
import UpdateSocialProfileModal from "./UpdateSocialProfileModal";
import Link from "next/link";

interface propsType {
  data: any;
  employeeId?: number;
  refetch?: () => void;
}

const SocialProfile = ({ data, employeeId, refetch }: propsType) => {
  const [modalOpen, setModalOpen] = useState(false);
  return (
    <>
      <div className="col-span-12 md:col-span-6 xl:col-span-4 xxl:col-span-4">
        <div className="card__wrapper">
          <div className="employee__profile-single-box relative">
            <div className="card__title-wrap flex align-center justify-between mb-[15px]">
              <h5 className="card__heading-title">Social Profile</h5>
              <button
                onClick={() => setModalOpen(true)}
                className="edit-icon"
              >
                <i className="fa-solid fa-pencil"></i>
              </button>
            </div>
            <div className="personal-info-wrapper bank__account">
              <ul className="personal-info">
                <li>
                  <div className="title">LinkedIn:</div>
                  <div className="text text-link-hover">
                    <Link href={data?.linkedin || "#"}>{data?.linkedin || "N/A"}</Link>
                  </div>
                </li>
                <li>
                  <div className="title">Twitter:</div>
                  <div className="text text-link-hover">
                    <Link href={data?.twitter || "#"}>{data?.twitter || "N/A"}</Link>
                  </div>
                </li>
                <li>
                  <div className="title">Facebook:</div>
                  <div className="text text-link-hover">
                    <Link href={data?.facebook || "#"}>{data?.facebook || "N/A"}</Link>
                  </div>
                </li>
                <li>
                  <div className="title">Instagram:</div>
                  <div className="text text-link-hover">
                    <Link href={data?.instagram || "#"}>{data?.instagram || "N/A"}</Link>
                  </div>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </div>

      {modalOpen && (
        <UpdateSocialProfileModal open={modalOpen} setOpen={setModalOpen} data={data} employeeId={employeeId} refetch={refetch} />
      )}
    </>
  );
};

export default SocialProfile;
