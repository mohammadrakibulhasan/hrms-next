import { redirect } from "next/navigation";

/** Legacy URL; canonical route is `/employee-profile/[id]`. */
export default async function LegacyHrmEmployeeProfileRedirect({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  redirect(`/employee-profile/${id}`);
}
