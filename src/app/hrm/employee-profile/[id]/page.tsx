import { redirect } from "next/navigation";

/** Legacy URL; canonical route is `/employee-profile/[id]`. */
export default function LegacyHrmEmployeeProfileRedirect({
  params,
}: {
  params: { id: string };
}) {
  redirect(`/employee-profile/${params.id}`);
}
