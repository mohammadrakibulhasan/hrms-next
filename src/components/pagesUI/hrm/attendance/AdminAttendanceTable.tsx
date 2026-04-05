/* eslint-disable react-hooks/rules-of-hooks */
"use client";
import React from "react";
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
import Popover from "@mui/material/Popover";
import Typography from "@mui/material/Typography";
import { useTheme } from "@mui/material/styles";
import { visuallyHidden } from "@mui/utils";
import useMaterialTableHook from "@/hooks/useMaterialTableHook";
import AttendanceTypeIcons from "./AttendanceTypeIcons";
import Image from "next/image";
import Link from "next/link";
import { IAdminAttendance } from "@/interface/table.interface";
import { useAttendanceHook } from "@/hooks/use-condition-class";
import { adminAttendanceHeadCells } from "@/data/table-head-cell/table-head";
import TableControls from "@/components/elements/SharedInputs/TableControlsWithoutSearch";
import { dateKeys } from "@/data/hrm/admin-attendance-data";
import { getImageUrl } from "@/lib/utils/imageUrl";
import * as XLSX from "xlsx";
import jsPDF from "jspdf";
import "jspdf-autotable";
import TableExportButtons from "@/components/common/TableExportButtons";

interface AdminAttendanceTableProps {
  data: IAdminAttendance[];
}

