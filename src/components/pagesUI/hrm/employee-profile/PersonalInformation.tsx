"use client";
import Image from "next/image";
import Link from "next/link";
import React, { useState } from "react";
import UpdateEmployeeProfileModal from "./UpdateEmployeeProfileModal";
import { IEmployee } from "@/interface";
import { getImageUrl } from "@/lib/utils/imageUrl";
import { useAuth } from "@/contexts/AuthContext";
import { canEditEmployeeProfileFields } from "@/lib/employeeProfilePermissions";
import { getWorkAnniversaryLines } from "@/lib/workAnniversary";

interface propsType {
  data: IEmployee | any;
  employeeId?: number;
  refetch?: () => void;
}

function lengthOfService(dateOfJoin?: string | null) {
  if (!dateOfJoin) return "Not Available";
  const start = new Date(dateOfJoin);
  const now = new Date();
  let years = now.getFullYear() - start.getFullYear();
  let months = now.getMonth() - start.getMonth();
  if (months < 0) {
    years--;
    months += 12;
  }
  return `${years} Years, ${months} Months`;
}

/** If the string looks like a web URL, return a safe http(s) href; otherwise null */
function toExternalHref(raw: string): string | null {
  const s = raw.trim();
  if (!s) return null;
  if (/\s/.test(s)) return null;

  try {
    if (/^https?:\/\//i.test(s)) {
      const u = new URL(s);
      if (u.protocol !== "http:" && u.protocol !== "https:") return null;
      return u.href;
    }

    // Bare domains: youtube.com, www.youtube.com, sub.site.co.uk/path — not INTJ, etc.
    const href = `https://${s}`;
    const u = new URL(href);
    if (u.protocol !== "http:" && u.protocol !== "https:") return null;
    if (!u.hostname.includes(".")) return null;
    return u.href;
  } catch {
    return null;
  }
}

const fieldShell =
  "min-w-0 rounded-xl border border-gray-200/70 bg-white/60 px-4 py-3.5 shadow-sm dark:border-white/[0.08] dark:bg-white/[0.03] dark:shadow-none";

const fieldLabel =
  "mb-1.5 text-[11px] font-semibold uppercase tracking-[0.08em] text-label dark:text-label-dark";

const fieldValue = "text-[15px] font-medium leading-snug text-gray-900 dark:text-gray-100";

const fieldValueMuted = `${fieldValue} text-body dark:text-body-dark font-normal`;

interface DetailFieldProps {
  label: string;
  children: React.ReactNode;
}

function DetailField({ label, children }: DetailFieldProps) {
  return (
    <div className={fieldShell}>
      <p className={fieldLabel}>{label}</p>
      <div className={`${fieldValue} min-w-0 break-words`}>{children}</div>
    </div>
  );
}

