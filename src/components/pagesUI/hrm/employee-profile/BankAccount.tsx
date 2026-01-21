"use client";
import React, { useState } from "react";
import UpdateBankAccountModal from "./UpdateBankAccountModal";

interface propsType {
  data: any[];
  employeeId?: number;
  refetch?: () => void;
}

const BankAccount = ({ data, employeeId, refetch }: propsType) => {
  const [modalOpen, setModalOpen] = useState(false);
  return (
    <>
      <div className="col-span-12 md:col-span-6 xl:col-span-4">
        <div className="card__wrapper h-full">
          <div className="employee__profile-single-box relative">
            <div className="card__title-wrap flex align-center justify-between mb-[15px]">
              <h5 className="card__heading-title">Bank Account</h5>
              <button
                type="button"
                className="edit-icon"
                onClick={() => setModalOpen(true)}
              >
                <i className="fa-solid fa-pencil"></i>
              </button>
            </div>
            <div className="personal-info-wrapper bank__account">
              {data && data.length > 0 ? (
                data.map((bank, index) => (
                  <ul className="personal-info border-b last:border-0 mb-4 pb-4" key={index}>
                    <li>
                      <div className="title">Account Holder Name:</div>
                      <div className="text">{bank.account_holder || bank.account_holder_name || "N/A"}</div>
                    </li>
                    <li>
                      <div className="title">Account Number:</div>
                      <div className="text">{bank.account_number || "N/A"}</div>
                    </li>
                    <li>
                      <div className="title">Bank Name:</div>
                      <div className="text">{bank.bank_name || "N/A"}</div>
                    </li>
                    <li>
                      <div className="title">Branch Name:</div>
                      <div className="text">{bank.branch_name || "N/A"}</div>
                    </li>
                    <li>
                      <div className="title">SWIFT Code:</div>
                      <div className="text">{bank.swift_code || "N/A"}</div>
                    </li>
                  </ul>
                ))
              ) : (
                <p>No bank account records available.</p>
              )}
            </div>
          </div>
        </div>
      </div>

      {modalOpen && (
        <UpdateBankAccountModal open={modalOpen} setOpen={setModalOpen} data={data} employeeId={employeeId} refetch={refetch} />
      )}
    </>
  );
};

export default BankAccount;
