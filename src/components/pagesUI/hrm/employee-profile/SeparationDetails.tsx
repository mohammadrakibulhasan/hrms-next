"use client";
import React from "react";

interface propsType {
    data: {
        separation_date?: string;
        separation_reason?: string;
        separation_destination?: string;
    };
}

const SeparationDetails = ({ data }: propsType) => {
    // if (!data?.separation_date && !data?.separation_reason && !data?.separation_destination) {
    //     return null;
    // }

    return (
        <div className="col-span-12 md:col-span-6 xl:col-span-4">
            <div className="card__wrapper h-full">
                <div className="card__title-wrap flex align-center justify-between mb-[15px]">
                    <h5 className="card__heading-title">Separation Details</h5>
                </div>
                <div className="personal-info-wrapper">
                    <ul className="personal-info">
                        <li>
                            <div className="title">Date:</div>
                            <div className="text">{data.separation_date ? new Date(data.separation_date).toLocaleDateString() : "N/A"}</div>
                        </li>
                        <li>
                            <div className="title">Reason:</div>
                            <div className="text">{data.separation_reason || "N/A"}</div>
                        </li>
                        <li>
                            <div className="title">Destination:</div>
                            <div className="text">{data.separation_destination || "N/A"}</div>
                        </li>
                    </ul>
                </div>
            </div>
        </div>
    );
};

export default SeparationDetails;
