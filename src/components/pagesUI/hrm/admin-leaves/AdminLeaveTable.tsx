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
import Select from "@mui/material/Select";
import MenuItem from "@mui/material/MenuItem";
import TextField from "@mui/material/TextField";
import { visuallyHidden } from "@mui/utils";
import useMaterialTableHook from "@/hooks/useMaterialTableHook";
import { IAdminLeave } from "@/interface/table.interface";
import { adminLeaveHeadCells } from "@/data/table-head-cell/table-head";
import { useTableStatusHook } from "@/hooks/use-condition-class";
import Link from "next/link";
import Image from "next/image";
import { apiService } from "@/services/apiService";
import { toast } from "sonner";
import { getImageUrl } from "@/lib/utils/imageUrl";
import AdminLeaveEditModal from "./AdminLeaveEditModal";
import TableControls from "@/components/elements/SharedInputs/TableControls";
import DeleteModal from "@/components/common/DeleteModal";
import { usePermission } from "@/hooks/usePermission";
import * as XLSX from "xlsx";
import jsPDF from "jspdf";
import "jspdf-autotable";
import TableExportButtons from "@/components/common/TableExportButtons";
import { formatLeaveDurationDhaka } from "@/lib/utils/calendarDate";

interface AdminLeaveTableProps {
  data: any[];
  refetch: () => void;
  /** Base filename without extension for CSV/Excel/PDF exports */
  exportFileBasename?: string;
  pdfTitle?: string;
  excelSheetName?: string;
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
}: AdminLeaveTableProps) => {
  const [modalOpen, setModalOpen] = useState(false);
  const [editData, setEditData] = useState<IAdminLeave | any | null>(null);
  const [modalDeleteOpen, setModalDeleteOpen] = useState(false);
  const [deleteId, setDeleteId] = useState<number>(0);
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
    handleDelete: tableHandleDelete,
    handleRequestSort,
    handleClick,
    handleChangePage,
    handleChangeRowsPerPage,
    handleSearchChange,
  } = useMaterialTableHook<IAdminLeave | any>(memoizedData, 10);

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

  const handleExportExcel = () => {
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

  const handleExportCSV = () => {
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

  const handleExportPDF = () => {
    const doc = new jsPDF();
    const tableColumn = ["Employee Name", "Leave Type", "Leave Duration", "Reason", "Status"];
    const tableRows = filteredRows.map((row) => [
      row.employeeName,
      row.leaveType,
      row.leaveDuration,
      row.reason || "-",
      row.status ? (row.status.charAt(0).toUpperCase() + row.status.slice(1).toLowerCase()) : "-",
    ]);

    // @ts-ignore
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
      <div className="col-span-12">
        <div className="card__wrapper">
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
                    className="admin-leave-table w-full"
                    sx={{ tableLayout: "fixed", width: "100%" }}
                  >
                    <TableHead>
                      <TableRow className="table__title">
                        {adminLeaveHeadCells.map((headCell) => (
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
                            <TableCell className="sorting_1">
                              <span className="table-avatar flex justify-start items-center">
                                <Link
                                  className="avatar-img me-[10px]"
                                  href={`/hrm/employee-profile/${row?.user?.id}`}
                                >
                                  <Image
                                    className="img-48 border-circle"
                                    width={48}
                                    height={48}
                                    src={getImageUrl(row?.user?.avatar_url) || "/assets/images/avatar/avatar.png"}
                                    alt="User Image"
                                  />
                                </Link>
                                <Link
                                  href={`/hrm/employee-profile/${row?.user?.id}`}
                                >
                                  {row?.user?.name}
                                </Link>
                              </span>
                            </TableCell>

                            {/* <TableCell className="table__loan-amount">
                              {row?.designation}
                            </TableCell> */}
                            <TableCell className="table__loan-amount">
                              {row?.leaveType}
                            </TableCell>

                            <TableCell className="table__loan-date align-middle">
                              <span className="block break-words whitespace-normal">
                                {row?.leaveDuration}
                              </span>
                            </TableCell>
                            <TableCell
                              className="table__loan-created align-middle"
                              sx={{ maxWidth: { xs: 120, sm: 200 }, width: "22%" }}
                            >
                              <span
                                className="block break-words text-start leading-snug text-body dark:text-body-dark"
                                title={
                                  row?.reason && String(row.reason).trim()
                                    ? String(row.reason)
                                    : undefined
                                }
                              >
                                {truncateReasonPreview(row?.reason, 4)}
                              </span>
                            </TableCell>

                            <TableCell className="table__delivery">
                              {(canApproveLeave || canRejectLeave) ? (
                                <Select
                                  value={row?.status}
                                  onChange={(e) => {
                                    e.stopPropagation();
                                    handleStatusChange(row.item_id || row.id, e.target.value as string);
                                  }}
                                  onClick={(e) => e.stopPropagation()}
                                  size="small"
                                  className={`bd-badge ${stausClass} !text-white border-none h-[30px]`}
                                  sx={{
                                    "& .MuiSelect-select": {
                                      paddingRight: "24px !important",
                                      paddingLeft: "10px !important",
                                      color: "white !important",
                                    },
                                    "& .MuiOutlinedInput-notchedOutline": {
                                      border: "none",
                                    },
                                    "& .MuiSvgIcon-root": {
                                      color: "white",
                                    }
                                  }}
                                >
                                  <MenuItem value="pending">Pending</MenuItem>
                                  <MenuItem value="approved">Approved</MenuItem>
                                  <MenuItem value="rejected">Rejected</MenuItem>
                                </Select>
                              ) : (
                                <span className={`bd-badge ${stausClass} !text-white`}>
                                  {row?.status}
                                </span>
                              )}
                            </TableCell>
                            <TableCell className="table__icon-box">
                              <div className="flex items-center justify-start gap-[10px]">
                                {canManageLeave && (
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
                                )}
                                {canManageLeave && (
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

      {modalOpen && editData?.leaveType && (
        <AdminLeaveEditModal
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
          handleDeleteFunc={async (id: number) => {
            try {
              const res = await apiService.delete(`/tenant/leaves/${id}`);
              if (res.success) {
                toast.success("Leave request deleted successfully");
                refetch();
              }
            } catch (err: any) {
              console.error("Delete failed:", err);
              toast.error(err?.message || "Failed to delete leave request");
            }
          }}
          deleteId={deleteId}
        />
      )}
    </>
  );
};

export default AdminLeaveTable;
