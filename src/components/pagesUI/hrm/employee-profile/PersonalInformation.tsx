"use client";
import Image from "next/image";
import Link from "next/link";
import React, { useState } from "react";
import UpdateEmployeeProfileModal from "./UpdateEmployeeProfileModal";
import { IEmployee } from "@/interface";

interface propsType {
  data: IEmployee | any;
  employeeId?: number;
  refetch?: () => void;
}

const PersonalInformation = ({ data, employeeId, refetch }: propsType) => {
  const [modalOpen, setModalOpen] = useState(false);
  return (
    <>
      <div className="col-span-12 xxl:col-span-7">
        <div className="card__wrapper height-equal">
          <div className="employee__profile-single-box relative">
            <div className="card__title-wrap flex items-center justify-between mb-[15px]">
              <h5 className="card__heading-title">Personal Information</h5>
              <button
                type="button"
                className="edit-icon"
                onClick={() => setModalOpen(true)}
              >
                <i className="fa-solid fa-pencil"></i>
              </button>
            </div>
            <div className="profile-view flex flex-wrap justify-between items-start">
              <div className="flex flex-wrap items-start gap-[10px] sm:gap-[20px]">
                <div className="profile-img-wrap">
                  <div className="profile-img">
                    <Link href="/profile">
                      <Image
                        src={data?.image || "/assets/images/avatar/avatar.png"}
                        priority
                        style={{ width: "100%", height: "auto" }}
                        alt={`${data?.name || "User"} image`}
                        width={100}
                        height={100}
                      />
                    </Link>
                  </div>
                </div>
                <div className="profile-info">
                  <h3 className="user-name mb-[15px]">
                    {typeof data?.name === 'object' ? (data.name.name || data.name.label || 'Not available') : (data?.name || 'Not available')}
                  </h3>
                  <h6 className="text-muted mb-[5px]">
                    {typeof data?.position === 'object' ? (data.position.name || data.position.label || 'Not available') : (data?.position || 'Not available')}
                  </h6>
                  <span className="block text-muted">
                    {typeof data?.department === 'object' ? (data.department.name || data.department.label || 'Not available') : (data?.department || 'Not available')}
                  </span>
                  <h6 className="small employee-id text-black mb-[5px] mt-[5px]">
                    Employee ID : {typeof data?.employeeId === 'object' ? (data.employeeId.id || data.employeeId.name || 'Not available') : (data?.employeeId || 'Not available')}
                  </h6>
                  <span className="block text-muted">
                    Date of Join : {data?.date_of_join ? new Date(data.date_of_join).toLocaleDateString('en-US', { day: '2-digit', month: '2-digit', year: 'numeric' }) : 'Not Available'}
                  </span>
                  {/* <div className="employee-msg mt-[20px]">
                    <button className="btn btn-primary">
                      Send Message
                    </button>
                  </div> */}
                </div>
              </div>
              <div className="personal-info-wrapper pe-5">
                <ul className="personal-info">
                  <li>
                    <div className="title">Phone:</div>
                    <div className="text text-link-hover">
                      <Link href={`tel:${typeof data?.phone === 'object' ? '' : (data?.phone || '+18006427676')}`}>
                        {typeof data?.phone === 'object' ? 'Not available' : (data?.phone || 'Not available')}
                      </Link>
                    </div>
                  </li>
                  <li>
                    <div className="title">Email:</div>
                    <div className="text text-link-hover">
                      <Link href={`mailto:${typeof data?.email === 'object' ? '' : (data?.email || 'ethanmitchell@example.com')}`}>
                        {typeof data?.email === 'object' ? 'Not available' : (data?.email || 'Not available')}
                      </Link>
                    </div>
                  </li>
                  <li>
                    <div className="title">Birthday:</div>
                    <div className="text">{typeof data?.birthday === 'string' ? new Date(data.birthday).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' }) : 'Not Available'}</div>
                  </li>
                  <li>
                    <div className="title">Address:</div>
                    <div className="text">
                      {typeof data?.address === 'object' ? 'Not available' : (data?.address || 'Not available')}
                    </div>
                  </li>
                  <li>
                    <div className="title">Gender:</div>
                    <div className="text">{typeof data?.gender === 'object' ? 'Not available' : (data?.gender || 'Not available')}</div>
                  </li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </div>

      {modalOpen && (
        <UpdateEmployeeProfileModal
          open={modalOpen}
          setOpen={setModalOpen}
          data={data}
          designations={data.designations}
          employeeId={employeeId}
          refetch={refetch}
        />
      )}
    </>
  );
};

export default PersonalInformation;
