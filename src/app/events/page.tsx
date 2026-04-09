import Wrapper from '@/components/layouts/DefaultWrapper';
import HolidaysMainArea from '@/components/pagesUI/hrm/holidays/HolidaysMainArea';
import MetaData from '@/hooks/useMetaData';
import React from 'react';

const EventsPage = () => {
  return (
    <>
      <MetaData>
        <Wrapper>
          <HolidaysMainArea />
        </Wrapper>
      </MetaData>
    </>
  );
};

export default EventsPage;
