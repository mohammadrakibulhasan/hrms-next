import Wrapper from "@/components/layouts/DefaultWrapper";
import WeekendWorkDaysMainArea from "@/components/pagesUI/hrm/attendance/WeekendWorkDaysMainArea";
import MetaData from "@/hooks/useMetaData";
import React from "react";

const AdminWeekendWorkDaysPage = () => {
  return (
    <MetaData>
      <Wrapper>
        <WeekendWorkDaysMainArea />
      </Wrapper>
    </MetaData>
  );
};

export default AdminWeekendWorkDaysPage;
