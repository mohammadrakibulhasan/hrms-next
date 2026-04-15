"use client";
import React, { useState } from "react";
import UpdateExperienceDetailsModal from "./UpdateExperienceDetailsModal";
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

function experiencePeriodText(exp: any): string | null {
  const start = formatDate(exp.start_date);
  const end = formatDate(exp.end_date);
  if (!start && !end) return null;
  if (start && end) return `${start} - ${end}`;
  if (start) return `${start} - Present`;
  return end;
}

const ExperienceDetails = ({ data, employeeId, refetch }: propsType) => {
  const [modalOpen, setModalOpen] = useState(false);
  const { user: authUser } = useAuth();
  const canEditProfile = canEditEmployeeProfileFields(authUser, employeeId ?? null);
  return (
    <>
      <div className="col-span-12 md:col-span-6 xl:col-span-6 min-w-0">
        <div className="card__wrapper h-full min-w-0 overflow-hidden">
          <div className="employee__profile-single-box relative min-w-0">
            <div className="card__title-wrap flex items-start justify-between gap-3 mb-[15px]">
              <h5 className="card__heading-title break-words pr-2">Experience Details</h5>
              {canEditProfile ? (
                <button
                  type="button"
                  className="edit-icon shrink-0"
                  onClick={() => setModalOpen(true)}
                  aria-label="Edit experience"
                >
                  <i className="fa-solid fa-pencil"></i>
                </button>
              ) : null}
            </div>
            <div className="education__box">
              <ul className="education__list">
                {data && data.length > 0 ? (
                  data.map((exp, index) => {
                    const period = experiencePeriodText(exp);
                    return (
                      <li key={index}>
                        <div className="education__user">
                          <div className="before__circle"></div>
                        </div>
                        <div className="education__content min-w-0">
                          <div className="timeline-content min-w-0">
                            <Link href="#" className="name break-words">
                              {exp.company || exp.company_name || "Company Name Not Available"}
                            </Link>
                            <span className="degree break-words">{exp.designation || "Designation Not Available"}</span>
                            {period ? <span className="year break-words">{period}</span> : null}
                          </div>
                        </div>
                      </li>
                    );
                  })
                ) : (
                  <li>No experience records available.</li>
                )}
              </ul>
            </div>
          </div>
        </div>
      </div>
      {canEditProfile && modalOpen ? (
        <UpdateExperienceDetailsModal open={modalOpen} setOpen={setModalOpen} data={data} employeeId={employeeId} />
      ) : null}
    </>
  );
};

export default ExperienceDetails;
