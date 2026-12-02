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
import Select from "@mui/material/Select";
import MenuItem from "@mui/material/MenuItem";
import TextField from "@mui/material/TextField";
import { visuallyHidden } from "@mui/utils";
import useMaterialTableHook from "@/hooks/useMaterialTableHook";
import { IAdminLeave } from "@/interface/table.interface";
import { adminLeaveHeadCells } from "@/data/table-head-cell/table-head";
import { getTableStatusClass } from "@/hooks/use-condition-class";
import Link from "next/link";
import StorageImage from "@/components/common/StorageImage";
import { apiService } from "@/services/apiService";
import { toast } from "sonner";
import AdminLeaveEditModal from "./AdminLeaveEditModal";
import TableControls from "@/components/elements/SharedInputs/TableControls";
import { usePermission } from "@/hooks/usePermission";
import TableExportButtons from "@/components/common/TableExportButtons";
import { formatLeaveDurationDhaka } from "@/lib/utils/calendarDate";

interface AdminLeaveTableProps {
  data: any[];
  refetch: () => void;
  /** Base filename without extension for CSV/Excel/PDF exports */
  exportFileBasename?: string;
  pdfTitle?: string;
  excelSheetName?: string;
  /** Super Admin / Tenant Admin: default table sort by leave start date (newest first). */
  adminLeaveJourneyUX?: boolean;
  /** Renders in the table toolbar between Search and Export (e.g. date range filters). */
  toolbarBeforeExport?: React.ReactNode;
}

function toStartDateSortKey(raw: unknown): string {
  if (raw == null || raw === "") return "";
  const s = String(raw).trim();
  if (/^\d{4}-\d{2}-\d{2}/.test(s)) return s.slice(0, 10);
  const d = new Date(s);
  if (!Number.isNaN(d.getTime())) {
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, "0");
    const day = String(d.getDate()).padStart(2, "0");
    return `${y}-${m}-${day}`;
  }
  return s.toLowerCase();
}

/** Short preview for table cells; full text in `title` tooltip. */
function truncateReasonPreview(text: string | null | undefined, maxWords = 4): string {
  if (text == null || String(text).trim() === "") return "-";
  const words = String(text).trim().split(/\s+/);
  if (words.length <= maxWords) return words.join(" ");
  return `${words.slice(0, maxWords).join(" ")}...`;
}

