import AnnouncementMainArea from '@/components/pagesUI/announcement/AnnouncementMainArea';
import Wrapper from '@/components/layouts/DefaultWrapper';
import MetaData from '@/hooks/useMetaData';
import React from 'react';

const AnnouncementPage = () => {
  return (
    <>
      <MetaData pageTitle="Announcement">
        <Wrapper>
          <AnnouncementMainArea />
        </Wrapper>
      </MetaData>
    </>
  );
};

export default AnnouncementPage;
