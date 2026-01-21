"use client";
import React from "react";
import LeaveBalanceMainArea from "@/components/pagesUI/hrm/leave-balance/LeaveBalanceMainArea";
import Wrapper from "@/components/layouts/DefaultWrapper";
import MetaData from "@/hooks/useMetaData";

const LeaveBalancePage = () => {
    return (
        <>
            <MetaData pageTitle="Leave Balance">
                <Wrapper>
                    <LeaveBalanceMainArea />
                </Wrapper>
            </MetaData>
        </>
    );
};

export default LeaveBalancePage;
