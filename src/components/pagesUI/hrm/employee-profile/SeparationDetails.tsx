"use client";
import React from "react";

interface propsType {
    data: {
        separation_date?: string;
        separation_reason?: string;
        separation_destination?: string;
    };
}

/** "N/A" must not wrap (UAX line-breaking allows a break after "/"). */
const na = <span className="whitespace-nowrap">N/A</span>;

const SeparationDetails = ({ data }: propsType) => {
    // if (!data?.separation_date && !data?.separation_reason && !data?.separation_destination) {
    //     return null;
    // }

    return (
        <div className="col-span-12 md:col-span-6 xl:col-span-4 min-w-0">
            <div className="card__wrapper h-full min-w-0 overflow-hidden">
                <div className="card__title-wrap flex items-start justify-between mb-[15px]">
                    <h5 className="card__heading-title break-words">Separation Details</h5>
                </div>
                <div className="personal-info-wrapper profile-personal-details min-w-0">
                    <ul className="personal-info space-y-3">
                        <li className="min-w-0">
                            <div className="title">Date:</div>
                            <div className="text break-words">
                                {data.separation_date
                                    ? new Date(data.separation_date).toLocaleDateString()
                                    : na}
                            </div>
                        </li>
                        <li className="min-w-0">
                            <div className="title">Reason:</div>
                            <div className="text break-words">
                                {data.separation_reason?.trim() ? data.separation_reason : na}
                            </div>
                        </li>
                        <li className="min-w-0">
                            <div className="title">Destination:</div>
                            <div className="text break-words">
                                {data.separation_destination?.trim() ? data.separation_destination : na}
                            </div>
                        </li>
                    </ul>
                </div>
            </div>
        </div>
    );
};

export default SeparationDetails;
