"use client";
import React, { useState } from "react";
import UpdateEmergencyContactModal from "./UpdateEmergencyContactModal";
import { IEmployee } from "@/interface";
import Link from "next/link";

interface propsType {
  data: IEmployee | any;
  employeeId?: number;
  refetch?: () => void;
}

const EmergencyContact = ({ data, employeeId, refetch }: propsType) => {
  const [modalOpen, setModalOpen] = useState(false);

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
      <div className="col-span-12 md:col-span-12 xl:col-span-12 xxl:col-span-5">
        <div className="card__wrapper">
          <div className="employee__profile-single-box relative">
            <div className="card__title-wrap flex align-center justify-between mb-[10px]">
              <h5 className="card__heading-title">Emergency Contact</h5>
              <button
                type="button"
                className="edit-icon"
                onClick={() => setModalOpen(true)}
              >
                <i className="fa-solid fa-pencil"></i>
              </button>
            </div>
            <div className="grid grid-cols-12 gap-x-6 maxXs:gap-x-0">
              <div className="col-span-12 sm:col-span-6">
                <div className="emergency-contact">
                  <h6 className="card__sub-title mb-2.5">Primary Contact</h6>
                  <ul className="personal-info">
                    <li>
                      <div className="title">Name:</div>
                      <div className="text">{primary.name && typeof primary.name === 'object' ? primary.name.name : (primary.name || "--")}</div>
                    </li>
                    <li>
                      <div className="title">Relationship:</div>
                      <div className="text">{primary.relationship && typeof primary.relationship === 'object' ? primary.relationship.name : (primary.relationship || "--")}</div>
                    </li>
                    <li>
                      <div className="title">Phone:</div>
                      <div className="text text-link-hover">
                        {primary.phone ? (
                          <Link href={`tel:${primary.phone && typeof primary.phone !== 'object' ? primary.phone : ''}`}>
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
                          <Link href={`mailto:${primary.email && typeof primary.email !== 'object' ? primary.email : ''}`}>
                            {primary.email && typeof primary.email !== 'object' ? primary.email : 'Not available'}
                          </Link>
                        ) : (
                          "--"
                        )}
                      </div>
                    </li>
                    <li>
                      <div className="title">Address:</div>
                      <div className="text">{primary.address && typeof primary.address === 'object' ? 'Not available' : (primary.address || "--")}</div>
                    </li>
                  </ul>
                </div>
              </div>
              <div className="col-span-12 sm:col-span-6">
                <div className="emergency-contact">
                  <h6 className="card__sub-title mb-2.5">Secondary Contact</h6>
                  <ul className="personal-info">
                    <li>
                      <div className="title">Name:</div>
                      <div className="text">{secondary.name && typeof secondary.name === 'object' ? secondary.name.name : (secondary.name || "--")}</div>
                    </li>
                    <li>
                      <div className="title">Relationship:</div>
                      <div className="text">{secondary.relationship && typeof secondary.relationship === 'object' ? secondary.relationship.name : (secondary.relationship || "--")}</div>
                    </li>
                    <li>
                      <div className="title">Phone:</div>
                      <div className="text text-link-hover">
                        {secondary.phone ? (
                          <Link href={`tel:${secondary.phone}`}>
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
                          <Link href={`mailto:${secondary.email}`}>
                            {secondary.email}
                          </Link>
                        ) : (
                          "--"
                        )}
                      </div>
                    </li>
                    <li>
                      <div className="title">Address:</div>
                      <div className="text">{secondary.address && typeof secondary.address === 'object' ? 'Not available' : (secondary.address || "--")}</div>
                    </li>
                  </ul>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {modalOpen && (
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
      )}
    </>
  );
};

export default EmergencyContact;
