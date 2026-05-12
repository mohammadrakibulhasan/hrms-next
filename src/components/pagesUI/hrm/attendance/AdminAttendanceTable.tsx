/* eslint-disable react-hooks/rules-of-hooks */
"use client";
import React, { useMemo } from "react";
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
import Stack from "@mui/material/Stack";
import { useTheme } from "@mui/material/styles";
import useMediaQuery from "@mui/material/useMediaQuery";
import { visuallyHidden } from "@mui/utils";
import useGlobalContext from "@/hooks/use-context";
import useMaterialTableHook from "@/hooks/useMaterialTableHook";
import { attendanceLabelToBadge } from "@/lib/attendanceBadge";
import Image from "next/image";
import Link from "next/link";
import { IAdminAttendance, IHeadCell } from "@/interface/table.interface";
import TableControls from "@/components/elements/SharedInputs/TableControlsWithoutSearch";
import {
  attendanceDayColumnBackground,
  isWeekendDay,
  weekdayShortForDay,
} from "@/lib/attendanceMonthUtils";
import { getImageUrl } from "@/lib/utils/imageUrl";
import * as XLSX from "xlsx";
import jsPDF from "jspdf";
import "jspdf-autotable";
import TableExportButtons from "@/components/common/TableExportButtons";

interface AdminAttendanceTableProps {
  data: IAdminAttendance[];
  year: number;
  month: number;
  highlightFromDay: number;
  highlightToDay: number;
  dateKeys: string[];
}

/** Desktop table (md+): full grid with sticky Employee + Department. */
const COL_EMPLOYEE_FULL = 280;
const COL_DEPT_FULL = 212;
const COL_DAY_FULL = 58;

/** Mobile card: fixed width per day column in horizontal strip. */
const MOBILE_DAY_STRIP_COL_W = 52;

/** Keeps scrolling day cells under sticky Employee / Department columns. */
const DAY_BODY_CELL_STACK_SX = {
  position: "relative" as const,
  zIndex: 0,
  whiteSpace: "nowrap" as const,
};

/** Match Tailwind tokens in `layout/_table.scss` (.manaz-common-mat-list); MUI palette often stays "light" while the app uses `dark` class. */
const TABLE_STICKY = {
  light: { header: "#f8f9fd", body: "#ffffff", border: "rgba(206, 206, 206, 0.9)" },
  dark: { header: "#334155", body: "#1e293b", border: "rgba(148, 163, 184, 0.35)" },
} as const;

