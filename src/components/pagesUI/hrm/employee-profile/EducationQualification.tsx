"use client";
import React, { useState } from "react";
import UpdateEducationQualificationModal from "./UpdateEducationQualificationModal";
import Link from "next/link";

interface propsType {
  data: any[];
  employeeId?: number;
  refetch?: () => void;
}

const EducationQualification = ({ data, employeeId, refetch }: propsType) => {
  const [modalOpen, setModalOpen] = useState(false);
  return (
    <>
      <div className="col-span-12 md:col-span-12 xl:col-span-6 xxl:col-span-6">
        <div className="card__wrapper">
          <div className="employee__profile-single-box relative">
            <div className="card__title-wrap flex align-center justify-between mb-[15px]">
              <h5 className="card__heading-title">Education Qualification</h5>
              <button
                type="button"
                onClick={() => setModalOpen(true)}
                className="edit-icon"
              >
                <i className="fa-solid fa-pencil"></i>
              </button>
            </div>
            <div className="education__box">
              <ul className="education__list">
                {data && data.length > 0 ? (
                  data.map((edu, index) => (
                    <li key={index}>
                      <div className="education__user">
                        <div className="before__circle"></div>
                      </div>
                      <div className="education__content">
                        <div className="timeline-content">
                          <Link href="#" className="name">
                            {edu.institution || "Institution Name Not Available"}
                          </Link>
                          <span className="degree">{edu.degree || "Degree Not Available"}</span>
                          <span className="year">
                            {edu.start_date || "Start"} - {edu.end_date || "Present"}
                          </span>
                        </div>
                      </div>
                    </li>
                  ))
                ) : (
                  <li>No education records available.</li>
                )}
              </ul>
            </div>
          </div>
        </div>
      </div>

      {modalOpen && (
        <UpdateEducationQualificationModal
          open={modalOpen}
          setOpen={setModalOpen}
          data={data}
          employeeId={employeeId}
          refetch={refetch}
        />
      )}
    </>
  );
};

export default EducationQualification;
