import RoleUsersMainArea from "@/components/pagesUI/administration/roles-permissions/RoleUsersMainArea";

type PageProps = {
  params: Promise<{ roleId: string }>;
};

export default async function RoleUsersPage({ params }: PageProps) {
  const { roleId } = await params;
  return <RoleUsersMainArea roleId={roleId} />;
}
