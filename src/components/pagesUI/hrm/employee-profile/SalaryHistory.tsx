"use client";
import React from "react";

interface propsType {
    salary: string | number;
    increments: any[];
}

const SalaryHistory = ({ salary, increments }: propsType) => {
    return (
        <div className="col-span-12 md:col-span-12 xl:col-span-6 xxl:col-span-6">
            <div className="card__wrapper">
                <div className="card__title-wrap flex items-center justify-between mb-[15px]">
                    <h5 className="card__heading-title">Salary & Increments</h5>
                </div>

                <div className="mb-6 p-4 bg-primary-light rounded border border-primary-dark">
                    <h6 className="text-primary font-bold mb-1">Current Salary</h6>
                    <p className="text-2xl font-bold">{salary || "Not Specified"}</p>
                </div>

                <h6 className="font-bold mb-3">Increment History</h6>
                <div className="education__box">
                    <ul className="education__list">
                        {increments && increments.length > 0 ? (
                            increments.map((inc, index) => (
                                <li key={index}>
                                    <div className="education__user">
                                        <div className="before__circle"></div>
                                    </div>
                                    <div className="education__content">
                                        <div className="timeline-content">
                                            <div className="flex justify-between items-start">
                                                <div>
                                                    <span className="name" style={{ fontSize: '16px' }}>{inc.new_role || "Role Not Specified"}</span>
                                                    <span className="degree" style={{ color: 'var(--clr-theme-1)' }}>New Salary: {inc.new_salary}</span>
                                                </div>
                                                <span className="year">{inc.date ? new Date(inc.date).toLocaleDateString() : "N/A"}</span>
                                            </div>
                                            <div className="flex gap-4 mt-1 text-sm text-muted">
                                                <span>Type: {inc.increment_type || "N/A"}</span>
                                                <span>Tenure: {inc.tenure_months ? `${inc.tenure_months} Months` : "N/A"}</span>
                                            </div>
                                        </div>
                                    </div>
                                </li>
                            ))
                        ) : (
                            <li>No increment records available.</li>
                        )}
                    </ul>
                </div>
            </div>
        </div>
    );
};

export default SalaryHistory;
