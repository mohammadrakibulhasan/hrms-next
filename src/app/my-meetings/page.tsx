import Wrapper from "@/components/layouts/DefaultWrapper";
import MeetingsEmployeeMainArea from "@/components/pagesUI/hrm/meetings/MeetingsEmployeeMainArea";
import MetaData from "@/hooks/useMetaData";
import React from "react";

const MyMeetingsPage = () => (
  <MetaData>
    <Wrapper>
      <MeetingsEmployeeMainArea />
    </Wrapper>
  </MetaData>
);

export default MyMeetingsPage;
