import Wrapper from '@/components/layouts/DefaultWrapper';
import EmployeeProfileMainArea from '@/components/pagesUI/hrm/employee-profile/EmployeeProfileMainArea';
import MetaData from '@/hooks/useMetaData';

type PageProps = { params: Promise<{ slug: string }> };

export default async function EmplyeeProfileDetailsPage({ params }: PageProps) {
  const { slug } = await params;
  return (
    <MetaData>
      <Wrapper>
        <EmployeeProfileMainArea id={Number(slug)} />
      </Wrapper>
    </MetaData>
  );
}