const AdminLeaveTable = ({
  data,
  refetch,
  exportFileBasename = "leave_data",
  pdfTitle = "Admin Leave Report",
  excelSheetName = "Leaves",
  adminLeaveJourneyUX = false,
  toolbarBeforeExport,
}: AdminLeaveTableProps) => {
  const [modalOpen, setModalOpen] = useState(false);
  const [editData, setEditData] = useState<IAdminLeave | any | null>(null);
  const { checkPermission } = usePermission();

  const canApproveLeave = checkPermission('approve leave');
  const canRejectLeave = checkPermission('reject leave');
  const canManageLeave = checkPermission('manage leave');

  const memoizedData = React.useMemo(() => {
    return (data || []).map((item: any) => ({
      ...item,
      employeeName: item.employee?.first_name
        ? `${item.employee.first_name} ${item.employee.last_name || ""}`
        : (item?.user?.name || item.employeeName || "N/A"),
      designation: item.employee?.designation?.name || item.designation || "N/A",
      leaveType: item.leave_category?.name || item.leaveType || "N/A",
      leaveDuration: formatLeaveDurationDhaka(item.start_date, item.end_date),
      start_date_sort: toStartDateSortKey(item.start_date),
      avatar_url: item.employee?.avatar_url || item.avatar_url,
      adminImg: item.employee?.avatar_url || item.adminImg || "/assets/images/avatar/avatar.png",
      status: item.status
    }));
  }, [data]);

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
  } = useMaterialTableHook<IAdminLeave | any>(
    memoizedData,
    100,
    { orderBy: "start_date_sort", order: "desc" },
  );

  const handleStatusChange = async (id: number, newStatus: string) => {
    try {
      // Find the leave request to get the user_id
      const leaveRequest = data.find(item => item.id === id);
      let payload = {
        status: newStatus,
        user_id: leaveRequest?.user_id || leaveRequest?.employee?.id
      };
      const res = await apiService.put(`/tenant/leaves/${id}`, payload);
      if (res.success) {
        toast.success(`Leave request ${newStatus.toLowerCase()} successfully`);
        refetch();
      }
    } catch (err: any) {
      console.error("Status update failed:", err);
      toast.error(err?.message || "Failed to update status");
    }
  };

  const handleExportExcel = async () => {
    // Loaded on demand: keeps ~400KB xlsx out of the page bundle.
    const XLSX = await import("xlsx");
    const exportData = filteredRows.map((row) => ({
      "Employee Name": row.employeeName,
      "Leave Type": row.leaveType,
      "Leave Duration": row.leaveDuration,
      "Reason": row.reason || "-",
      "Status": row.status ? (row.status.charAt(0).toUpperCase() + row.status.slice(1).toLowerCase()) : "-",
    }));

    const headers = ["Employee Name", "Leave Type", "Leave Duration", "Reason", "Status"];
    const worksheet = XLSX.utils.json_to_sheet(exportData, { header: headers });
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, excelSheetName);
    XLSX.writeFile(workbook, `${exportFileBasename}.xlsx`);
  };

  const handleExportCSV = async () => {
    // Loaded on demand: keeps ~400KB xlsx out of the page bundle.
    const XLSX = await import("xlsx");
    const exportData = filteredRows.map((row) => ({
      "Employee Name": row.employeeName,
      "Leave Type": row.leaveType,
      "Leave Duration": row.leaveDuration,
      "Reason": row.reason || "-",
      "Status": row.status ? (row.status.charAt(0).toUpperCase() + row.status.slice(1).toLowerCase()) : "-",
    }));

    const headers = ["Employee Name", "Leave Type", "Leave Duration", "Reason", "Status"];
    const worksheet = XLSX.utils.json_to_sheet(exportData, { header: headers });
    const csvOutput = XLSX.utils.sheet_to_csv(worksheet);
    const blob = new Blob([csvOutput], { type: "text/csv;charset=utf-8;" });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = `${exportFileBasename}.csv`;
    link.click();
  };

  const handleExportPDF = async () => {
    // Loaded on demand: keeps jspdf + autotable out of the page bundle.
    const { default: jsPDF } = await import("jspdf");
    await import("jspdf-autotable");
    const doc = new jsPDF();
    const tableColumn = ["Employee Name", "Leave Type", "Leave Duration", "Reason", "Status"];
    const tableRows = filteredRows.map((row) => [
      row.employeeName,
      row.leaveType,
      row.leaveDuration,
      row.reason || "-",
      row.status ? (row.status.charAt(0).toUpperCase() + row.status.slice(1).toLowerCase()) : "-",
    ]);

    doc.autoTable({
      head: [tableColumn],
      body: tableRows,
      startY: 20,
      styles: { fontSize: 8 },
      headStyles: { fillColor: [41, 128, 185] },
    });

    doc.text(pdfTitle, 14, 15);
    doc.save(`${exportFileBasename}.pdf`);
  };

  return (
    <>
      <div className="col-span-12 min-w-0">
        <div className="card__wrapper min-w-0 overflow-hidden">
          <div className="manaz-common-mat-list w-full min-w-0 table__wrapper table-responsive mat-list-without-checkbox px-2 sm:px-3">
            <div className="mb-4 w-full min-w-0 pt-1">
              <TableControls
                rowsPerPage={rowsPerPage}
                searchQuery={searchQuery}
                handleChangeRowsPerPage={handleChangeRowsPerPage}
                handleSearchChange={handleSearchChange}
                beforeExport={toolbarBeforeExport}
                endAdornment={
                  <TableExportButtons
                    onExportCSV={handleExportCSV}
                    onExportExcel={handleExportExcel}
                  />
                }
              />
            </div>
            <Box sx={{ width: "100%", minWidth: 0, maxWidth: "100%" }} className="table-responsive overflow-x-auto overscroll-x-contain">
              <Paper sx={{ width: "100%", minWidth: 0, mb: 2 }}>
                <TableContainer className="table mb-[20px] hover multiple_tables w-full min-w-0">
                  <Table
                    aria-labelledby="tableTitle"
                    className="admin-leave-table w-full"
                    size="small"
                    sx={{
                      tableLayout: "auto",
                      width: "100%",
                      minWidth: { xs: 720, sm: 880 },
                    }}
                  >
                    <TableHead>
                      <TableRow className="table__title">
                        {adminLeaveHeadCells.map((headCell) => {
                          const isEmployee = headCell.id === "employeeName";
                          const align = isEmployee ? "left" : "center";
                          const sortLabel = (
                            <TableSortLabel
                              active={orderBy === headCell.id}
                              direction={
                                orderBy === headCell.id ? order : "asc"
                              }
                              onClick={() => handleRequestSort(headCell.id)}
                              sx={
                                isEmployee
                                  ? undefined
                                  : {
                                      width: "100%",
                                      justifyContent: "center",
                                      flexDirection: "row",
                                    }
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
                          );
                          return (
                            <TableCell
                              className="table__title"
                              key={headCell.id}
                              align={align}
                              sortDirection={
                                orderBy === headCell.id ? order : false
                              }
                              sx={{
                                textAlign: align,
                                verticalAlign: "middle",
                                ...(isEmployee
                                  ? { minWidth: 200, maxWidth: 280 }
                                  : {}),
                                ...(!isEmployee
                                  ? {
                                      minWidth:
                                        headCell.id === "reason"
                                          ? 140
                                          : headCell.id === "start_date_sort"
                                            ? 132
                                            : 96,
                                    }
                                  : {}),
                              }}
                            >
                              {isEmployee ? (
                                sortLabel
                              ) : (
                                <Box
                                  sx={{
                                    display: "flex",
                                    justifyContent: "center",
                                    width: "100%",
                                  }}
                                >
                                  {sortLabel}
                                </Box>
                              )}
                            </TableCell>
                          );
                        })}
                        <TableCell align="center" sx={{ textAlign: "center", minWidth: 72, width: 88 }}>
                          <span className="whitespace-nowrap">Action</span>
                        </TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody className="table__body">
                      {paginatedRows.map((row, index) => {
                        const statusKey = row?.status ? (row.status.charAt(0).toUpperCase() + row.status.slice(1).toLowerCase()) : "";
                        const stausClass = getTableStatusClass(statusKey);
                        return (
                          <TableRow
                            key={index}
                            selected={selected.includes(index)}
                            onClick={() => handleClick(index)}
                          >
                            <TableCell
                              className="sorting_1 admin-leave-col-employee"
                              align="left"
                              sx={{
                                textAlign: "left",
                                verticalAlign: "middle",
                                minWidth: 200,
                                maxWidth: 280,
                              }}
                            >
                              <span className="table-avatar flex min-w-0 items-center gap-2.5">
                                <Link
                                  className="avatar-img shrink-0"
                                  href={`/employee-profile/${row?.user?.id}`}
                                >
                                  <StorageImage
                                    className="img-48 border-circle"
                                    width={48}
                                    height={48}
                                    src={row?.user?.avatar_url}
                                    alt="User Image"
                                  />
                                </Link>
                                <div className="flex min-w-0 flex-1 flex-col leading-tight">
                                  <Link
                                    className="min-w-0 font-medium text-heading hover:underline dark:text-slate-100"
                                    href={`/employee-profile/${row?.user?.id}`}
                                    title={row?.user?.name}
                                  >
                                    <span className="block truncate">{row?.user?.name}</span>
                                  </Link>
                                  {row?.user?.department?.name && (
                                    <span
                                      className="mt-0.5 block truncate text-xs text-slate-500 dark:text-slate-400"
                                      title={row.user.department.name}
                                    >
                                      {row.user.department.name}
                                    </span>
                                  )}
                                  {row?.user?.email && (
                                    <span
                                      className="block truncate text-xs text-slate-500 dark:text-slate-400"
                                      title={row.user.email}
                                    >
                                      {row.user.email}
                                    </span>
                                  )}
                                </div>
                              </span>
                            </TableCell>

                            {/* <TableCell className="table__loan-amount">
                              {row?.designation}
                            </TableCell> */}
                            <TableCell className="table__loan-amount" align="center" sx={{ textAlign: "center", verticalAlign: "middle" }}>
                              <span className="inline-block max-w-[12rem] break-normal text-center leading-snug" style={{ wordBreak: "normal", overflowWrap: "break-word" }}>
                                {row?.leaveType}
                              </span>
                            </TableCell>

                            <TableCell className="table__loan-date align-middle" align="center" sx={{ textAlign: "center", verticalAlign: "middle", whiteSpace: "nowrap" }}>
                              <span className="inline-block tabular-nums">
                                {row?.leaveDuration}
                              </span>
                            </TableCell>
                            <TableCell
                              className="table__loan-created align-middle"
                              align="center"
                              sx={{
                                textAlign: "center",
                                verticalAlign: "middle",
                                maxWidth: { xs: 160, sm: 240 },
                                minWidth: 120,
                              }}
                            >
                              <span
                                className="mx-auto block max-w-[14rem] text-center leading-snug text-body dark:text-body-dark"
                                style={{ wordBreak: "normal", overflowWrap: "break-word" }}
                                title={
                                  row?.reason && String(row.reason).trim()
                                    ? String(row.reason)
                                    : undefined
                                }
                              >
                                {truncateReasonPreview(row?.reason, 4)}
                              </span>
                            </TableCell>

                            <TableCell className="table__delivery" align="center" sx={{ textAlign: "center", verticalAlign: "middle" }}>
                              <Box sx={{ display: "flex", justifyContent: "center", width: "100%" }}>
                                {(canApproveLeave || canRejectLeave) ? (
                                  <Select
                                    value={row?.status}
                                    onChange={(e) => {
                                      e.stopPropagation();
                                      handleStatusChange(row.item_id || row.id, e.target.value as string);
                                    }}
                                    onClick={(e) => e.stopPropagation()}
                                    size="small"
                                    className={`bd-badge ${stausClass} !text-white border-none min-h-[30px]`}
                                    sx={{
                                      borderRadius: "9999px",
                                      "& .MuiSelect-select": {
                                        paddingRight: "26px !important",
                                        paddingLeft: "12px !important",
                                        color: "white !important",
                                        fontWeight: 600,
                                        fontSize: "11px",
                                        letterSpacing: "0.04em",
                                      },
                                      "& .MuiOutlinedInput-notchedOutline": {
                                        border: "none",
                                      },
                                      "& .MuiSvgIcon-root": {
                                        color: "rgba(255,255,255,0.92)",
                                      },
                                    }}
                                  >
                                    <MenuItem value="pending">Pending</MenuItem>
                                    <MenuItem value="approved">Approved</MenuItem>
                                    <MenuItem value="rejected">Rejected</MenuItem>
                                  </Select>
                                ) : (
                                  <span className={`bd-badge ${stausClass} !text-white inline-flex`}>
                                    {row?.status}
                                  </span>
                                )}
                              </Box>
                            </TableCell>
                            <TableCell className="table__icon-box" align="center" sx={{ textAlign: "center", verticalAlign: "middle" }}>
                              <div className="flex items-center justify-center gap-2">
                                {canManageLeave && (
                                  <button
                                    type="button"
                                    className="table__icon edit"
                                    title="View details"
                                    aria-label="View leave details"
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      setEditData(row);
                                      setModalOpen(true);
                                    }}
                                  >
                                    <i className="fa-regular fa-eye"></i>
                                  </button>
                                )}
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
            <Box
              className="table-search-box mt-6 sm:mt-[30px]"
              sx={{
                p: { xs: 1.5, sm: 2 },
                display: "flex",
                flexDirection: { xs: "column", sm: "row" },
                alignItems: { xs: "stretch", sm: "center" },
                justifyContent: "space-between",
                gap: { xs: 2, sm: 2 },
                width: "100%",
                minWidth: 0,
              }}
            >
              <Box sx={{ fontSize: "0.875rem", textAlign: { xs: "center", sm: "left" } }}>
                {`Showing ${(page - 1) * rowsPerPage + 1} to ${Math.min(
                  page * rowsPerPage,
                  filteredRows.length
                )} of ${filteredRows.length} entries`}
              </Box>
              <Box
                sx={{
                  display: "flex",
                  justifyContent: { xs: "center", sm: "flex-end" },
                  width: { xs: "100%", sm: "auto" },
                  minWidth: 0,
                  overflowX: "auto",
                }}
              >
                <Pagination
                  count={Math.ceil(filteredRows.length / rowsPerPage)}
                  page={page}
                  onChange={(e, value) => handleChangePage(value)}
                  variant="outlined"
                  shape="rounded"
                  className="manaz-pagination-button"
                  sx={{ flexWrap: "wrap", justifyContent: "center" }}
                />
              </Box>
            </Box>
          </div>
        </div>
      </div>

      {modalOpen && editData?.leaveType && (
        <AdminLeaveEditModal
          open={modalOpen}
          setOpen={setModalOpen}
          editData={editData}
          refetch={refetch}
          readOnly
        />
      )}
    </>
  );
};

export default AdminLeaveTable;
