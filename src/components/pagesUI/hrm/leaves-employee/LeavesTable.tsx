/* eslint-disable react-hooks/rules-of-hooks */
"use client";
import React, { useState } from "react";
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
import { IEmployeeLeave } from "@/interface/table.interface";
import { employeeLeaveHeadCells } from "@/data/table-head-cell/table-head";
import { useTableStatusHook } from "@/hooks/use-condition-class";
import LeavesEditModal from "./LeavesEditModal";
import DeleteModal from "@/components/common/DeleteModal";
import TableControls from "@/components/elements/SharedInputs/TableControls";
import TableExportButtons from "@/components/common/TableExportButtons";
import { apiService } from "@/services/apiService";
import { toast } from "sonner";
import { formatLeaveDaysWithCasual } from "@/lib/leaveBalance";
import { formatLeaveDurationDhaka } from "@/lib/utils/calendarDate";
import * as XLSX from "xlsx";

interface LeavesTableProps {
  data: IEmployeeLeave[];
  refetch: () => void;
}

const LeavesTable = ({ data, refetch }: LeavesTableProps) => {
  const [modalOpen, setModalOpen] = useState(false);
  const [editData, setEditData] = useState<IEmployeeLeave | null>(null);
  const [modalDeleteOpen, setModalDeleteOpen] = useState(false);
  const [deleteId, setDeleteId] = useState<number>(0);
  const memoizedData = React.useMemo(() => data || [], [data]);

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
  } = useMaterialTableHook<IEmployeeLeave | any>(memoizedData, 10);

  const formatStatus = (s: string | undefined) =>
    s ? s.charAt(0).toUpperCase() + s.slice(1).toLowerCase() : "-";

  const handleExportExcel = () => {
    const exportData = filteredRows.map((row: IEmployeeLeave) => ({
      "Leave Type": row?.leave_category?.name || "N/A",
      "Duration": formatLeaveDurationDhaka(row.start_date, row.end_date),
      "Reason": row.reason || "-",
      Status: formatStatus(row.status),
    }));
    const headers = ["Leave Type", "Duration", "Reason", "Status"];
    const worksheet = XLSX.utils.json_to_sheet(exportData, { header: headers });
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "My Leaves");
    XLSX.writeFile(workbook, "my_leave_data.xlsx");
  };

  const handleExportCSV = () => {
    const exportData = filteredRows.map((row: IEmployeeLeave) => ({
      "Leave Type": row?.leave_category?.name || "N/A",
      "Duration": formatLeaveDurationDhaka(row.start_date, row.end_date),
      "Reason": row.reason || "-",
      Status: formatStatus(row.status),
    }));
    const headers = ["Leave Type", "Duration", "Reason", "Status"];
    const worksheet = XLSX.utils.json_to_sheet(exportData, { header: headers });
    const csvOutput = XLSX.utils.sheet_to_csv(worksheet);
    const blob = new Blob([csvOutput], { type: "text/csv;charset=utf-8;" });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = "my_leave_data.csv";
    link.click();
  };

  const handleDeleteLeave = async (id: number) => {
    try {
      const result = await apiService.delete(`/user/leave-requests/${id}`);
      if (result.success) {
        toast.success("Leave deleted successfully");
        refetch();
        setModalDeleteOpen(false);
      }
    } catch (error: any) {
      console.error("Delete failed:", error);
      toast.error(error?.message || "Failed to delete leave request");
    }
  };

  return (
    <>
      <div className="col-span-12">
        <div className="card__wrapper rounded-xl border border-borderLightest dark:border-borderLightest-dark">
          <div className="manaz-common-mat-list w-full table__wrapper table-responsive mat-list-without-checkbox">
            <div className="mb-4 w-full min-w-0">
              <TableControls
                rowsPerPage={rowsPerPage}
                searchQuery={searchQuery}
                handleChangeRowsPerPage={handleChangeRowsPerPage}
                handleSearchChange={handleSearchChange}
                endAdornment={
                  <TableExportButtons
                    onExportCSV={handleExportCSV}
                    onExportExcel={handleExportExcel}
                  />
                }
              />
            </div>
            <Box sx={{ width: "100%" }} className="table-responsive">
              <Paper sx={{ width: "100%", mb: 2 }}>
                <TableContainer className="table mb-[20px] hover multiple_tables w-full">
                  <Table
                    aria-labelledby="tableTitle"
                    className="admin-leave-table whitespace-nowrap min-w-0 w-full"
                    sx={{ tableLayout: "fixed", width: "100%" }}
                  >
                    <TableHead>
                      <TableRow className="table__title">
                        {employeeLeaveHeadCells.map((headCell) => (
                          <TableCell
                            className="table__title"
                            key={headCell.id}
                            sortDirection={
                              orderBy === headCell.id ? order : false
                            }
                          >
                            <TableSortLabel
                              active={orderBy === headCell.id}
                              direction={
                                orderBy === headCell.id ? order : "asc"
                              }
                              onClick={() => handleRequestSort(headCell.id)}
                            >
                              {headCell.label}
                              {orderBy === headCell.id ? (
                                <Box component="span" sx={visuallyHidden}>
                                  {order === "desc"
                                    ? "sorted descending"
                                    : "sorted ascending"}
                                </Box>
                              ) : null}
                            </TableSortLabel>
                          </TableCell>
                        ))}
                        <TableCell>Action</TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody className="table__body">
                      {paginatedRows.map((row, index) => {
                        const statusKey = row?.status ? (row.status.charAt(0).toUpperCase() + row.status.slice(1).toLowerCase()) : "";
                        const stausClass = useTableStatusHook(statusKey);
                        return (
                          <TableRow
                            key={index}
                            selected={selected.includes(index)}
                            onClick={() => handleClick(index)}
                          >
                            <TableCell className="table__loan-amount">
                              {row?.leave_category?.name || "N/A"}
                            </TableCell>
                            <TableCell className="table__loan-date">
                              {row?.start_date ? new Date(row.start_date).toLocaleDateString() : ""}
                            </TableCell>
                            <TableCell className="table__loan-date">
                              {row?.end_date ? new Date(row.end_date).toLocaleDateString() : ""}
                            </TableCell>
                            <TableCell className="table__loan-created">
                              <span className="whitespace-normal max-w-[140px] inline-block">
                                {formatLeaveDaysWithCasual(row)}
                              </span>
                            </TableCell>
                            <TableCell className="table__loan-created">
                              {row?.reason}
                            </TableCell>

                            <TableCell className="table__delivery">
                              <span className={`bd-badge ${stausClass}`}>
                                {row?.status}
                              </span>
                            </TableCell>
                            <TableCell className="table__icon-box">
                              <div className="flex items-center justify-start gap-[10px]">
                                <button
                                  type="button"
                                  className="table__icon edit"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    setEditData(row);
                                    setModalOpen(true);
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
                        );
                      })}
                    </TableBody>
                  </Table>
                </TableContainer>
              </Paper>
            </Box>
            <Box className="table-search-box mt-[30px]" sx={{ p: 2 }}>
              <Box>
                {`Showing ${(page - 1) * rowsPerPage + 1} to ${Math.min(
                  page * rowsPerPage,
                  filteredRows.length
                )} of ${filteredRows.length} entries`}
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

      {modalOpen && editData && (
        <LeavesEditModal
          open={modalOpen}
          setOpen={setModalOpen}
          editData={editData}
          refetch={refetch}
        />
      )}

      {modalDeleteOpen && (
        <DeleteModal
          open={modalDeleteOpen}
          setOpen={setModalDeleteOpen}
          handleDeleteFunc={handleDeleteLeave}
          deleteId={deleteId}
        />
      )}
    </>
  );
};

export default LeavesTable;
