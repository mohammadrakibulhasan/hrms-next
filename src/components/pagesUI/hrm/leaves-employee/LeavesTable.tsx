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
import { getTableStatusClass } from "@/hooks/use-condition-class";
import LeavesEditModal from "./LeavesEditModal";
import DeleteModal from "@/components/common/DeleteModal";
import TableControls from "@/components/elements/SharedInputs/TableControls";
import TableExportButtons from "@/components/common/TableExportButtons";
import { apiService } from "@/services/apiService";
import { toast } from "sonner";
import { formatLeaveDaysWithCasual } from "@/lib/leaveBalance";
import { formatLeaveDurationDhaka } from "@/lib/utils/calendarDate";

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

  const handleExportExcel = async () => {
    // Loaded on demand: keeps ~400KB xlsx out of the page bundle.
    const XLSX = await import("xlsx");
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

  const handleExportCSV = async () => {
    // Loaded on demand: keeps ~400KB xlsx out of the page bundle.
    const XLSX = await import("xlsx");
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
        <div className="card__wrapper min-w-0 overflow-hidden rounded-xl border border-borderLightest dark:border-borderLightest-dark">
          <div className="manaz-common-mat-list w-full min-w-0 table__wrapper table-responsive mat-list-without-checkbox px-2 sm:px-3">
            <div className="mb-4 w-full min-w-0 pt-1">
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
            <Box
              sx={{ width: "100%", minWidth: 0, maxWidth: "100%" }}
              className="table-responsive overflow-x-auto overscroll-x-contain"
            >
              <Paper sx={{ width: "100%", minWidth: 0, mb: 2 }}>
                <TableContainer className="table mb-[20px] hover multiple_tables w-full min-w-0">
                  <Table
                    aria-labelledby="tableTitle"
                    className="admin-leave-table w-full"
                    size="small"
                    sx={{
                      tableLayout: "auto",
                      width: "100%",
                      minWidth: { xs: 920, sm: 960 },
                    }}
                  >
                    <TableHead>
                      <TableRow className="table__title">
                        {employeeLeaveHeadCells.map((headCell) => {
                          const headMin: Record<string, number> = {
                            leave_category_id: 152,
                            start_date: 118,
                            end_date: 118,
                            total_days: 80,
                            reason: 168,
                            status: 104,
                          };
                          const mw = headMin[headCell.id] ?? 120;
                          const centerHead = ["start_date", "end_date", "total_days", "status"].includes(headCell.id);
                          const align = centerHead ? "center" : "left";
                          return (
                          <TableCell
                            className="table__title"
                            key={headCell.id}
                            align={align}
                            sortDirection={
                              orderBy === headCell.id ? order : false
                            }
                            sx={{ minWidth: mw, textAlign: align }}
                          >
                            <TableSortLabel
                              active={orderBy === headCell.id}
                              direction={
                                orderBy === headCell.id ? order : "asc"
                              }
                              onClick={() => handleRequestSort(headCell.id)}
                              sx={
                                centerHead
                                  ? {
                                      width: "100%",
                                      justifyContent: "center",
                                      flexDirection: "row",
                                    }
                                  : undefined
                              }
                            >
                              <span className="whitespace-nowrap">{headCell.label}</span>
                              {orderBy === headCell.id ? (
                                <Box component="span" sx={visuallyHidden}>
                                  {order === "desc"
                                    ? "sorted descending"
                                    : "sorted ascending"}
                                </Box>
                              ) : null}
                            </TableSortLabel>
                          </TableCell>
                          );
                        })}
                        <TableCell align="center" sx={{ minWidth: 88, width: 96 }}>
                          <span className="whitespace-nowrap">Action</span>
                        </TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody className="table__body">
                      {paginatedRows.map((row, index) => {
                        const statusLabel = formatStatus(row?.status);
                        const stausClass = getTableStatusClass(statusLabel === "-" ? "" : statusLabel);
                        return (
                          <TableRow
                            key={index}
                            selected={selected.includes(index)}
                            onClick={() => handleClick(index)}
                          >
                            <TableCell
                              className="table__loan-amount"
                              sx={{ minWidth: 152, maxWidth: 220, verticalAlign: "middle" }}
                            >
                              <span className="inline-block max-w-[14rem] leading-snug break-words">
                                {row?.leave_category?.name || "N/A"}
                              </span>
                            </TableCell>
                            <TableCell
                              className="table__loan-date"
                              align="center"
                              sx={{
                                textAlign: "center",
                                verticalAlign: "middle",
                                whiteSpace: "nowrap",
                                minWidth: 118,
                              }}
                            >
                              <span className="tabular-nums">
                                {row?.start_date ? new Date(row.start_date).toLocaleDateString() : ""}
                              </span>
                            </TableCell>
                            <TableCell
                              className="table__loan-date"
                              align="center"
                              sx={{
                                textAlign: "center",
                                verticalAlign: "middle",
                                whiteSpace: "nowrap",
                                minWidth: 118,
                              }}
                            >
                              <span className="tabular-nums">
                                {row?.end_date ? new Date(row.end_date).toLocaleDateString() : ""}
                              </span>
                            </TableCell>
                            <TableCell
                              className="table__loan-created"
                              align="center"
                              sx={{ textAlign: "center", verticalAlign: "middle", minWidth: 80 }}
                            >
                              <span className="inline-block whitespace-nowrap tabular-nums">
                                {formatLeaveDaysWithCasual(row)}
                              </span>
                            </TableCell>
                            <TableCell
                              className="table__loan-created"
                              sx={{
                                minWidth: 168,
                                maxWidth: 320,
                                verticalAlign: "top",
                              }}
                            >
                              <span className="block leading-snug break-words text-body dark:text-body-dark">
                                {row?.reason}
                              </span>
                            </TableCell>

                            <TableCell className="table__delivery" align="center" sx={{ textAlign: "center", verticalAlign: "middle" }}>
                              <span className={`bd-badge ${stausClass}`}>
                                {statusLabel}
                              </span>
                            </TableCell>
                            <TableCell
                              className="table__icon-box"
                              align="center"
                              sx={{ textAlign: "center", verticalAlign: "middle", minWidth: 88, width: 96 }}
                            >
                              <div className="flex items-center justify-center gap-[10px]">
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
