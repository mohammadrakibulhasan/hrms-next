"use client";
import React, { useState, useEffect } from "react";
import Link from "next/link";
import Box from "@mui/material/Box";
import Table from "@mui/material/Table";
import TableBody from "@mui/material/TableBody";
import TableCell from "@mui/material/TableCell";
import TableContainer from "@mui/material/TableContainer";
import TableHead from "@mui/material/TableHead";
import Pagination from "@mui/material/Pagination";
import TableRow from "@mui/material/TableRow";
import TableSortLabel from "@mui/material/TableSortLabel";
import Paper from "@mui/material/Paper";
import { visuallyHidden } from "@mui/utils";
import useMaterialTableHook from "@/hooks/useMaterialTableHook";
import { IRole } from "@/interface/table.interface";
import { apiService } from "@/services/apiService"; // Ensure apiService is imported
import AddRoleModal from "./AddRoleModal"; // Will be created
import EditRoleModal from "./EditRoleModal"; // Will be created
import DeleteModal from "@/components/common/DeleteModal";
import TableControls from "@/components/elements/SharedInputs/TableControls";
import { toast } from "sonner"; // Assuming sonner is used for notifications based on context

const headCells = [
    { id: "id", numeric: false, disablePadding: false, label: "ID" },
    { id: "name", numeric: false, disablePadding: false, label: "Role Name" },
    { id: "guard_name", numeric: false, disablePadding: false, label: "Guard Name" },
    { id: "users_count", numeric: true, disablePadding: false, label: "Users" },
    { id: "action", numeric: false, disablePadding: false, label: "Action" },
];

