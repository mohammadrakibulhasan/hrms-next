"use client";
import React from "react";
import Link from "next/link";

const QuickTeamAccess = () => {
    return (
        <div className="card__wrapper mb-6 w-full min-w-0 overflow-hidden">
            {/* Grid + minmax(0,1fr) avoids flex “content-sized” collapse that verticalizes one character per line */}
            <div className="grid w-full min-w-0 grid-cols-1 gap-4 p-3 sm:p-4 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center">
                <div className="min-w-0 space-y-1">
                    <h5 className="card__heading-title mb-0 leading-snug [overflow-wrap:anywhere]">
                        Team Directory
                    </h5>
                    <p className="text-sm leading-relaxed text-gray-500 [overflow-wrap:anywhere] dark:text-gray-400">
                        Find contact details of your colleagues.
                    </p>
                </div>

                <Link
                    href="/employees"
                    className="btn btn-primary inline-flex w-full shrink-0 items-center justify-center justify-self-stretch sm:w-auto sm:justify-self-end"
                >
                    Browse Directory{" "}
                    <i className="fa-regular fa-arrow-right ms-2 shrink-0" aria-hidden />
                </Link>
            </div>
        </div>
    );
};

export default QuickTeamAccess;
