"use client";
import React, { useState } from "react";
import UpdateEducationQualificationModal from "./UpdateEducationQualificationModal";
import Link from "next/link";
import { useAuth } from "@/contexts/AuthContext";
import { canEditEmployeeProfileFields } from "@/lib/employeeProfilePermissions";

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

function educationYearText(edu: any): string | null {
  const start =
    (edu.start_year != null && String(edu.start_year).trim() !== "" ? String(edu.start_year).trim() : "") ||
    formatDate(edu.start_date);
  const end =
    (edu.end_year != null && String(edu.end_year).trim() !== "" ? String(edu.end_year).trim() : "") ||
    formatDate(edu.end_date);
  if (!start && !end) return null;
  if (start && end) return `${start} - ${end}`;
  if (start) return `${start} - Present`;
  return end;
}

const EducationQualification = ({ data, employeeId, refetch }: propsType) => {
  const [modalOpen, setModalOpen] = useState(false);
  const { user: authUser } = useAuth();
  const canEditProfile = canEditEmployeeProfileFields(authUser, employeeId ?? null);
  return (
    <>
      <div className="col-span-12 md:col-span-6 xl:col-span-6 min-w-0">
        <div className="card__wrapper h-full min-w-0 overflow-hidden">
          <div className="employee__profile-single-box relative min-w-0">
            <div className="card__title-wrap flex items-start justify-between gap-3 mb-[15px]">
              <h5 className="card__heading-title break-words pr-2">Education Qualification</h5>
              {canEditProfile ? (
                <button
                  type="button"
                  onClick={() => setModalOpen(true)}
                  className="edit-icon shrink-0"
                  aria-label="Edit education"
                >
                  <i className="fa-solid fa-pencil"></i>
                </button>
              ) : null}
            </div>
            <div className="education__box">
              <ul className="education__list">
                {data && data.length > 0 ? (
                  data.map((edu, index) => {
                    const period = educationYearText(edu);
                    return (
                      <li key={index}>
                        <div className="education__user">
                          <div className="before__circle"></div>
                        </div>
                        <div className="education__content min-w-0">
                          <div className="timeline-content min-w-0">
                            <Link href="#" className="name break-words">
                              {edu.institution || "Institution Name Not Available"}
                            </Link>
                            <span className="degree break-words">{edu.degree || "Degree Not Available"}</span>
                            {period ? <span className="year break-words">{period}</span> : null}
                          </div>
                        </div>
                      </li>
                    );
                  })
                ) : (
                  <li>No education records available.</li>
                )}
              </ul>
            </div>
          </div>
        </div>
      </div>

      {canEditProfile && modalOpen ? (
        <UpdateEducationQualificationModal
          open={modalOpen}
          setOpen={setModalOpen}
          data={data}
          employeeId={employeeId}
          refetch={refetch}
        />
      ) : null}
    </>
  );
};

export default EducationQualification;