const AdminAttendanceTable = ({
  data,
  year,
  month,
  highlightFromDay,
  highlightToDay,
  dateKeys,
}: AdminAttendanceTableProps) => {
  const highlightLo = Math.min(highlightFromDay, highlightToDay);
  const highlightHi = Math.max(highlightFromDay, highlightToDay);

  const headCells: IHeadCell[] = useMemo(() => {
    const employee: IHeadCell = {
      id: "employee",
      numeric: false,
      disablePadding: false,
      label: "Employee",
    };
    const department: IHeadCell = {
      id: "department",
      numeric: false,
      disablePadding: false,
      label: "Department",
    };
    const days: IHeadCell[] = dateKeys.map((dk, i) => {
      const dayNum = i + 1;
      const wd = weekdayShortForDay(year, month, dayNum);
      return {
        id: String(dayNum),
        numeric: false,
        disablePadding: false,
        label: `${dayNum}\n${wd}`,
      };
    });
    return [employee, department, ...days];
  }, [dateKeys, year, month]);
  const { theme: appTheme } = useGlobalContext();
  const isDarkUi = appTheme === "dark";
  const muiTheme = useTheme();
  /** Below md: card list + per-row day scroller (no wide sticky table). */
  const isCompact = useMediaQuery(muiTheme.breakpoints.down("md"), { noSsr: true });
  const isTiny = useMediaQuery(muiTheme.breakpoints.down("sm"), { noSsr: true });

  const employeeColW = COL_EMPLOYEE_FULL;
  const departmentColW = COL_DEPT_FULL;
  const dayColSx = {
    width: COL_DAY_FULL,
    minWidth: COL_DAY_FULL,
    maxWidth: COL_DAY_FULL,
    boxSizing: "border-box" as const,
    textAlign: "center" as const,
    px: 0.5,
  };

  const stickyPalette = isDarkUi ? TABLE_STICKY.dark : TABLE_STICKY.light;
  const stickyHeaderBg = stickyPalette.header;
  const stickyBodyBg = stickyPalette.body;
  const stickyBorder = `1px solid ${stickyPalette.border}`;
  const headerTextColor = isDarkUi ? "#f1f5f9" : "#0f172a";
  const bodyTextColor = isDarkUi ? "#e2e8f0" : "#111827";
  const sortLabelSx = {
    color: "inherit",
    "&.Mui-active": { color: "inherit" },
    "& .MuiTableSortLabel-icon": {
      color: isDarkUi ? "#94a3b8" : "rgba(15, 23, 42, 0.45)",
    },
  } as const;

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
  } = useMaterialTableHook<IAdminAttendance | any>(data || [], 25);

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
        Employee: row.name,
        Department: row.department?.trim() ? row.department : "—",
      };
      dateKeys.forEach((key, index) => {
        const cellData = row[key];
        rowData[`${index + 1}`] = (typeof cellData === 'object' && cellData !== null) ? cellData.status : (cellData || "-");
      });
      return rowData;
    });

    const headers = ["Employee", "Department", ...dateKeys.map((_, i) => `${i + 1}`)];
    const worksheet = XLSX.utils.json_to_sheet(exportData, { header: headers });
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Attendance");
    XLSX.writeFile(workbook, "attendance_data.xlsx");
  };

  const handleExportCSV = () => {
    const exportData = filteredRows.map((row) => {
      const rowData: any = {
        Employee: row.name,
        Department: row.department?.trim() ? row.department : "—",
      };
      dateKeys.forEach((key, index) => {
        const cellData = row[key];
        rowData[`${index + 1}`] = (typeof cellData === 'object' && cellData !== null) ? cellData.status : (cellData || "-");
      });
      return rowData;
    });

    const headers = ["Employee", "Department", ...dateKeys.map((_, i) => `${i + 1}`)];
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
    const tableColumn = ["Employee", "Department", ...dateKeys.map((_, i) => `${i + 1}`)];
    const tableRows: any[] = [];

    filteredRows.forEach((row) => {
      const rowData = [
        row.name,
        row.department?.trim() ? row.department : "—",
      ];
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
      columnStyles: { 0: { cellWidth: 28 }, 1: { cellWidth: 22 } },
    });

    doc.text("Admin Attendance Report", 14, 15);
    doc.save("attendance_data.pdf");
  };

  return (
    <>
      <div className="col-span-12 min-w-0 -mx-2 px-2 sm:mx-0 sm:px-0">
        <div className="card__wrapper min-w-0 px-2 py-3 sm:px-4 sm:py-4 md:px-5">
          <div className="manaz-common-mat-list mat-list-without-checkbox w-full min-w-0 table__wrapper px-0">
            <div className="mb-3 flex flex-col gap-3 md:mb-4 md:flex-row md:flex-wrap md:items-center md:justify-between md:gap-4">
              {isCompact ? (
                <>
                  <Box className="order-1 w-full shrink-0 md:order-none md:w-auto md:shrink">
                    <TableExportButtons
                      onExportCSV={handleExportCSV}
                      onExportExcel={handleExportExcel}
                    />
                  </Box>
                  <Box
                    className="admin-attendance-toolbar-controls order-2 w-full md:order-none md:w-auto"
                    sx={
                      isDarkUi
                        ? {
                          "& .MuiOutlinedInput-root": {
                            bgcolor: "rgba(30, 41, 59, 0.85)",
                            color: "#f1f5f9",
                          },
                          "& .MuiSelect-select": { color: "#f1f5f9" },
                          "& .MuiOutlinedInput-notchedOutline": {
                            borderColor: "rgba(148, 163, 184, 0.4)",
                          },
                          "& .MuiOutlinedInput-root:hover .MuiOutlinedInput-notchedOutline": {
                            borderColor: "rgba(148, 163, 184, 0.55)",
                          },
                          "& span": { color: "#e2e8f0" },
                        }
                        : undefined
                    }
                  >
                    <TableControls
                      rowsPerPage={rowsPerPage}
                      searchQuery={searchQuery}
                      handleChangeRowsPerPage={handleChangeRowsPerPage}
                      handleSearchChange={handleSearchChange}
                    />
                  </Box>
                </>
              ) : (
                <>
                  <Box
                    className="admin-attendance-toolbar-controls w-full md:w-auto"
                    sx={
                      isDarkUi
                        ? {
                          "& .MuiOutlinedInput-root": {
                            bgcolor: "rgba(30, 41, 59, 0.85)",
                            color: "#f1f5f9",
                          },
                          "& .MuiSelect-select": { color: "#f1f5f9" },
                          "& .MuiOutlinedInput-notchedOutline": {
                            borderColor: "rgba(148, 163, 184, 0.4)",
                          },
                          "& .MuiOutlinedInput-root:hover .MuiOutlinedInput-notchedOutline": {
                            borderColor: "rgba(148, 163, 184, 0.55)",
                          },
                          "& span": { color: "#e2e8f0" },
                        }
                        : undefined
                    }
                  >
                    <TableControls
                      rowsPerPage={rowsPerPage}
                      searchQuery={searchQuery}
                      handleChangeRowsPerPage={handleChangeRowsPerPage}
                      handleSearchChange={handleSearchChange}
                    />
                  </Box>
                  <Box className="flex w-full justify-stretch md:w-auto md:justify-end">
                    <TableExportButtons
                      onExportCSV={handleExportCSV}
                      onExportExcel={handleExportExcel}
                    />
                  </Box>
                </>
              )}
            </div>

            {isCompact ? (
              <Typography
                component="p"
                variant="caption"
                sx={{
                  mb: 1.5,
                  display: "block",
                  textAlign: "center",
                  color: isDarkUi ? "#e2e8f0" : "text.secondary",
                  letterSpacing: "0.02em",
                  lineHeight: 1.45,
                  px: 0.5,
                }}
              >
                One card per employee — full name and department. Swipe the day row to see the whole month.
              </Typography>
            ) : null}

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
                  bgcolor: isDarkUi ? "rgba(15, 23, 42, 0.35)" : undefined,
                  backgroundImage: "none",
                  borderRadius: isCompact ? 2 : 1,
                  p: isCompact ? { xs: 1.5, sm: 2 } : 0,
                }}
              >
                {isCompact ? (
                  paginatedRows.length === 0 ? (
                    <Typography
                      align="center"
                      sx={{ py: 4, color: bodyTextColor }}
                    >
                      No employees match your filters.
                    </Typography>
                  ) : (
                    <Stack spacing={2}>
                      {paginatedRows.map((row, index) => (
                        <Paper
                          key={row.id ?? `att-row-${index}`}
                          elevation={0}
                          onClick={() => handleClick(index)}
                          sx={{
                            p: isTiny ? 1.5 : 2,
                            borderRadius: 2,
                            bgcolor: stickyBodyBg,
                            border: isDarkUi
                              ? "1px solid rgba(148, 163, 184, 0.22)"
                              : "1px solid rgba(15, 23, 42, 0.08)",
                            cursor: "pointer",
                            transition: "outline-color 0.15s ease",
                            ...(selected.includes(index) && {
                              outline: `2px solid ${isDarkUi ? "#38bdf8" : "#0284c7"}`,
                              outlineOffset: 2,
                            }),
                          }}
                        >
                          <Stack direction="row" spacing={1.5} alignItems="flex-start">
                            <Link
                              href={`/employee-profile/${row?.id || index + 1}`}
                              className="shrink-0"
                              onClick={(e) => e.stopPropagation()}
                            >
                              <Box
                                sx={{
                                  position: "relative",
                                  width: 44,
                                  height: 44,
                                  borderRadius: "50%",
                                  overflow: "hidden",
                                  border: isDarkUi
                                    ? "1px solid rgba(148, 163, 184, 0.35)"
                                    : "1px solid rgba(0,0,0,0.08)",
                                }}
                              >
                                <Image
                                  className="object-cover object-center"
                                  src={getImageUrl(row?.avatar_url) || "/assets/images/avatar/avatar.png"}
                                  alt=""
                                  width={44}
                                  height={44}
                                  sizes="44px"
                                  style={{ width: "100%", height: "100%" }}
                                  onError={(e) => {
                                    (e.target as HTMLImageElement).src = "/assets/images/avatar/avatar.png";
                                  }}
                                />
                              </Box>
                            </Link>
                            <Box sx={{ minWidth: 0, flex: 1 }}>
                              <Link
                                href={`/employee-profile/${row?.id || index + 1}`}
                                onClick={(e) => e.stopPropagation()}
                                style={{ textDecoration: "none", color: "inherit" }}
                              >
                                <Typography
                                  variant="subtitle1"
                                  component="div"
                                  sx={{
                                    fontWeight: 600,
                                    color: headerTextColor,
                                    wordBreak: "break-word",
                                    lineHeight: 1.35,
                                  }}
                                >
                                  {row?.name}
                                </Typography>
                              </Link>
                              <Typography
                                variant="body2"
                                sx={{
                                  mt: 0.75,
                                  color: bodyTextColor,
                                  wordBreak: "break-word",
                                  lineHeight: 1.45,
                                }}
                              >
                                {row?.department && String(row.department).trim()
                                  ? String(row.department)
                                  : "—"}
                              </Typography>
                            </Box>
                          </Stack>
                          <Typography
                            variant="caption"
                            sx={{
                              display: "block",
                              mt: 1.75,
                              mb: 0.75,
                              fontWeight: 600,
                              letterSpacing: "0.04em",
                              textTransform: "uppercase",
                              color: isDarkUi ? "#94a3b8" : "text.secondary",
                            }}
                          >
                            Days this month
                          </Typography>
                          <Box
                            sx={{
                              mx: -0.5,
                              px: 0.5,
                              overflowX: "auto",
                              overflowY: "hidden",
                              WebkitOverflowScrolling: "touch",
                              overscrollBehaviorX: "contain",
                              pb: 0.25,
                            }}
                          >
                            <Stack
                              direction="row"
                              spacing={0.5}
                              sx={{ width: "max-content", py: 0.25, alignItems: "stretch" }}
                            >
                              {dateKeys.map((dateKey) => {
                                const cellData = row?.[dateKey];
                                const status =
                                  typeof cellData === "object" && cellData !== null
                                    ? cellData.status
                                    : cellData;
                                const checkIn =
                                  typeof cellData === "object" && cellData !== null
                                    ? cellData.checkIn
                                    : null;
                                const checkOut =
                                  typeof cellData === "object" && cellData !== null
                                    ? (cellData as { checkOut?: string | null }).checkOut
                                    : null;
                                const location =
                                  typeof cellData === "object" && cellData !== null
                                    ? (cellData as { location?: string | null }).location
                                    : null;
                                const badge = attendanceLabelToBadge(
                                  typeof status === "string" ? status : String(status ?? ""),
                                );
                                const dayNum = parseInt(dateKey.replace(/^date/, ""), 10);
                                const inRange =
                                  !Number.isNaN(dayNum) &&
                                  dayNum >= highlightLo &&
                                  dayNum <= highlightHi;
                                const isWeekendCol =
                                  !Number.isNaN(dayNum) && isWeekendDay(year, month, dayNum);
                                const wd = weekdayShortForDay(year, month, dayNum);
                                const dayDetails = [
                                  checkIn ? `Check-in: ${checkIn}` : null,
                                  checkOut ? `Check-out: ${checkOut}` : null,
                                  location ? `Location: ${location}` : null,
                                ]
                                  .filter(Boolean)
                                  .join("\n");
                                return (
                                  <Box
                                    key={dateKey}
                                    onClick={(e) => e.stopPropagation()}
                                    sx={{
                                      flex: "0 0 auto",
                                      width: MOBILE_DAY_STRIP_COL_W,
                                      display: "flex",
                                      flexDirection: "column",
                                      alignItems: "center",
                                      gap: 0.35,
                                      py: 0.75,
                                      px: 0.25,
                                      borderRadius: 1,
                                      bgcolor: attendanceDayColumnBackground({
                                        isDark: isDarkUi,
                                        isWeekend: isWeekendCol,
                                        inHighlightRange: inRange,
                                        base: "transparent",
                                        variant: "body",
                                      }),
                                      boxShadow: inRange
                                        ? `inset 0 0 0 1px ${isDarkUi ? "rgba(56, 189, 248, 0.45)" : "rgba(14, 165, 233, 0.4)"}`
                                        : "none",
                                    }}
                                  >
                                    <Typography
                                      sx={{
                                        fontSize: "0.7rem",
                                        fontWeight: 700,
                                        color: headerTextColor,
                                        lineHeight: 1,
                                      }}
                                    >
                                      {dayNum}
                                    </Typography>
                                    <Typography
                                      sx={{
                                        fontSize: "0.6rem",
                                        fontWeight: 500,
                                        color: isDarkUi ? "#94a3b8" : "text.secondary",
                                        lineHeight: 1,
                                      }}
                                    >
                                      {wd}
                                    </Typography>
                                    <button
                                      type="button"
                                      className="flex min-h-[30px] min-w-[30px] items-center justify-center rounded-full border border-transparent p-0.5 transition hover:opacity-90"
                                      onClick={(e) => {
                                        if (dayDetails) {
                                          e.stopPropagation();
                                          handlePopoverOpen(e, dayDetails);
                                        }
                                      }}
                                      style={{ cursor: dayDetails ? "pointer" : "default" }}
                                    >
                                      <span
                                        className={`inline-flex min-h-[26px] min-w-[26px] items-center justify-center rounded-full px-0.5 text-[0.65rem] font-bold shadow-sm ${badge.className}`}
                                      >
                                        {badge.code}
                                      </span>
                                    </button>
                                  </Box>
                                );
                              })}
                            </Stack>
                          </Box>
                        </Paper>
                      ))}
                    </Stack>
                  )
                ) : (
                  <TableContainer
                    component="div"
                    className="mb-[20px] hover multiple_tables w-full admin-attendance-table-scroll"
                    sx={{
                      height: "max(280px, min(720px, calc(100vh - 300px)))",
                      width: "100%",
                      minWidth: 0,
                      overflow: "auto",
                      WebkitOverflowScrolling: "touch",
                      display: "block",
                      overscrollBehaviorX: "contain",
                    }}
                  >
                    <Table
                      aria-labelledby="tableTitle"
                      size="medium"
                      sx={{
                        borderCollapse: "separate",
                        borderSpacing: 0,
                        width: "max-content",
                        tableLayout: "fixed",
                        whiteSpace: "normal",
                      }}
                    >
                      <TableHead>
                        <TableRow className="table__title">
                          {headCells.map((headCell) => {
                            const isEmployee = headCell.id === "employee";
                            const isDepartment = headCell.id === "department";
                            const dayNum =
                              isEmployee || isDepartment ? null : parseInt(headCell.id, 10);
                            const inRange =
                              dayNum != null &&
                              !Number.isNaN(dayNum) &&
                              dayNum >= highlightLo &&
                              dayNum <= highlightHi;
                            const isWeekendCol =
                              dayNum != null &&
                              !Number.isNaN(dayNum) &&
                              isWeekendDay(year, month, dayNum);
                            return (
                              <TableCell
                                className="table__title table_head_custom"
                                key={headCell.id}
                                sx={{
                                  color: headerTextColor,
                                  textAlign: isEmployee || isDepartment ? "left" : "center",
                                  position: "sticky",
                                  top: 0,
                                  whiteSpace: isEmployee || isDepartment ? "normal" : "pre-line",
                                  ...(isEmployee
                                    ? {
                                      left: 0,
                                      /* Above department + scrolling day headers */
                                      zIndex: 6,
                                      width: employeeColW,
                                      minWidth: employeeColW,
                                      maxWidth: employeeColW,
                                      backgroundColor: stickyHeaderBg,
                                      borderRight: stickyBorder,
                                      boxShadow: isDarkUi
                                        ? "4px 4px 14px rgba(0,0,0,0.45)"
                                        : "4px 4px 12px rgba(0,0,0,0.08)",
                                    }
                                    : isDepartment
                                      ? {
                                        left: employeeColW,
                                        /* Above day columns (equal z-index painted day cells on top while scrolling) */
                                        zIndex: 5,
                                        width: departmentColW,
                                        minWidth: departmentColW,
                                        maxWidth: departmentColW,
                                        backgroundColor: stickyHeaderBg,
                                        borderRight: stickyBorder,
                                        boxShadow: isDarkUi
                                          ? "4px 4px 12px rgba(0,0,0,0.35)"
                                          : "4px 4px 10px rgba(0,0,0,0.06)",
                                      }
                                      : {
                                        /* Sticky top only; below left sticky headers */
                                        zIndex: 3,
                                        backgroundColor: attendanceDayColumnBackground({
                                          isDark: isDarkUi,
                                          isWeekend: Boolean(isWeekendCol),
                                          inHighlightRange: inRange,
                                          base: stickyHeaderBg,
                                          variant: "header",
                                        }),
                                        borderBottom: stickyBorder,
                                        boxShadow: inRange
                                          ? `inset 0 0 0 2px ${isDarkUi ? "rgba(56, 189, 248, 0.55)" : "rgba(14, 165, 233, 0.45)"}`
                                          : undefined,
                                        ...dayColSx,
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
                                  sx={
                                    isDepartment
                                      ? {
                                        ...sortLabelSx,
                                        whiteSpace: "normal",
                                        overflow: "visible",
                                        alignItems: "flex-start",
                                        textAlign: "left",
                                      }
                                      : sortLabelSx
                                  }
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
                            );
                          })}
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
                                  zIndex: 5,
                                  width: employeeColW,
                                  minWidth: employeeColW,
                                  maxWidth: employeeColW,
                                  boxSizing: "border-box",
                                  verticalAlign: "middle",
                                  backgroundColor: stickyBodyBg,
                                  borderRight: stickyBorder,
                                  color: bodyTextColor,
                                  boxShadow: isDarkUi
                                    ? "4px 0 14px rgba(0,0,0,0.35)"
                                    : "4px 0 12px rgba(0,0,0,0.06)",
                                }}
                              >
                                <span className="table-avatar gap-2">
                                  <Link
                                    className="avatar-img shrink-0"
                                    href={`/employee-profile/${row?.id || index + 1}`}
                                  >
                                    <Image
                                      className="!h-full !w-full object-cover object-center"
                                      src={getImageUrl(row?.avatar_url) || "/assets/images/avatar/avatar.png"}
                                      alt=""
                                      width={40}
                                      height={40}
                                      sizes="40px"
                                      onError={(e) => {
                                        (e.target as HTMLImageElement).src = "/assets/images/avatar/avatar.png";
                                      }}
                                    />
                                  </Link>
                                  <Link
                                    href={`/employee-profile/${row?.id || index + 1}`}
                                    className="avatar-name text-inherit hover:underline"
                                    style={{ color: "inherit" }}
                                  >
                                    {row?.name}
                                  </Link>
                                </span>
                              </TableCell>
                              <TableCell
                                sx={{
                                  position: "sticky",
                                  left: employeeColW,
                                  zIndex: 4,
                                  width: departmentColW,
                                  minWidth: departmentColW,
                                  maxWidth: departmentColW,
                                  boxSizing: "border-box",
                                  verticalAlign: "middle",
                                  backgroundColor: stickyBodyBg,
                                  borderRight: stickyBorder,
                                  color: bodyTextColor,
                                  fontSize: "0.875rem",
                                  boxShadow: isDarkUi
                                    ? "4px 0 10px rgba(0,0,0,0.28)"
                                    : "4px 0 8px rgba(0,0,0,0.05)",
                                  "& span": { color: bodyTextColor },
                                }}
                                title={
                                  row?.department && String(row.department).trim()
                                    ? String(row.department)
                                    : undefined
                                }
                              >
                                <span className="block min-w-0 truncate" style={{ color: bodyTextColor }}>
                                  {row?.department && String(row.department).trim()
                                    ? String(row.department)
                                    : "—"}
                                </span>
                              </TableCell>
                              {dateKeys.map((dateKey) => {
                                const cellData = row?.[dateKey];
                                const status = (typeof cellData === 'object' && cellData !== null) ? cellData.status : cellData;
                                const checkIn = (typeof cellData === 'object' && cellData !== null) ? cellData.checkIn : null;
                                const checkOut = (typeof cellData === 'object' && cellData !== null)
                                  ? (cellData as { checkOut?: string | null }).checkOut
                                  : null;
                                const location = (typeof cellData === 'object' && cellData !== null)
                                  ? (cellData as { location?: string | null }).location
                                  : null;
                                const badge = attendanceLabelToBadge(
                                  typeof status === "string" ? status : String(status ?? "")
                                );
                                const dayNum = parseInt(dateKey.replace(/^date/, ""), 10);
                                const inRange =
                                  !Number.isNaN(dayNum) && dayNum >= highlightLo && dayNum <= highlightHi;
                                const isWeekendCol =
                                  !Number.isNaN(dayNum) && isWeekendDay(year, month, dayNum);
                                const dayDetails = [
                                  checkIn ? `Check-in: ${checkIn}` : null,
                                  checkOut ? `Check-out: ${checkOut}` : null,
                                  location ? `Location: ${location}` : null,
                                ]
                                  .filter(Boolean)
                                  .join("\n");

                                return (
                                  <TableCell
                                    key={dateKey}
                                    sx={{
                                      ...dayColSx,
                                      ...DAY_BODY_CELL_STACK_SX,
                                      backgroundColor: attendanceDayColumnBackground({
                                        isDark: isDarkUi,
                                        isWeekend: isWeekendCol,
                                        inHighlightRange: inRange,
                                        base: stickyBodyBg,
                                        variant: "body",
                                      }),
                                      boxShadow: inRange
                                        ? `inset 0 0 0 1px ${isDarkUi ? "rgba(56, 189, 248, 0.35)" : "rgba(14, 165, 233, 0.35)"}`
                                        : undefined,
                                    }}
                                  >
                                    <button
                                      type="button"
                                      className="mx-auto flex min-h-[32px] min-w-[32px] items-center justify-center rounded-full border border-transparent p-0.5 text-center leading-none transition hover:opacity-90"
                                      onClick={(e) => {
                                        if (dayDetails) {
                                          e.stopPropagation();
                                          handlePopoverOpen(e, dayDetails);
                                        }
                                      }}
                                      style={{ cursor: dayDetails ? 'pointer' : 'default' }}
                                    >
                                      <span
                                        className={`inline-flex min-h-[28px] min-w-[28px] max-w-[36px] items-center justify-center rounded-full px-1 text-[0.7rem] font-bold shadow-sm ${badge.className}`}
                                      >
                                        {badge.code}
                                      </span>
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
                )}
              </Paper>
            </Box>
            <Box
              className="table-search-box mt-[30px]"
              sx={{
                p: { xs: 1.5, sm: 2 },
                color: isDarkUi ? "#e2e8f0" : undefined,
                display: "flex",
                flexDirection: { xs: "column", sm: "row" },
                alignItems: { xs: "stretch", sm: "center" },
                justifyContent: "space-between",
                gap: { xs: 2, sm: 2 },
                flexWrap: "wrap",
              }}
            >
              <Box
                component="span"
                sx={{
                  textAlign: { xs: "center", sm: "left" },
                  fontSize: { xs: "0.8125rem", sm: "1rem" },
                }}
              >
                {`Showing ${(page - 1) * rowsPerPage + 1} to ${Math.min(
                  page * rowsPerPage,
                  filteredRows.length
                )} of ${filteredRows.length} entries`}
              </Box>
              <Box
                sx={{
                  display: "flex",
                  justifyContent: "center",
                  width: { xs: "100%", sm: "auto" },
                  "& .MuiPagination-ul": { flexWrap: "wrap", justifyContent: "center" },
                }}
              >
                <Pagination
                  count={Math.ceil(filteredRows.length / rowsPerPage)}
                  page={page}
                  onChange={(e, value) => handleChangePage(value)}
                  variant="outlined"
                  shape="rounded"
                  className="manaz-pagination-button"
                  size={isCompact ? "small" : "medium"}
                  siblingCount={isCompact ? 0 : 1}
                />
              </Box>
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
        <Typography sx={{ p: 1, whiteSpace: "pre-line" }}>{popoverContent}</Typography>
      </Popover>
    </>
  );
};

export default AdminAttendanceTable;
