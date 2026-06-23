import AnnouncementDetailMainArea from "@/components/pagesUI/announcement/AnnouncementDetailMainArea";
import Wrapper from "@/components/layouts/DefaultWrapper";
import MetaData from "@/hooks/useMetaData";

type PageProps = { params: Promise<{ id: string }> };

export default async function AnnouncementDetailPage({ params }: PageProps) {
  const { id } = await params;
  return (
    <MetaData>
      <Wrapper>
        <AnnouncementDetailMainArea announcementId={id} />
      </Wrapper>
    </MetaData>
  );
}
