
import { IEmployee } from "@/interface";
import Image from "next/image";
import Link from "next/link";
import React from "react";
import { usePermission } from "@/hooks/usePermission";
import { getImageUrl } from "@/lib/utils/imageUrl";

interface propsType {
  employee: IEmployee;
  onEdit?: (id: number | undefined) => void;
}


const EmployeeSingleCard = ({ employee, onEdit }: propsType) => {
  // console.log(employee.avatar_url)

  const { checkPermission } = usePermission();
  const canEditEmployee = checkPermission('edit user profiles');
  return (
    <>
      <div className="col-span-12 md:col-span-6 xl:col-span-4 xxl:col-span-3">
        <div className="card__wrapper">
          <div className="employee__wrapper text-center">
            <div className="employee__thumb mb-[15px] flex justify-center">
              {/* <Link href={`/hrm/employee-profile/${employee.id}`}> */}
                <div className="w-[100px] h-[100px] rounded-full overflow-hidden border-2 border-primary">
                  <Image
                    src={getImageUrl(employee?.avatar_url) || "/assets/images/avatar/avatar.png"}
                    alt={`${employee.name}'s avatar`}
                    width={100}
                    height={100}
                    className="w-full h-full object-cover"
                    onError={(e) => {
                      (e.target as HTMLImageElement).src = "/assets/images/avatar/avatar.png";
                    }}
                  />
                </div>
              {/* </Link> */}
            </div>
            <div className="employee__content">
              <div className="employee__meta mb-[15px]">
                <h4 className="mb-2">
                    {employee.first_name && employee.last_name ? `${employee.first_name} ${employee.last_name}` : employee.name}
                  {/* <Link href={`/hrm/employee-profile/${employee.id}`}>
                  </Link> */}
                </h4>
                {/* <p>{employee.position || (employee.designation_id ? "Designation ID: " + employee.designation_id : "Employee")}</p> */}
                <p>{employee.position || "Employee"}</p>
              </div>
              {/* <div className="common-social mb-[20px]">
                <Link href={employee.social_links?.facebook || "#"} target="_blank">
                  <i className="fa-brands fa-facebook-f"></i>
                </Link>
                <Link href={employee.social_links?.twitter || "#"} target="_blank">
                  <i className="fa-brands fa-x-twitter"></i>
                </Link>
                <Link href={employee.social_links?.linkedin || "#"} target="_blank">
                  <i className="fa-brands fa-linkedin-in"></i>
                </Link>
                <Link href={employee.social_links?.youtube || "#"} target="_blank">
                  <i className="fa-brands fa-youtube"></i>
                </Link>
              </div> */}
              <div className="employee__btn">
                <div className="flex items-center justify-center gap-[15px]">
                  {canEditEmployee && (
                    <button
                      className="btn btn-outline-primary"
                      onClick={() => onEdit && onEdit(employee.id)}
                    >
                      <i className="fa-solid fa-pen mr-1"></i> Edit
                    </button>
                  )}
                  {/* <Link
                    className="btn btn-outline-primary"
                    href={`/hrm/employee-profile/${employee.id}`}
                  >
                    View
                  </Link> */}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default EmployeeSingleCard;
