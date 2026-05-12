"use client";
import React, { useState, useEffect } from "react";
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
import { IPermission } from "@/interface/table.interface";
import { apiService } from "@/services/apiService";
import AddPermissionModal from "./AddPermissionModal";
import EditPermissionModal from "./EditPermissionModal";
import DeleteModal from "@/components/common/DeleteModal";
import TableControls from "@/components/elements/SharedInputs/TableControls";
import { toast } from "sonner";

const headCells = [
    { id: "id", numeric: false, disablePadding: false, label: "ID" },
    { id: "name", numeric: false, disablePadding: false, label: "Permission Name" },
    { id: "guard_name", numeric: false, disablePadding: false, label: "Guard Name" },
    { id: "action", numeric: false, disablePadding: false, label: "Action" },
];

const PermissionsTable = () => {
    const [permissions, setPermissions] = useState<IPermission[]>([]);
    const [modalOpen, setModalOpen] = useState(false);
    const [editData, setEditData] = useState<IPermission | null>(null);
    const [editModalOpen, setEditModalOpen] = useState(false);
    const [modalDeleteOpen, setModalDeleteOpen] = useState(false);
    const [deleteId, setDeleteId] = useState<number>(0);

    const fetchPermissions = async () => {
        try {
            const response = await apiService.get("/tenant/permissions");
            if (response) {
                const permissionData = Array.isArray(response) ? response : (response.permissions || response.data || []);
                setPermissions(permissionData);
            }
        } catch (error) {
            console.error("Failed to fetch permissions:", error);
        }
    };

    useEffect(() => {
        fetchPermissions();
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
        handleRequestSort,
        handleClick,
        handleChangePage,
        handleChangeRowsPerPage,
        handleSearchChange,
    } = useMaterialTableHook<IPermission | any>(permissions, 10);

    const confirmDelete = async () => {
        try {
            await apiService.delete(`/tenant/permissions/${deleteId}`);
            toast.success("Permission deleted successfully");
            setModalDeleteOpen(false);
            fetchPermissions();
        } catch (error: any) {
            console.error("Failed to delete permission:", error);
            toast.error(error.response?.data?.message || "Failed to delete permission");
        }
    };

    return (
        <>
            <div className="col-span-12">
                <div className="card__wrapper">
                    <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
                        <h5 className="card__heading-title tracking-normal leading-snug text-heading dark:text-title-dark">
                            Permissions List
                        </h5>
                        <button
                            type="button"
                            className="btn btn-primary inline-flex shrink-0 items-center justify-center gap-2 whitespace-nowrap px-4 py-2.5 text-sm font-semibold leading-normal"
                            onClick={() => setModalOpen(true)}
                        >
                            <i className="fa-regular fa-plus text-base leading-none" aria-hidden={true} />
                            <span>Add Permission</span>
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
                                                            </div>
                                                        </TableCell>
                                                    </TableRow>
                                                ))
                                            ) : (
                                                <TableRow>
                                                    <TableCell colSpan={4} className="text-center">No permissions found</TableCell>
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

            {modalOpen && <AddPermissionModal open={modalOpen} setOpen={setModalOpen} refreshData={fetchPermissions} />}
            {editModalOpen && editData && <EditPermissionModal open={editModalOpen} setOpen={setEditModalOpen} editData={editData} refreshData={fetchPermissions} />}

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

export default PermissionsTable;
