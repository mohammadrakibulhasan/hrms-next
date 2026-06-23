import Wrapper from "@/components/layouts/DefaultWrapper";
import MetaData from "@/hooks/useMetaData";
import LeaveLimitsAdminMainArea from "@/components/pagesUI/hrm/leave-limits-admin/LeaveLimitsAdminMainArea";

export default function AdminLeaveLimitsPage() {
  return (
    <MetaData>
      <Wrapper>
        <LeaveLimitsAdminMainArea />
      </Wrapper>
    </MetaData>
  );
}
