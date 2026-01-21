"use client";
import React from "react";
import Link from "next/link";

const QuickTeamAccess = () => {
    return (
        <div className="card__wrapper mb-6">
            <div className="flex items-center justify-between p-2">
                <div>
                    <h5 className="card__heading-title mb-1">Team Directory</h5>
                    <p className="text-gray-500 text-sm">Find contact details of your colleagues.</p>
                </div>

                <Link href="/employees" className="btn btn-primary">
                    Browse Directory <i className="fa-regular fa-arrow-right ml-2"></i>
                </Link>
            </div>
        </div>
    );
};

export default QuickTeamAccess;
