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
import { visuallyHidden } from "@mui/utils";
import useMaterialTableHook from "@/hooks/useMaterialTableHook";
import Image from "next/image";
import Link from "next/link";
import {
  adminAttendanceData,
  dateKeys,
} from "@/data/hrm/admin-attendance-data";
import { IAdminAttendance } from "@/interface/table.interface";
import { useAttendanceHook } from "@/hooks/use-condition-class";
import AttendanceTypeIcons from "../attendance/AttendanceTypeIcons";
import { adminAttendanceHeadCells } from "@/data/table-head-cell/table-head-user";
import TableControls from "@/components/elements/SharedInputs/TableControlsWithoutSearch";
interface IEmployeeAttendanceTableProps {
  attendanceData?: any[];
  loading?: boolean;
}

const EmployeeAttendanceTable = ({ attendanceData, loading }: IEmployeeAttendanceTableProps) => {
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

  // Transform personal attendance data into the grid format (date1, date2, etc.)
  const dynamicRows = React.useMemo(() => {
    if (!attendanceData || attendanceData.length === 0) return [];

    // Create a base row
    const row: any = {
      name: "My Attendance",
      employeeImg: "/assets/images/user/user.png",
    };

    // Map each day from the 31-day array to the dateN keys
    attendanceData.forEach((record: any) => {
      if (!record.date) return;
      const date = new Date(record.date);
      const day = date.getDate();

      // Map API status to table status labels
      let displayStatus = "";
      switch (record.status) {
        case 'present': displayStatus = "Present"; break;
        case 'absent': displayStatus = "Absent"; break;
        case 'weekend': displayStatus = "Holiday"; break;
        case 'holiday': displayStatus = "Day Off"; break;
        case 'leave': displayStatus = "On Leave"; break;
        case 'late': displayStatus = "Late"; break;
        case 'half_day': displayStatus = "Half Day"; break;
        case 'upcoming': displayStatus = "Upcoming"; break;
        default: displayStatus = record.status;
      }

      row[`date${day}`] = {
        status: displayStatus,
        checkIn: record.checkin_time,
        toString: () => displayStatus
      };
    });

    return [row];
  }, [attendanceData]);

  const displayData = React.useMemo(() =>
    attendanceData && attendanceData.length > 0 ? dynamicRows : [],
    [attendanceData, dynamicRows]);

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
  } = useMaterialTableHook<IAdminAttendance | any>(displayData, 15);

  return (
    <>
      <div className="col-span-12">
        <div className="card__wrapper">
          <AttendanceTypeIcons />
          <div className="manaz-common-mat-list mat-list-without-checkbox w-full table__wrapper">
            <TableControls
              rowsPerPage={rowsPerPage}
              searchQuery={searchQuery}
              handleChangeRowsPerPage={handleChangeRowsPerPage}
              handleSearchChange={handleSearchChange}
            />

            <Box
              className="table-search-box mb-[20px] multiple_tables dataTable no-footer table-responsive"
              sx={{ width: "100%" }}
            >
              <Paper sx={{ width: "100%", mb: 2 }}>
                <TableContainer className="table mb-[20px] hover multiple_tables w-full">
                  <Table
                    aria-labelledby="tableTitle"
                    className="whitespace-nowrap"
                  >
                    <TableHead>
                      <TableRow className="table__title">
                        {adminAttendanceHeadCells.map((headCell: any) => (
                          <TableCell
                            className="table__title table_head_custom"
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
                      </TableRow>
                    </TableHead>
                    <TableBody className="table__body">
                      {loading ? (
                        <TableRow>
                          <TableCell colSpan={32} className="text-center py-10">
                            Loading attendance data...
                          </TableCell>
                        </TableRow>
                      ) : paginatedRows.map((row, index) => {
                        return (
                          <TableRow
                            key={index}
                            selected={selected.includes(index)}
                            onClick={() => handleClick(index)}
                          >
                            {/* <TableCell className="sorting_1">
                              <span className="table-avatar flex justify-start items-center">
                                <Link
                                  className="me-2.5 avatar-img"
                                  href={`/hrm/employee-profile/${index + 1}`}
                                >
                                  <Image
                                    className=" border-circle"
                                    src={row?.employeeImg || '/assets/images/user/user.png'}
                                    alt="User Image"
                                    width={40}
                                    height={40}
                                  />
                                </Link>
                                <Link
                                  href={`/hrm/employee-profile/${index + 1}`}
                                  className="avatar-name"
                                >
                                  {row?.name || row?.employee?.name}
                                </Link>
                              </span>
                            </TableCell> */}
                            {dateKeys.map((dateKey) => {
                              const cellData = row?.[dateKey];
                              const status = cellData?.status || cellData;
                              const checkIn = cellData?.checkIn;
                              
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

export default EmployeeAttendanceTable;
