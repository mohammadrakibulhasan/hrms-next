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
import Paper from "@mui/material/Paper";
import Popover from "@mui/material/Popover";
import Typography from "@mui/material/Typography";
import useMaterialTableHook from "@/hooks/useMaterialTableHook";
import { IAdminAttendance } from "@/interface/table.interface";
import { attendanceLabelToBadge } from "@/lib/attendanceBadge";
import { buildMyAttendanceGridRow } from "@/lib/myAttendanceGrid";
import {
  attendanceDayColumnBackground,
  dateKeysForMonth,
  getDaysInMonth,
  isWeekendForAllRows,
  weekdayShortForDay,
} from "@/lib/attendanceMonthUtils";
import useGlobalContext from "@/hooks/use-context";
import { useAuth } from "@/contexts/AuthContext";
import AttendanceStatusLegend from "../attendance/AttendanceStatusLegend";

export interface IEmployeeAttendanceTableProps {
  attendanceData?: any[];
  loading?: boolean;
  /** Calendar month for column layout (defaults: current month). */
  year?: number;
  month?: number;
  /** Inclusive day range highlight (defaults: full month). */
  highlightFromDay?: number;
  highlightToDay?: number;
}

const EmployeeAttendanceTable = ({
  attendanceData,
  loading,
  year: yearProp,
  month: monthProp,
  highlightFromDay: hFromProp,
  highlightToDay: hToProp,
}: IEmployeeAttendanceTableProps) => {
  const { user } = useAuth();
  const viewerId = Number(user?.id);
  const viewerUserId = Number.isFinite(viewerId) ? viewerId : 0;
  const viewerName =
    typeof user?.name === "string" && user.name.trim() !== "" ? user.name.trim() : "My attendance";

  const [anchorEl, setAnchorEl] = React.useState<HTMLElement | null>(null);
  const [popoverContent, setPopoverContent] = React.useState<string>("");

  const { theme: appTheme } = useGlobalContext();
  const isDarkUi = appTheme === "dark";

  const now = new Date();
  const y = yearProp ?? now.getFullYear();
  const m = monthProp ?? now.getMonth() + 1;
  const last = getDaysInMonth(y, m);
  const highlightLo = Math.min(hFromProp ?? 1, hToProp ?? last);
  const highlightHi = Math.max(hFromProp ?? 1, hToProp ?? last);

  const dateKeys = React.useMemo(() => dateKeysForMonth(y, m), [y, m]);

  const headCells = React.useMemo(
    () =>
      dateKeys.map((dk, i) => {
        const dayNum = i + 1;
        const wd = weekdayShortForDay(y, m, dayNum);
        return { id: dk, label: `${dayNum}\n${wd}` };
      }),
    [dateKeys, y, m],
  );

  const dynamicRows = React.useMemo(() => {
    if (!attendanceData || attendanceData.length === 0) return [];
    return [buildMyAttendanceGridRow(attendanceData, y, m, viewerUserId, viewerName)];
  }, [attendanceData, y, m, viewerUserId, viewerName]);

  const displayData = React.useMemo(
    () => (attendanceData && attendanceData.length > 0 ? dynamicRows : []),
    [attendanceData, dynamicRows],
  );

  const { selected, page, rowsPerPage, paginatedRows, filteredRows, handleClick, handleChangePage } =
    useMaterialTableHook<IAdminAttendance | any>(displayData, 15);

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

  const stickyBodyBg = isDarkUi ? "#1e293b" : "#ffffff";
  const stickyHeaderBg = isDarkUi ? "#334155" : "#f8f9fd";

  return (
    <>
      <div className="col-span-12">
        <div className="card__wrapper">
          <div className="mb-5">
            <AttendanceStatusLegend title="Key" />
          </div>
          <div className="manaz-common-mat-list mat-list-without-checkbox w-full table__wrapper">
            <Box
              className="table-search-box mb-[20px] multiple_tables dataTable no-footer table-responsive"
              sx={{ width: "100%" }}
            >
              <Paper sx={{ width: "100%", mb: 2 }}>
                <TableContainer className="table mb-[20px] hover multiple_tables w-full">
                  <Table aria-labelledby="tableTitle" className="whitespace-nowrap">
                    <TableHead>
                      <TableRow className="table__title">
                        {headCells.map((headCell) => {
                          const dayNum = parseInt(String(headCell.id).replace(/^date/, ""), 10);
                          const inRange =
                            !Number.isNaN(dayNum) && dayNum >= highlightLo && dayNum <= highlightHi;
                          const isWeekendCol =
                            !Number.isNaN(dayNum) && isWeekendForAllRows(
                              filteredRows as unknown as ReadonlyArray<Record<string, unknown>>,
                              y,
                              m,
                              dayNum,
                            );
                          return (
                            <TableCell
                              className="table__title table_head_custom text-center"
                              key={headCell.id}
                              sx={{
                                whiteSpace: "pre-line",
                                lineHeight: 1.2,
                                verticalAlign: "middle",
                                backgroundColor: attendanceDayColumnBackground({
                                  isDark: isDarkUi,
                                  isWeekend: isWeekendCol,
                                  inHighlightRange: inRange,
                                  base: stickyHeaderBg,
                                  variant: "header",
                                }),
                              }}
                            >
                              {headCell.label}
                            </TableCell>
                          );
                        })}
                      </TableRow>
                    </TableHead>
                    <TableBody className="table__body">
                      {loading ? (
                        <TableRow>
                          <TableCell colSpan={Math.max(1, dateKeys.length)} className="text-center py-10">
                            Loading attendance data...
                          </TableCell>
                        </TableRow>
                      ) : (
                        paginatedRows.map((row, index) => {
                          return (
                            <TableRow
                              key={index}
                              selected={selected.includes(index)}
                              onClick={() => handleClick(index)}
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
                                const location =
                                  typeof cellData === "object" && cellData !== null
                                    ? (cellData as { location?: string | null }).location
                                    : null;
                                const statusStr =
                                  typeof status === "string" ? status : String(status ?? "");
                                const badge = attendanceLabelToBadge(statusStr);
                                const dayNum = parseInt(String(dateKey).replace(/^date/, ""), 10);
                                const inRange =
                                  !Number.isNaN(dayNum) && dayNum >= highlightLo && dayNum <= highlightHi;
                                const isWeekendCol = statusStr === "weekend";

                                return (
                                  <TableCell
                                    key={dateKey}
                                    sx={{
                                      textAlign: "center",
                                      verticalAlign: "middle",
                                      backgroundColor: attendanceDayColumnBackground({
                                        isDark: isDarkUi,
                                        isWeekend: isWeekendCol,
                                        inHighlightRange: inRange,
                                        base: stickyBodyBg,
                                        variant: "body",
                                      }),
                                      boxShadow: inRange
                                        ? `inset 0 0 0 1px ${
                                            isDarkUi
                                              ? "rgba(56, 189, 248, 0.35)"
                                              : "rgba(14, 165, 233, 0.35)"
                                          }`
                                        : undefined,
                                    }}
                                  >
                                    <button
                                      type="button"
                                      className="mx-auto flex min-h-[32px] min-w-[32px] items-center justify-center rounded-full border border-transparent p-0.5 text-center leading-none transition hover:opacity-90"
                                      onClick={(e) => {
                                        const details = [
                                          checkIn ? `Check-in: ${checkIn}` : null,
                                          location ? `Location: ${location}` : null,
                                        ]
                                          .filter(Boolean)
                                          .join("\n");
                                        if (details) {
                                          e.stopPropagation();
                                          handlePopoverOpen(e, details);
                                        }
                                      }}
                                      style={{
                                        cursor: checkIn || location ? "pointer" : "default",
                                      }}
                                    >
                                      <span
                                        className={`inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs font-bold shadow-sm ${badge.className}`}
                                      >
                                        {badge.code}
                                      </span>
                                    </button>
                                  </TableCell>
                                );
                              })}
                            </TableRow>
                          );
                        })
                      )}
                    </TableBody>
                  </Table>
                </TableContainer>
              </Paper>
            </Box>
            <Box className="table-search-box mt-[30px]" sx={{ p: 2 }}>
              <Box>
                {`Showing ${(page - 1) * rowsPerPage + 1} to ${Math.min(
                  page * rowsPerPage,
                  filteredRows.length,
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
        open={open}
        anchorEl={anchorEl}
        anchorOrigin={{ vertical: "bottom", horizontal: "center" }}
        transformOrigin={{ vertical: "top", horizontal: "center" }}
        onClose={handlePopoverClose}
        disableRestoreFocus
      >
        <Typography sx={{ p: 1, whiteSpace: "pre-line" }}>{popoverContent}</Typography>
      </Popover>
    </>
  );
};

export default EmployeeAttendanceTable;