const PersonalInformation = ({ data, employeeId, refetch }: propsType) => {
  const [modalOpen, setModalOpen] = useState(false);
  const { user: authUser } = useAuth();
  const canEditProfile = canEditEmployeeProfileFields(authUser, employeeId ?? null);

  const phoneRaw = data?.phone && typeof data.phone !== "object" ? String(data.phone) : "";
  const employeeIdDisplay =
    data?.employee_id && typeof data.employee_id === "object"
      ? data.employee_id.id || data.employee_id.name || "Not available"
      : data?.employee_id ?? "Not available";

  const designationDisplay =
    data?.designation && typeof data.designation === "object"
      ? data.designation.name || data.designation.label || "Not available"
      : data?.designation || "Not available";

  const departmentDisplay =
    data?.department && typeof data.department === "object"
      ? data.department.name || data.department.label || "Not available"
      : data?.department || "Not available";

  const personalityText =
    data?.personality_type && typeof data.personality_type !== "object"
      ? String(data.personality_type).trim()
      : "";
  const personalityHref = personalityText ? toExternalHref(personalityText) : null;

  const detailNodes = [
    <DetailField key="phone" label="Phone">
      {phoneRaw ? (
        <Link
          href={`tel:${phoneRaw}`}
          className="text-primary hover:underline dark:text-primary-dark whitespace-nowrap"
        >
          {phoneRaw}
        </Link>
      ) : (
        <span className={fieldValueMuted}>Not available</span>
      )}
    </DetailField>,
    <DetailField key="official" label="Official email">
      {data?.official_email ? (
        <Link
          href={`mailto:${data.official_email}`}
          className="text-primary hover:underline dark:text-primary-dark [overflow-wrap:anywhere]"
        >
          {data.official_email}
        </Link>
      ) : (
        <span className={fieldValueMuted}>Not available</span>
      )}
    </DetailField>,
    <DetailField key="personal" label="Personal email">
      {data?.personal_email ? (
        <Link
          href={`mailto:${data.personal_email}`}
          className="text-primary hover:underline dark:text-primary-dark [overflow-wrap:anywhere]"
        >
          {data.personal_email}
        </Link>
      ) : (
        <span className={fieldValueMuted}>Not available</span>
      )}
    </DetailField>,
    <DetailField key="alt" label="Alternate number">
      <span className={data?.phone_alternate ? undefined : fieldValueMuted}>
        {data?.phone_alternate || "Not available"}
      </span>
    </DetailField>,
    <DetailField key="birthday" label="Birthday">
      <span className={typeof data?.birthday === "string" ? undefined : fieldValueMuted}>
        {typeof data?.birthday === "string"
          ? new Date(data.birthday).toLocaleDateString("en-US", {
              month: "long",
              day: "numeric",
              year: "numeric",
            })
          : "Not Available"}
      </span>
    </DetailField>,
    <DetailField key="address" label="Address">
      <span
        className={typeof data?.address !== "object" && data?.address ? undefined : fieldValueMuted}
      >
        {typeof data?.address === "object" ? "Not available" : data?.address || "Not available"}
      </span>
    </DetailField>,
    <DetailField key="gender" label="Gender">
      <span className={data?.gender ? "capitalize" : fieldValueMuted}>
        {data?.gender || "Not available"}
      </span>
    </DetailField>,
    <DetailField key="blood" label="Blood group">
      <span className={data?.blood_group ? undefined : fieldValueMuted}>
        {data?.blood_group || "Not available"}
      </span>
    </DetailField>,
    <DetailField key="marital" label="Marital status">
      <span className={data?.marital_status ? "capitalize" : fieldValueMuted}>
        {data?.marital_status || "Not available"}
      </span>
    </DetailField>,
    <DetailField key="marriage" label="Marriage date">
      <span className={data?.marriage_anniversary ? undefined : fieldValueMuted}>
        {data?.marriage_anniversary
          ? new Date(data.marriage_anniversary).toLocaleDateString("en-US", {
              month: "long",
              day: "numeric",
              year: "numeric",
            })
          : "Not Available"}
      </span>
    </DetailField>,
  ];

  return (
    <>
      <div className="col-span-12 min-w-0">
        <div className="card__wrapper h-full min-w-0">
          <div className="employee__profile-single-box relative min-w-0">
            <div className="card__title-wrap flex items-start justify-between gap-3 mb-5">
              <h5 className="card__heading-title break-words pr-2">Personal Information</h5>
              {canEditProfile ? (
                <button
                  type="button"
                  className="edit-icon shrink-0"
                  onClick={() => setModalOpen(true)}
                  aria-label="Edit personal information"
                >
                  <i className="fa-solid fa-pencil"></i>
                </button>
              ) : null}
            </div>

            <div className="employee-profile-personal-unified flex w-full min-w-0 flex-col gap-8">
              {/* Hero: one visual band — avatar, identity, stats */}
              <div className="flex w-full min-w-0 flex-col gap-6 overflow-hidden rounded-2xl border border-gray-200/60 bg-gray-50/90 p-5 shadow-sm dark:border-white/[0.07] dark:bg-white/[0.04] dark:shadow-none sm:p-6 lg:flex-row lg:items-stretch lg:gap-8">
                <div className="flex shrink-0 justify-center lg:justify-start lg:pt-0.5">
                  <div className="profile-img relative h-[128px] w-[128px] shrink-0 overflow-hidden rounded-full border-[3px] border-white shadow-md dark:border-border-dark dark:shadow-[0_8px_32px_rgba(0,0,0,0.35)]">
                    <Link href="#" className="block h-full w-full">
                      <Image
                        src={getImageUrl(data?.avatar_url) || "/assets/images/avatar/avatar.png"}
                        alt={`${data?.name || "User"} image`}
                        width={128}
                        height={128}
                        className="h-full w-full object-cover transition-transform duration-300 hover:scale-[1.03]"
                        onError={(e) => {
                          (e.target as HTMLImageElement).src = "/assets/images/avatar/avatar.png";
                        }}
                      />
                    </Link>
                  </div>
                </div>

                <div className="flex min-w-0 flex-1 flex-col justify-center gap-5 text-center lg:text-start">
                  <div className="min-w-0 space-y-1">
                    <h3 className="user-name mb-0 text-2xl font-semibold tracking-tight text-gray-900 dark:text-white sm:text-[1.65rem]">
                      {data?.first_name && data?.last_name
                        ? `${data.first_name} ${data.last_name}`
                        : data?.name || "Not available"}
                    </h3>
                    <p className="mb-0 text-base text-muted">{designationDisplay}</p>
                    <p className="mb-0 text-sm text-muted opacity-90">{departmentDisplay}</p>
                  </div>

                  <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                    <div className="rounded-xl border border-gray-200/50 bg-white/80 px-3 py-2.5 text-start dark:border-white/[0.06] dark:bg-black/25">
                      <p className="mb-1 text-[10px] font-semibold uppercase tracking-wider text-label dark:text-label-dark">
                        Employee ID
                      </p>
                      <p className="text-sm font-semibold text-gray-900 dark:text-gray-100">
                        {employeeIdDisplay}
                      </p>
                    </div>
                    <div className="rounded-xl border border-gray-200/50 bg-white/80 px-3 py-2.5 text-start dark:border-white/[0.06] dark:bg-black/25">
                      <p className="mb-1 text-[10px] font-semibold uppercase tracking-wider text-label dark:text-label-dark">
                        Date of join
                      </p>
                      <p className="text-sm font-medium text-body dark:text-body-dark">
                        {data?.date_of_join
                          ? new Date(data.date_of_join).toLocaleDateString("en-US", {
                              day: "2-digit",
                              month: "2-digit",
                              year: "numeric",
                            })
                          : "—"}
                      </p>
                    </div>
                    <div className="rounded-xl border border-gray-200/50 bg-white/80 px-3 py-2.5 text-start dark:border-white/[0.06] dark:bg-black/25">
                      <p className="mb-1 text-[10px] font-semibold uppercase tracking-wider text-label dark:text-label-dark">
                        Work anniversary
                      </p>
                      <div className="text-sm font-medium leading-snug text-body dark:text-body-dark">
                        {(() => {
                          const lines = getWorkAnniversaryLines(data?.date_of_join);
                          if (!lines) {
                            return <span className="text-body/70 dark:text-body-dark/70">—</span>;
                          }
                          return (
                            <>
                              <span className="block">{lines.primary}</span>
                              {lines.secondary ? (
                                <span className="mt-1 block text-xs font-normal leading-snug text-body/90 dark:text-body-dark/90">
                                  {lines.secondary}
                                </span>
                              ) : null}
                            </>
                          );
                        })()}
                      </div>
                    </div>
                    <div className="rounded-xl border border-primary/20 bg-primary/[0.06] px-3 py-2.5 text-start dark:border-primary-dark/25 dark:bg-primary-dark/10">
                      <p className="mb-1 text-[10px] font-semibold uppercase tracking-wider text-primary dark:text-primary-dark">
                        Length of service
                      </p>
                      <p className="text-sm font-semibold text-primary dark:text-primary-dark">
                        {lengthOfService(data?.date_of_join)}
                      </p>
                    </div>
                  </div>

                  <div className="flex justify-center lg:justify-start">
                    <span className="inline-flex max-w-full items-center gap-2 rounded-full border border-info/20 bg-info-light/90 px-3.5 py-1.5 text-xs font-medium text-info dark:border-primary-dark/30 dark:bg-primary-dark/15 dark:text-primary-dark">
                      <i className="fa-regular fa-user shrink-0 opacity-80" aria-hidden />
                      <span className="text-start [overflow-wrap:anywhere]">
                        Personality:{" "}
                        {personalityText ? (
                          personalityHref ? (
                            <a
                              href={personalityHref}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-primary underline-offset-2 hover:underline dark:text-primary-dark"
                            >
                              {personalityText}
                            </a>
                          ) : (
                            personalityText
                          )
                        ) : (
                          "No result"
                        )}
                      </span>
                    </span>
                  </div>
                </div>
              </div>

              {/* Details: balanced 2-column grid (10 fields → 5 rows, no orphan) */}
              <section className="w-full min-w-0" aria-labelledby="profile-contact-heading">
                <div className="mb-5 flex flex-col gap-2 sm:flex-row sm:items-center sm:gap-4">
                  <h2
                    id="profile-contact-heading"
                    className="m-0 shrink-0 text-xs font-bold uppercase tracking-[0.12em] text-label dark:text-label-dark"
                  >
                    Contact &amp; profile
                  </h2>
                  <div className="hidden h-px min-w-0 flex-1 bg-gray-200/80 dark:bg-white/10 sm:block" />
                </div>
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">{detailNodes}</div>
              </section>
            </div>
          </div>
        </div>
      </div>

      {canEditProfile && modalOpen ? (
        <UpdateEmployeeProfileModal
          open={modalOpen}
          setOpen={setModalOpen}
          data={data}
          departments={data.departments}
          designations={data.designations}
          employeeId={employeeId}
          refetch={refetch}
        />
      ) : null}
    </>
  );
};

export default PersonalInformation;
