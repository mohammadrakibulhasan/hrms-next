import Wrapper from "@/components/layouts/DefaultWrapper";
import MeetingsAdminMainArea from "@/components/pagesUI/hrm/meetings/MeetingsAdminMainArea";
import MetaData from "@/hooks/useMetaData";
import React from "react";

const AdminMeetingsPage = () => (
  <MetaData>
    <Wrapper>
      <MeetingsAdminMainArea />
    </Wrapper>
  </MetaData>
);

export default AdminMeetingsPage;