const RolesTable = () => {
    const [roles, setRoles] = useState<IRole[]>([]);
    const [modalOpen, setModalOpen] = useState(false);
    const [editData, setEditData] = useState<IRole | null>(null);
    const [editModalOpen, setEditModalOpen] = useState(false);
    const [modalDeleteOpen, setModalDeleteOpen] = useState(false);
    const [deleteId, setDeleteId] = useState<number>(0);

    const fetchRoles = async () => {
        try {
            const response = await apiService.get("/tenant/roles");
            if (response && response.data) {
                // The API might return { data: roles[], message: string } or similar
                // Adjust based on actual API response structure seen in controller
                // Controller returns: $this->success($roles, ...)
                // Check apiService implementation, usually response.data is the payload if axios
                // But RoleController index returns specific structure.
                // Assuming apiService handles basic extraction, response.data might be the array.
                // Re-calibrating based on controller:
                // return $this->success($roles, ...);
                // So likely response.data (payload) -> data (roles array) if using standard Laravel resource/json response
                // Or just response if apiService unwraps it.
                // Safest bet: check if array or try accessing .data
                const roleData = Array.isArray(response) ? response : (response.data || []);
                setRoles(roleData);
            }
        } catch (error) {
            console.error("Failed to fetch roles:", error);
            // toast.error("Failed to load roles");
        }
    };

    useEffect(() => {
        fetchRoles();
    }, []);

    const {
        order,
        orderBy,
        selected,
        page,
        rowsPerPage,
        searchQuery,
        paginatedRows,
        filteredRows,
        handleDelete,
        handleRequestSort,
        handleClick,
        handleChangePage,
        handleChangeRowsPerPage,
        handleSearchChange,
    } = useMaterialTableHook<IRole | any>(roles, 10);

    const confirmDelete = async () => {
        try {
            await apiService.delete(`/tenant/roles/${deleteId}`);
            toast.success("Role deleted successfully");
            setModalDeleteOpen(false);
            fetchRoles(); // Refresh
        } catch (error: any) {
            console.error("Failed to delete role:", error);
            toast.error(error.response?.data?.message || "Failed to delete role");
        }
    };


    return (
        <>
            <div className="col-span-12">
                <div className="card__wrapper">
                    <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
                        <h5 className="card__heading-title tracking-normal leading-snug text-heading dark:text-title-dark">
                            Roles List
                        </h5>
                        <button
                            type="button"
                            className="btn btn-primary inline-flex shrink-0 items-center justify-center gap-2 whitespace-nowrap px-4 py-2.5 text-sm font-semibold leading-normal"
                            onClick={() => setModalOpen(true)}
                        >
                            <i className="fa-regular fa-plus text-base leading-none" aria-hidden={true} />
                            <span>Add Role</span>
                        </button>
                    </div>

                    <div className="manaz-common-mat-list w-full table__wrapper table-responsive mat-list-without-checkbox">
                        <TableControls
                            rowsPerPage={rowsPerPage}
                            searchQuery={searchQuery}
                            handleChangeRowsPerPage={handleChangeRowsPerPage}
                            handleSearchChange={handleSearchChange}
                        />
                        <Box sx={{ width: "100%" }} className="table-responsive">
                            <Paper sx={{ width: "100%", mb: 2 }}>
                                <TableContainer className="table mb-[20px] hover multiple_tables w-full">
                                    <Table aria-labelledby="tableTitle" className="whitespace-nowrap">
                                        <TableHead>
                                            <TableRow className="table__title">
                                                {headCells.map((headCell) => (
                                                    <TableCell
                                                        className="table__title"
                                                        key={headCell.id}
                                                        sortDirection={orderBy === headCell.id ? order : false}
                                                    >
                                                        <TableSortLabel
                                                            active={orderBy === headCell.id}
                                                            direction={orderBy === headCell.id ? order : "asc"}
                                                            onClick={() => handleRequestSort(headCell.id)}
                                                        >
                                                            {headCell.label}
                                                            {orderBy === headCell.id ? (
                                                                <Box component="span" sx={visuallyHidden}>
                                                                    {order === "desc" ? "sorted descending" : "sorted ascending"}
                                                                </Box>
                                                            ) : null}
                                                        </TableSortLabel>
                                                    </TableCell>
                                                ))}
                                            </TableRow>
                                        </TableHead>
                                        <TableBody className="table__body">
                                            {paginatedRows.length > 0 ? (
                                                paginatedRows.map((row, index) => (
                                                    <TableRow
                                                        key={row.id}
                                                        selected={selected.includes(index)}
                                                        onClick={() => handleClick(index)}
                                                    >
                                                        <TableCell className="table__loan-id">{row.id}</TableCell>
                                                        <TableCell className="table__loan-amount">{row.name}</TableCell>
                                                        <TableCell className="table__loan-amount">{row.guard_name}</TableCell>
                                                        <TableCell className="table__loan-amount">
                                                            <Link
                                                                href={`/administration/roles-permissions/${row.id}/users`}
                                                                className="text-primary font-medium hover:underline"
                                                                onClick={(e) => e.stopPropagation()}
                                                            >
                                                                {row.users_count ?? 0}
                                                            </Link>
                                                        </TableCell>
                                                        <TableCell className="table__icon-box">
                                                            <div className="flex items-center justify-start gap-[10px]">
                                                                <button
                                                                    type="button"
                                                                    className="table__icon edit"
                                                                    onClick={(e) => {
                                                                        e.stopPropagation();
                                                                        setEditData(row);
                                                                        setEditModalOpen(true);
                                                                    }}
                                                                >
                                                                    <i className="fa-sharp fa-light fa-pen"></i>
                                                                </button>
                                                                {!row.is_protected && (
                                                                    <button
                                                                        className="removeBtn table__icon delete"
                                                                        onClick={(e) => {
                                                                            e.stopPropagation();
                                                                            setDeleteId(row.id);
                                                                            setModalDeleteOpen(true);
                                                                        }}
                                                                    >
                                                                        <i className="fa-regular fa-trash"></i>
                                                                    </button>
                                                                )}
                                                            </div>
                                                        </TableCell>
                                                    </TableRow>
                                                ))
                                            ) : (
                                                <TableRow>
                                                    <TableCell colSpan={5} className="text-center">No roles found</TableCell>
                                                </TableRow>
                                            )}
                                        </TableBody>
                                    </Table>
                                </TableContainer>
                            </Paper>
                        </Box>
                        <div className="table-pagination">
                            <Box className="table-search-box mt-[30px]" sx={{ p: 2 }}>
                                <Box>
                                    {`Showing ${(page - 1) * rowsPerPage + 1} to ${Math.min(page * rowsPerPage, filteredRows.length)} of ${filteredRows.length} entries`}
                                </Box>
                                <Pagination
                                    count={Math.ceil(filteredRows.length / rowsPerPage)}
                                    page={page}
                                    onChange={(e, value) => handleChangePage(value)}
                                    variant="outlined"
                                    shape="rounded"
                                    className="manaz-pagination-button"
                                />
                            </Box>
                        </div>
                    </div>
                </div>
            </div>

            {/* Modals will be placed here */}
            {modalOpen && <AddRoleModal open={modalOpen} setOpen={setModalOpen} refreshData={fetchRoles} />}
            {editModalOpen && editData && <EditRoleModal open={editModalOpen} setOpen={setEditModalOpen} editData={editData} refreshData={fetchRoles} />}

            {modalDeleteOpen && (
                <DeleteModal
                    open={modalDeleteOpen}
                    setOpen={setModalDeleteOpen}
                    handleDeleteFunc={confirmDelete}
                    deleteId={deleteId}
                />
            )}
        </>
    );
};

export default RolesTable;
