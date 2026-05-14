import AnnouncementDetailMainArea from "@/components/pagesUI/announcement/AnnouncementDetailMainArea";
import Wrapper from "@/components/layouts/DefaultWrapper";
import MetaData from "@/hooks/useMetaData";
import React from "react";

type PageProps = { params: { id: string } };

const AnnouncementDetailPage = ({ params }: PageProps) => {
  return (
    <>
      <MetaData>
        <Wrapper>
          <AnnouncementDetailMainArea announcementId={params.id} />
        </Wrapper>
      </MetaData>
    </>
  );
};

export default AnnouncementDetailPage;
