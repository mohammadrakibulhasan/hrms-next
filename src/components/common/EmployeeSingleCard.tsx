import { IEmployee } from "@/interface";
import Image from "next/image";
import React from "react";
import { usePermission } from "@/hooks/usePermission";
import { getImageUrl } from "@/lib/utils/imageUrl";

interface propsType {
  employee: IEmployee;
  onEdit?: (id: number | undefined) => void;
}

type EmployeeWithRelations = IEmployee & {
  designation?: { name?: string };
};

function displayName(e: IEmployee): string {
  if (e.first_name && e.last_name) {
    return `${e.first_name} ${e.last_name}`.trim();
  }
  return (e.name && String(e.name).trim()) || "—";
}

function displayRole(e: IEmployee): string {
  const ex = e as EmployeeWithRelations;
  const fromRelation = ex.designation?.name && String(ex.designation.name).trim();
  if (fromRelation) return fromRelation;
  if (e.position && String(e.position).trim()) return String(e.position).trim();
  return "Employee";
}

function displayEmail(e: IEmployee): string {
  const v =
    (e.official_email && String(e.official_email).trim()) ||
    (e.email && String(e.email).trim()) ||
    (e.personal_email && String(e.personal_email).trim()) ||
    "";
  return v || "";
}

function displayPhone(e: IEmployee): string {
  const v =
    (e.phone && String(e.phone).trim()) ||
    (e.phone_alternate && String(e.phone_alternate).trim()) ||
    "";
  return v || "";
}

const EmployeeSingleCard = ({ employee, onEdit }: propsType) => {
  const { checkPermission } = usePermission();
  const canEditEmployee = checkPermission("edit user profiles");
  const name = displayName(employee);
  const role = displayRole(employee);
  const emailText = displayEmail(employee);
  const phoneText = displayPhone(employee);

  return (
    <div className="col-span-12 md:col-span-6 xl:col-span-4 xxl:col-span-3">
      <div
        className={[
          "card__wrapper group relative flex h-full min-h-[300px] flex-col overflow-hidden rounded-2xl",
          "border border-borderLightest bg-card shadow-sm",
          "transition-all duration-200 ease-out",
          "hover:-translate-y-0.5 hover:border-primary/30 hover:shadow-lg hover:shadow-primary/5",
          "dark:border-borderLightest-dark dark:bg-card-dark dark:hover:border-primary/35 dark:hover:shadow-primary/10",
        ].join(" ")}
      >
        <div
          className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-primary/35 to-transparent opacity-90"
          aria-hidden
        />

        <div className="relative flex flex-1 flex-col">
          <div className="mb-5 flex justify-center">
            <div className="relative">
              <div
                className="absolute -inset-1 rounded-full bg-primary/15 opacity-0 blur-md transition-opacity duration-200 group-hover:opacity-100"
                aria-hidden
              />
              <div className="relative rounded-full p-[3px] shadow-md ring-2 ring-primary/25 dark:ring-primary/35">
                <div className="h-[96px] w-[96px] overflow-hidden rounded-full border-2 border-white bg-bgLightest dark:border-card-dark dark:bg-bgLightest-dark">
                  <Image
                    src={getImageUrl(employee?.avatar_url) || "/assets/images/avatar/avatar.png"}
                    alt=""
                    width={96}
                    height={96}
                    className="h-full w-full object-cover"
                    onError={(ev) => {
                      (ev.target as HTMLImageElement).src = "/assets/images/avatar/avatar.png";
                    }}
                  />
                </div>
              </div>
            </div>
          </div>

          <div className="mb-1 text-center">
            <h3 className="mb-2 line-clamp-2 text-lg font-semibold leading-snug tracking-tight text-title dark:text-title-dark">
              {name}
            </h3>
            <span className="inline-flex max-w-full items-center justify-center rounded-full bg-primary/[0.09] px-3 py-1 text-xs font-semibold uppercase tracking-wide text-primary dark:bg-primary/15 dark:text-primary-dark">
              <span className="truncate">{role}</span>
            </span>
          </div>

          <div
            className="mt-3 flex items-center justify-center gap-3"
            role="group"
            aria-label="Contact"
          >
            {emailText ? (
              <a
                href={`mailto:${emailText}`}
                title={emailText}
                aria-label={`Email ${emailText}`}
                className="flex h-10 w-10 items-center justify-center rounded-full border border-borderLightest bg-white text-primary shadow-sm transition hover:border-primary/40 hover:bg-primary/10 hover:text-primary dark:border-borderLightest-dark dark:bg-card-dark dark:text-primary-dark dark:hover:bg-primary/15"
              >
                <i className="fa-regular fa-envelope text-[15px]" aria-hidden />
              </a>
            ) : (
              <span
                className="flex h-10 w-10 cursor-default items-center justify-center rounded-full border border-dashed border-borderLightest/70 bg-bgLightest/50 text-muted opacity-50 dark:border-borderLightest-dark dark:bg-white/[0.03]"
                title="No email on file"
                aria-label="No email on file"
              >
                <i className="fa-regular fa-envelope text-[15px]" aria-hidden />
              </span>
            )}
            {phoneText ? (
              <a
                href={`tel:${phoneText.replace(/\s/g, "")}`}
                title={phoneText}
                aria-label={`Phone ${phoneText}`}
                className="flex h-10 w-10 items-center justify-center rounded-full border border-borderLightest bg-white text-primary shadow-sm transition hover:border-primary/40 hover:bg-primary/10 hover:text-primary dark:border-borderLightest-dark dark:bg-card-dark dark:text-primary-dark dark:hover:bg-primary/15"
              >
                <i className="fa-solid fa-phone text-[14px]" aria-hidden />
              </a>
            ) : (
              <span
                className="flex h-10 w-10 cursor-default items-center justify-center rounded-full border border-dashed border-borderLightest/70 bg-bgLightest/50 text-muted opacity-50 dark:border-borderLightest-dark dark:bg-white/[0.03]"
                title="No phone on file"
                aria-label="No phone on file"
              >
                <i className="fa-solid fa-phone text-[14px]" aria-hidden />
              </span>
            )}
          </div>

          {canEditEmployee ? (
            <>
              <div className="min-h-2 flex-1" aria-hidden />
              <div className="mt-4 border-t border-borderLightest pt-4 dark:border-borderLightest-dark">
                <button
                  type="button"
                  className="btn btn-outline-primary w-full rounded-xl py-2.5 text-sm font-semibold shadow-none transition hover:shadow-sm"
                  onClick={() => onEdit && onEdit(employee.id)}
                >
                  <i className="fa-solid fa-pen me-2 text-xs opacity-90" aria-hidden />
                  Edit profile
                </button>
              </div>
            </>
          ) : null}
        </div>
      </div>
    </div>
  );
};

export default EmployeeSingleCard;
