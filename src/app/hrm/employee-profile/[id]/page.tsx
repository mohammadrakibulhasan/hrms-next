import Wrapper from '@/components/layouts/DefaultWrapper';
import EmployeeProfileMainArea from '@/components/pagesUI/hrm/employee-profile/EmployeeProfileMainArea';
import MetaData from '@/hooks/useMetaData';
import React from 'react';

const EmployeeProfileDetailsPage = ({ params }: { params: { id: string } }) => {
    return (
        <>
            <MetaData pageTitle="Employee Profile">
                <Wrapper>
                    <EmployeeProfileMainArea id={Number(params.id)} />
                </Wrapper>
            </MetaData>
        </>
    );
};

export default EmployeeProfileDetailsPage;
