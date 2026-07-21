"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import Breadcrumb from "@/common/Breadcrumb/breadcrumb";
import Box from "@mui/material/Box";
import Paper from "@mui/material/Paper";
import Table from "@mui/material/Table";
import TableBody from "@mui/material/TableBody";
import TableCell from "@mui/material/TableCell";
import TableContainer from "@mui/material/TableContainer";
import TableHead from "@mui/material/TableHead";
import TableRow from "@mui/material/TableRow";
import Pagination from "@mui/material/Pagination";
import { apiService } from "@/services/apiService";
import AddNewEmployeeModal from "@/components/pagesUI/hrm/employee/AddNewEmployeeModal";
import { useAuth } from "@/contexts/AuthContext";
import { hasRole, ROLE_NAMES } from "@/lib/accessControl";

type RoleUserRow = {
  id: number;
  employee_id?: string;
  name?: string;
  full_name?: string;
  first_name?: string;
  last_name?: string;
  email?: string;
  department?: { id: number; name: string } | null;
  roles?: { id: number; name: string }[];
};

type RoleUsersPayload = {
  role?: { id: number; name: string };
  data?: RoleUserRow[];
  current_page?: number;
  last_page?: number;
  per_page?: number;
  total?: number;
};

type RoleUsersMainAreaProps = {
  roleId: string;
};

const RoleUsersMainArea = ({ roleId }: RoleUsersMainAreaProps) => {
  const { user: authUser } = useAuth();
  const [users, setUsers] = useState<RoleUserRow[]>([]);
  const [roleName, setRoleName] = useState("");
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [selectedUserId, setSelectedUserId] = useState<number | null>(null);

  const canEditUsers = useMemo(
    () =>
      hasRole(authUser, ROLE_NAMES.TENANT_ADMIN) ||
      hasRole(authUser, ROLE_NAMES.SUPER_ADMIN),
    [authUser],
  );

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedSearch(search.trim()), 400);
    return () => clearTimeout(timer);
  }, [search]);

  const fetchUsers = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({
        page: String(page),
        per_page: "15",
      });
      if (debouncedSearch) params.append("search", debouncedSearch);

      const response = await apiService.get(`/tenant/roles/${roleId}/users?${params.toString()}`);
      const root = (response ?? {}) as RoleUsersPayload & {
        success?: boolean;
        message?: string;
      };

      // ApiResponse flattens paginated payloads: users live in `data`, meta at root level.
      const rows = Array.isArray(root.data)
        ? root.data
        : Array.isArray((root as { users?: RoleUserRow[] }).users)
          ? (root as { users: RoleUserRow[] }).users
          : [];

      setUsers(rows);
      setRoleName(root.role?.name ?? "");
      setTotalPages(root.last_page ?? 1);
      setTotal(root.total ?? rows.length);
    } catch (error) {
      console.error("Failed to fetch role users:", error);
      setUsers([]);
    } finally {
      setLoading(false);
    }
  }, [roleId, page, debouncedSearch]);

  useEffect(() => {
    fetchUsers();
  }, [fetchUsers]);

  useEffect(() => {
    setPage(1);
  }, [debouncedSearch]);

  const handleEdit = (userId: number) => {
    setSelectedUserId(userId);
    setEditModalOpen(true);
  };

  const handleModalClose = (open: React.SetStateAction<boolean>) => {
    setEditModalOpen(open);
    const isOpen = typeof open === "function" ? open(editModalOpen) : open;
    if (!isOpen) {
      setSelectedUserId(null);
      fetchUsers();
    }
  };

  const displayName = (row: RoleUserRow) =>
    row.full_name ||
    row.name ||
    [row.first_name, row.last_name].filter(Boolean).join(" ") ||
    "—";

  return (
    <>
      <div className="app__slide-wrapper">
        <Breadcrumb
          subTitle="Administration"
          breadTitle={roleName ? `${roleName} users` : "Role users"}
        />

        <div className="grid grid-cols-12 gap-x-6 max-md:gap-x-0">
          <div className="col-span-12">
            <div className="card__wrapper">
              <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <h5 className="card__heading-title tracking-normal leading-snug text-heading dark:text-title-dark">
                    {roleName ? `${roleName} — Users` : "Role users"}
                  </h5>
                  <p className="text-sm text-body mt-1">
                    {total} user{total === 1 ? "" : "s"} with this role
                  </p>
                </div>
                <Link
                  href="/administration/roles-permissions"
                  className="btn btn-outline-primary inline-flex items-center gap-2"
                >
                  <i className="fa-solid fa-arrow-left" aria-hidden />
                  Back to roles
                </Link>
              </div>

              <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <input
                  type="search"
                  className="form-control max-w-md"
                  placeholder="Search by name, email, or employee ID"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
              </div>

              <Box sx={{ width: "100%" }}>
                <Paper sx={{ width: "100%", mb: 2 }}>
                  <TableContainer className="table mb-[20px] w-full">
                    <Table aria-label="Role users table" className="whitespace-nowrap">
                      <TableHead>
                        <TableRow className="table__title">
                          <TableCell className="table__title">Employee ID</TableCell>
                          <TableCell className="table__title">Name</TableCell>
                          <TableCell className="table__title">Email</TableCell>
                          <TableCell className="table__title">Department</TableCell>
                          <TableCell className="table__title">Roles</TableCell>
                          {canEditUsers && <TableCell className="table__title">Action</TableCell>}
                        </TableRow>
                      </TableHead>
                      <TableBody className="table__body">
                        {loading ? (
                          <TableRow>
                            <TableCell colSpan={canEditUsers ? 6 : 5} className="text-center py-8">
                              Loading...
                            </TableCell>
                          </TableRow>
                        ) : users.length > 0 ? (
                          users.map((row) => (
                            <TableRow key={row.id}>
                              <TableCell>{row.employee_id || "—"}</TableCell>
                              <TableCell>{displayName(row)}</TableCell>
                              <TableCell>{row.email || "—"}</TableCell>
                              <TableCell>{row.department?.name || "—"}</TableCell>
                              <TableCell>
                                {(row.roles ?? []).map((r) => r.name).join(", ") || "—"}
                              </TableCell>
                              {canEditUsers && (
                                <TableCell>
                                  <button
                                    type="button"
                                    className="table__icon edit"
                                    title="Edit employee"
                                    onClick={() => handleEdit(row.id)}
                                  >
                                    <i className="fa-sharp fa-light fa-pen" />
                                  </button>
                                </TableCell>
                              )}
                            </TableRow>
                          ))
                        ) : (
                          <TableRow>
                            <TableCell colSpan={canEditUsers ? 6 : 5} className="text-center py-8">
                              No users found for this role.
                            </TableCell>
                          </TableRow>
                        )}
                      </TableBody>
                    </Table>
                  </TableContainer>
                </Paper>
              </Box>

              {totalPages > 1 && (
                <div className="table-pagination flex justify-end">
                  <Pagination
                    count={totalPages}
                    page={page}
                    onChange={(_, value) => setPage(value)}
                    variant="outlined"
                    shape="rounded"
                    className="manaz-pagination-button"
                  />
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {canEditUsers && (
        <AddNewEmployeeModal
          open={editModalOpen}
          setOpen={handleModalClose}
          refetch={fetchUsers}
          editId={selectedUserId}
          roleEditable={canEditUsers}
        />
      )}
    </>
  );
};

export default RoleUsersMainArea;