const AdminAttendanceTable = ({ data }: AdminAttendanceTableProps) => {
  const theme = useTheme();
  const stickyCellBg = theme.palette.background.paper;
  const stickyBorder = `1px solid ${theme.palette.divider}`;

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
  } = useMaterialTableHook<IAdminAttendance | any>(data || [], 10);

  const [anchorEl, setAnchorEl] = React.useState<HTMLElement | null>(null);
  const [popoverContent, setPopoverContent] = React.useState<string>("");

  const handlePopoverOpen = (event: React.MouseEvent<HTMLElement>, content: string) => {
    if (!content) return;
    setAnchorEl(event.currentTarget);
    setPopoverContent(content);
  };

  const handlePopoverClose = () => {
    setAnchorEl(null);
    setPopoverContent("");
  };

  const open = Boolean(anchorEl);

  const handleExportExcel = () => {
    const exportData = filteredRows.map((row) => {
      const rowData: any = {
        "Employee": row.name,
      };
      dateKeys.forEach((key, index) => {
        const cellData = row[key];
        rowData[`${index + 1}`] = (typeof cellData === 'object' && cellData !== null) ? cellData.status : (cellData || "-");
      });
      return rowData;
    });

    const headers = ["Employee", ...dateKeys.map((_, i) => `${i + 1}`)];
    const worksheet = XLSX.utils.json_to_sheet(exportData, { header: headers });
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Attendance");
    XLSX.writeFile(workbook, "attendance_data.xlsx");
  };

  const handleExportCSV = () => {
    const exportData = filteredRows.map((row) => {
      const rowData: any = {
        "Employee": row.name,
      };
      dateKeys.forEach((key, index) => {
        const cellData = row[key];
        rowData[`${index + 1}`] = (typeof cellData === 'object' && cellData !== null) ? cellData.status : (cellData || "-");
      });
      return rowData;
    });

    const headers = ["Employee", ...dateKeys.map((_, i) => `${i + 1}`)];
    const worksheet = XLSX.utils.json_to_sheet(exportData, { header: headers });
    const csvOutput = XLSX.utils.sheet_to_csv(worksheet);
    const blob = new Blob([csvOutput], { type: "text/csv;charset=utf-8;" });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = "attendance_data.csv";
    link.click();
  };

  const handleExportPDF = () => {
    const doc = new jsPDF("l", "mm", "a4"); // Landscape orientation for better fit
    const tableColumn = ["Employee", ...dateKeys.map((_, i) => `${i + 1}`)];
    const tableRows: any[] = [];

    filteredRows.forEach((row) => {
      const rowData = [row.name];
      dateKeys.forEach((key) => {
        const cellData = row[key];
        const status = (typeof cellData === 'object' && cellData !== null) ? cellData.status : (cellData || "-");
        rowData.push(status);
      });
      tableRows.push(rowData);
    });

    // @ts-ignore
    doc.autoTable({
      head: [tableColumn],
      body: tableRows,
      startY: 20,
      styles: { fontSize: 6, cellPadding: 1 }, // Reduce font size for 31 days
      headStyles: { fillColor: [22, 160, 133] },
      columnStyles: { 0: { cellWidth: 20 } }, // Give Employee column some space
    });

    doc.text("Admin Attendance Report", 14, 15);
    doc.save("attendance_data.pdf");
  };

  return (
    <>
      <div className="col-span-12 min-w-0">
        <div className="card__wrapper min-w-0">
          <AttendanceTypeIcons />
          <div className="manaz-common-mat-list mat-list-without-checkbox w-full min-w-0 table__wrapper">
            <div className="flex justify-between items-center flex-wrap gap-4 mb-4">
              <TableControls
                rowsPerPage={rowsPerPage}
                searchQuery={searchQuery}
                handleChangeRowsPerPage={handleChangeRowsPerPage}
                handleSearchChange={handleSearchChange}
              />
              <TableExportButtons
                onExportCSV={handleExportCSV}
                onExportExcel={handleExportExcel}
                // onExportPDF={handleExportPDF}
              />
            </div>

            <Box
              className="table-search-box mb-[20px] multiple_tables dataTable no-footer"
              sx={{ width: "100%", minWidth: 0, maxWidth: "100%" }}
            >
              <Paper
                sx={{
                  width: "100%",
                  minWidth: 0,
                  maxWidth: "100%",
                  mb: 2,
                }}
              >
                <TableContainer
                  component="div"
                  className="mb-[20px] hover multiple_tables w-full admin-attendance-table-scroll"
                  sx={{
                    /* Fixed height: scrollbars stay here; grid + min-w-0 stops the page from growing horizontally. */
                    height: "max(280px, min(720px, calc(100vh - 300px)))",
                    width: "100%",
                    minWidth: 0,
                    overflow: "auto",
                    WebkitOverflowScrolling: "touch",
                    display: "block",
                  }}
                >
                  <Table
                    aria-labelledby="tableTitle"
                    className="whitespace-nowrap"
                    sx={{ borderCollapse: "separate", borderSpacing: 0 }}
                  >
                    <TableHead>
                      <TableRow className="table__title">
                        {adminAttendanceHeadCells.map((headCell) => (
                          <TableCell
                            className="table__title table_head_custom"
                            key={headCell.id}
                            sx={{
                              textAlign: headCell.id === "employee" ? "left" : "center",
                              position: "sticky",
                              top: 0,
                              ...(headCell.id === "employee"
                                ? {
                                    left: 0,
                                    zIndex: 4,
                                    minWidth: 220,
                                    maxWidth: 280,
                                    backgroundColor: stickyCellBg,
                                    borderRight: stickyBorder,
                                    boxShadow: theme.palette.mode === "dark"
                                      ? "4px 4px 14px rgba(0,0,0,0.45)"
                                      : "4px 4px 12px rgba(0,0,0,0.08)",
                                  }
                                : {
                                    zIndex: 3,
                                    backgroundColor: stickyCellBg,
                                    borderBottom: stickyBorder,
                                  }),
                            }}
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
                      </TableRow>
                    </TableHead>
                    <TableBody className="table__body">
                      {paginatedRows.map((row, index) => {
                        // console.table(row);
                        // Use map to loop through date keys and render the cells
                        return (
                          <TableRow
                            key={index}
                            selected={selected.includes(index)}
                            onClick={() => handleClick(index)}
                          >
                            <TableCell
                              className="sorting_1"
                              sx={{
                                position: "sticky",
                                left: 0,
                                zIndex: 2,
                                minWidth: 220,
                                maxWidth: 280,
                                verticalAlign: "middle",
                                backgroundColor: stickyCellBg,
                                borderRight: stickyBorder,
                                boxShadow:
                                  theme.palette.mode === "dark"
                                    ? "4px 0 14px rgba(0,0,0,0.35)"
                                    : "4px 0 12px rgba(0,0,0,0.06)",
                              }}
                            >
                              <span className="table-avatar flex justify-start items-center">
                                <Link
                                  className="me-2.5 avatar-img"
                                  href={`/hrm/employee-profile/${row?.id || index + 1}`}
                                >
                                  <Image
                                    className=" border-circle"
                                    src={getImageUrl(row?.avatar_url) || "/assets/images/avatar/avatar.png"}
                                    alt="User Image"
                                    width={40}
                                    height={40}
                                  />
                                </Link>
                                <Link
                                  href={`/hrm/employee-profile/${row?.id || index + 1}`}
                                  className="avatar-name"
                                >
                                  {row?.name}
                                </Link>
                              </span>
                            </TableCell>
                            {dateKeys.map((dateKey) => {
                              const cellData = row?.[dateKey];
                              const status = (typeof cellData === 'object' && cellData !== null) ? cellData.status : cellData;
                              const checkIn = (typeof cellData === 'object' && cellData !== null) ? cellData.checkIn : null;

                              // Dynamically call the useAttendanceHook for each dateKey
                              const attendanceStatus = useAttendanceHook(
                                status
                              );

                              return (
                                <TableCell key={dateKey}>
                                  <button
                                    onClick={(e) => {
                                        if (checkIn) {
                                            e.stopPropagation();
                                            handlePopoverOpen(e, checkIn);
                                        }
                                    }}
                                    style={{ cursor: checkIn ? 'pointer' : 'default' }}
                                  >
                                    <i className={attendanceStatus}></i>
                                  </button>
                                </TableCell>
                              );
                            })}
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
      <Popover
        id="mouse-over-popover"
        sx={{
          // pointerEvents: 'none',
        }}
        open={open}
        anchorEl={anchorEl}
        anchorOrigin={{
          vertical: 'bottom',
          horizontal: 'center',
        }}
        transformOrigin={{
          vertical: 'top',
          horizontal: 'center',
        }}
        onClose={handlePopoverClose}
        disableRestoreFocus
      >
        <Typography sx={{ p: 1 }}>Check In: {popoverContent}</Typography>
      </Popover>
    </>
  );
};

export default AdminAttendanceTable;
