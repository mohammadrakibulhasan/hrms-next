"use client";
import Image from "next/image";
import Link from "next/link";
import React, { useState } from "react";
import UpdateEmployeeProfileModal from "./UpdateEmployeeProfileModal";
import { IEmployee } from "@/interface";
import { getImageUrl } from "@/lib/utils/imageUrl";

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
                <div className="profile-img-wrap shrink-0">
                  <div className="profile-img w-[120px] h-[120px] rounded-full overflow-hidden border-4 border-white shadow-[0_8px_30px_rgb(0,0,0,0.12)] relative group">
                    <Link href="#">
                      <Image
                        src={getImageUrl(data?.avatar_url) || "/assets/images/avatar/avatar.png"}
                        alt={`${data?.name || "User"} image`}
                        width={120}
                        height={120}
                        className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                      />
                    </Link>
                  </div>
                </div>
                <div className="profile-info">
                  <h3 className="user-name mb-[15px]">
                    {data?.name && typeof data.name === 'object' ? (data.name.name || data.name.label || 'Not available') : (data?.name || 'Not available')}
                  </h3>
                  <h6 className="text-muted mb-[5px]">
                    {data?.position && typeof data.position === 'object' ? (data.position.name || data.position.label || 'Not available') : (data?.position || 'Not available')}
                  </h6>
                  <span className="block text-muted">
                    {data?.department && typeof data.department === 'object' ? (data.department.name || data.department.label || 'Not available') : (data?.department || 'Not available')}
                  </span>
                  <h6 className="small employee-id text-black mb-[5px] mt-[5px]">
                    Employee ID : {data?.employeeId && typeof data.employeeId === 'object' ? (data.employeeId.id || data.employeeId.name || 'Not available') : (data?.employeeId || 'Not available')}
                  </h6>
                  <span className="block text-muted">
                    Date of Join : {data?.date_of_join ? new Date(data.date_of_join).toLocaleDateString('en-US', { day: '2-digit', month: '2-digit', year: 'numeric' }) : 'Not Available'}
                  </span>
                  <span className="block text-muted mt-1">
                    Work Anniversary: {data?.work_anniversary ? new Date(data.work_anniversary).toLocaleDateString('en-US', { day: '2-digit', month: '2-digit', year: 'numeric' }) : 'Not Available'}
                  </span>
                  <h6 className="small text-primary mt-2">
                    Length of Service: {(() => {
                      if (!data?.date_of_join) return 'Not Available';
                      const start = new Date(data.date_of_join);
                      const now = new Date();
                      let years = now.getFullYear() - start.getFullYear();
                      let months = now.getMonth() - start.getMonth();
                      if (months < 0) { years--; months += 12; }
                      return `${years} Years, ${months} Months`;
                    })()}
                  </h6>
                  <div className="mt-3">
                    <span className="badge bg-info-light text-info rounded-pill">
                      Personality: {data?.personality_type ? data.personality_type : "No Result"}
                    </span>
                  </div>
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
                      <Link href={`tel:${data?.phone && typeof data.phone !== 'object' ? data.phone : ''}`}>
                        {data?.phone && typeof data.phone !== 'object' ? data.phone : 'Not available'}
                      </Link>
                    </div>
                  </li>
                  <li>
                    <div className="title">Official Email:</div>
                    <div className="text text-link-hover">
                      <Link href={`mailto:${data?.official_email || ''}`}>
                        {data?.official_email || 'Not available'}
                      </Link>
                    </div>
                  </li>
                  <li>
                    <div className="title">Personal Email:</div>
                    <div className="text text-link-hover">
                      <Link href={`mailto:${data?.personal_email || ''}`}>
                        {data?.personal_email || 'Not available'}
                      </Link>
                    </div>
                  </li>
                  <li>
                    <div className="title">Alternate No:</div>
                    <div className="text">{data?.phone_alternate || 'Not available'}</div>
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
                    <div className="text" style={{ textTransform: 'capitalize' }}>{data?.gender || 'Not available'}</div>
                  </li>
                  <li>
                    <div className="title">Blood Group:</div>
                    <div className="text">{data?.blood_group || 'Not available'}</div>
                  </li>
                  <li>
                    <div className="title">Marital Status:</div>
                    <div className="text" style={{ textTransform: 'capitalize' }}>{data?.marital_status || 'Not available'}</div>
                  </li>
                  <li>
                    <div className="title">Marriage Date:</div>
                    <div className="text">{data?.marriage_anniversary ? new Date(data.marriage_anniversary).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' }) : 'Not Available'}</div>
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
          departments={data.departments}
          designations={data.designations}
          employeeId={employeeId}
          refetch={refetch}
        />
      )}
    </>
  );
};

export default PersonalInformation;
