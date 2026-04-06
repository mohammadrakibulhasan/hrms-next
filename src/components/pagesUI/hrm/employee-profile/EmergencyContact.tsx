"use client";
import React, { useState } from "react";
import UpdateEmergencyContactModal from "./UpdateEmergencyContactModal";
import { IEmployee } from "@/interface";
import Link from "next/link";
import { useAuth } from "@/contexts/AuthContext";
import { canEditEmployeeProfileFields } from "@/lib/employeeProfilePermissions";

interface propsType {
  data: IEmployee | any;
  employeeId?: number;
  refetch?: () => void;
}

const EmergencyContact = ({ data, employeeId, refetch }: propsType) => {
  const [modalOpen, setModalOpen] = useState(false);
  const { user: authUser } = useAuth();
  const canEditProfile = canEditEmployeeProfileFields(authUser, employeeId ?? null);

  // Parse emergency contacts from array
  const emergencyContacts = Array.isArray(data?.emergencyContacts) ? data.emergencyContacts : [];
  const primary = emergencyContacts.find((contact: any) => contact.type === 'primary') || {};
  const secondary = emergencyContacts.find((contact: any) => contact.type === 'secondary') || {};

  // Prepare data for the modal (mapping back to the flat structure expected by the modal interface)
  const modalEmergencyContacts = {
    fullName: primary.name,
    relationship: primary.relationship,
    phoneNumber: primary.phone,
    emailAddress: primary.email,
    address: primary.address,
    secondaryFullName: secondary.name,
    secondaryRelationship: secondary.relationship,
    secondaryPhoneNumber: secondary.phone,
    secondaryEmailAddress: secondary.email,
    secondaryAddress: secondary.address,
  };

  return (
    <>
      <div className="col-span-12 min-w-0">
        <div className="card__wrapper h-full min-w-0">
          <div className="employee__profile-single-box relative min-w-0">
            <div className="card__title-wrap flex items-start justify-between gap-3 mb-[10px]">
              <h5 className="card__heading-title break-words pr-2">Emergency Contact</h5>
              {canEditProfile ? (
                <button
                  type="button"
                  className="edit-icon shrink-0"
                  onClick={() => setModalOpen(true)}
                  aria-label="Edit emergency contact"
                >
                  <i className="fa-solid fa-pencil"></i>
                </button>
              ) : null}
            </div>
            <div className="flex flex-col gap-5 min-w-0">
              <div className="min-w-0 w-full">
                <div className="emergency-contact min-w-0 h-full">
                  <h6 className="card__sub-title break-words">Primary Contact</h6>
                  <ul className="personal-info m-0 list-none p-0 [&_li]:mb-0">
                    <li>
                      <div className="title">Name:</div>
                      <div className="text break-words">
                        {primary.name && typeof primary.name === 'object' ? primary.name.name : (primary.name || "--")}
                      </div>
                    </li>
                    <li>
                      <div className="title">Relationship:</div>
                      <div className="text break-words">
                        {primary.relationship && typeof primary.relationship === 'object' ? primary.relationship.name : (primary.relationship || "--")}
                      </div>
                    </li>
                    <li>
                      <div className="title">Phone:</div>
                      <div className="text text-link-hover">
                        {primary.phone ? (
                          <Link
                            className="break-words"
                            href={`tel:${primary.phone && typeof primary.phone !== 'object' ? primary.phone : ''}`}
                          >
                            {primary.phone && typeof primary.phone !== 'object' ? primary.phone : 'Not available'}
                          </Link>
                        ) : (
                          "--"
                        )}
                      </div>
                    </li>
                    <li>
                      <div className="title">Email:</div>
                      <div className="text text-link-hover">
                        {primary.email ? (
                          <Link
                            className="break-words"
                            href={`mailto:${primary.email && typeof primary.email !== 'object' ? primary.email : ''}`}
                          >
                            {primary.email && typeof primary.email !== 'object' ? primary.email : 'Not available'}
                          </Link>
                        ) : (
                          "--"
                        )}
                      </div>
                    </li>
                    <li>
                      <div className="title">Address:</div>
                      <div className="text break-words">
                        {primary.address && typeof primary.address === 'object' ? 'Not available' : (primary.address || "--")}
                      </div>
                    </li>
                  </ul>
                </div>
              </div>
              <div className="min-w-0 w-full">
                <div className="emergency-contact min-w-0 h-full">
                  <h6 className="card__sub-title break-words">Secondary Contact</h6>
                  <ul className="personal-info m-0 list-none p-0 [&_li]:mb-0">
                    <li>
                      <div className="title">Name:</div>
                      <div className="text break-words">
                        {secondary.name && typeof secondary.name === 'object' ? secondary.name.name : (secondary.name || "--")}
                      </div>
                    </li>
                    <li>
                      <div className="title">Relationship:</div>
                      <div className="text break-words">
                        {secondary.relationship && typeof secondary.relationship === 'object' ? secondary.relationship.name : (secondary.relationship || "--")}
                      </div>
                    </li>
                    <li>
                      <div className="title">Phone:</div>
                      <div className="text text-link-hover">
                        {secondary.phone ? (
                          <Link className="break-words" href={`tel:${secondary.phone}`}>
                            {secondary.phone}
                          </Link>
                        ) : (
                          "--"
                        )}
                      </div>
                    </li>
                    <li>
                      <div className="title">Email:</div>
                      <div className="text text-link-hover">
                        {secondary.email ? (
                          <Link className="break-words" href={`mailto:${secondary.email}`}>
                            {secondary.email}
                          </Link>
                        ) : (
                          "--"
                        )}
                      </div>
                    </li>
                    <li>
                      <div className="title">Address:</div>
                      <div className="text break-words">
                        {secondary.address && typeof secondary.address === 'object' ? 'Not available' : (secondary.address || "--")}
                      </div>
                    </li>
                  </ul>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {canEditProfile && modalOpen ? (
        <UpdateEmergencyContactModal
          open={modalOpen}
          setOpen={setModalOpen}
          data={data}
          departments={data.departments}
          designations={data.designations}
          emergencyContacts={modalEmergencyContacts as any}
          employeeId={employeeId}
          refetch={refetch}
        />
      ) : null}
    </>
  );
};

export default EmergencyContact;
