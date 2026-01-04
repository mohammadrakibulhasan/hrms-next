import RolesPermissionsMainArea from '@/components/pagesUI/administration/roles-permissions/RolesPermissionsMainArea';
import Wrapper from '@/components/layouts/DefaultWrapper';
import MetaData from '@/hooks/useMetaData';
import React from 'react';  

const RolesPermissionsPage = () => {
    return (
        <>
        <MetaData pageTitle="Roles & Permissions">
        <Wrapper>
            <RolesPermissionsMainArea />
        </Wrapper>
        </MetaData>
        </>
    );
};

export default RolesPermissionsPage;
