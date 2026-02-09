"use client";
import React, { useState } from "react";
import UpdateExperienceDetailsModal from "./UpdateExperienceDetailsModal";
import Link from "next/link";

interface propsType {
  data: any[];
  employeeId?: number;
  refetch?: () => void;
}

const formatDate = (dateString: string) => {
  if (!dateString) return "";
  const date = new Date(dateString);
  if (isNaN(date.getTime())) return dateString;
  return date.toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
};

const ExperienceDetails = ({ data, employeeId, refetch }: propsType) => {
  const [modalOpen, setModalOpen] = useState(false);
  return (
    <>
      <div className="col-span-12 md:col-span-6 xl:col-span-6">
        <div className="card__wrapper h-full">
          <div className="employee__profile-single-box relative">
            <div className="card__title-wrap flex align-center justify-between mb-[15px]">
              <h5 className="card__heading-title">Experience Details</h5>
              <button className="edit-icon" onClick={() => setModalOpen(true)}>
                <i className="fa-solid fa-pencil"></i>
              </button>
            </div>
            <div className="education__box">
              <ul className="education__list">
                {data && data.length > 0 ? (
                  data.map((exp, index) => (
                    <li key={index}>
                      <div className="education__user">
                        <div className="before__circle"></div>
                      </div>
                      <div className="education__content">
                        <div className="timeline-content">
                          <Link href="#" className="name">
                            {exp.company || exp.company_name || "Company Name Not Available"}
                          </Link>
                          <span className="degree">{exp.designation || "Designation Not Available"}</span>
                          <span className="year">
                            {formatDate(exp.start_date) || "Start"} - {formatDate(exp.end_date) || "Present"}
                          </span>
                        </div>
                      </div>
                    </li>
                  ))
                ) : (
                  <li>No experience records available.</li>
                )}
              </ul>
            </div>
          </div>
        </div>
      </div>
      {modalOpen && (
        <UpdateExperienceDetailsModal open={modalOpen} setOpen={setModalOpen} data={data} employeeId={employeeId} />
      )}
    </>
  );
};

export default ExperienceDetails;
