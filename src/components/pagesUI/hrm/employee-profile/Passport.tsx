"use client";
import React, { useState } from "react";
import UpdateBankAccountModal from "./UpdateBankAccountModal";
import UpdatePassportModal from "./UpdatePassportModal";
import Link from "next/link";
import { getImageUrl } from "@/lib/utils/imageUrl";

interface propsType {
  data: any;
  employeeId?: number;
  refetch?: () => void;
}

const Passport = ({ data, employeeId, refetch }: propsType) => {
  const [modalOpen, setModalOpen] = useState(false);
  return (
    <>
      <div className="col-span-12 md:col-span-6 xl:col-span-4 xxl:col-span-4">
        <div className="card__wrapper">
          <div className="employee__profile-single-box relative">
            <div className="card__title-wrap flex align-center justify-between mb-[15px]">
              <h5 className="card__heading-title">Passport Information</h5>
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
                  <div className="title">Passport Number:</div>
                  <div className="text">{data?.passport_number || "N/A"}</div>
                </li>
                <li>
                  <div className="title">Nationality:</div>
                  <div className="text">{data?.country || "N/A"}</div>
                </li>
                <li>
                  <div className="title">Issue Date:</div>
                  <div className="text">{data?.issue_date || "N/A"}</div>
                </li>
                <li>
                  <div className="title">Expiry Date:</div>
                  <div className="text">{data?.expiry_date || "N/A"}</div>
                </li>
                <li>
                  <div className="title">Scan Copy:</div>
                  <div className="text">
                    {data?.scan_copy ? (
                      <Link href={typeof data.scan_copy === 'string' ? (getImageUrl(data.scan_copy) || data.scan_copy) : "#"}>
                        {typeof data.scan_copy === 'string' ? data.scan_copy.split('/').pop() : "passport.pdf"}
                      </Link>
                    ) : (
                      "N/A"
                    )}
                  </div>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </div>

      {modalOpen && (
        <UpdatePassportModal open={modalOpen} setOpen={setModalOpen} data={data} employeeId={employeeId} refetch={refetch} />
      )}
    </>
  );
};

export default Passport;
