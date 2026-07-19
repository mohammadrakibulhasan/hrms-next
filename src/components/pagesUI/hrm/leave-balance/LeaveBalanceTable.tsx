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
import Paper from "@mui/material/Paper";
import Avatar from '@mui/material/Avatar';
import LinearProgress from '@mui/material/LinearProgress';
import Link from "next/link";
import { DEFAULT_AVATAR_SRC, resolveAvatarSrc } from "@/lib/utils/imageUrl";
import TableControls from "@/components/elements/SharedInputs/TableControls";
import { ILeaveCategory } from "@/interface/table.interface";
import { formatBalanceNumber, isCasualCategoryName } from "@/lib/leaveBalance";

interface LeaveBalanceTableProps {
    data: any[];
    categories: ILeaveCategory[];
    loading: boolean;
    year: number;
    /** Super Admin / Tenant Admin: employee name sort control */
    adminLeaveJourneyUX?: boolean;
}

const LeaveBalanceTable = ({ data, categories, loading, year, adminLeaveJourneyUX = false }: LeaveBalanceTableProps) => {
    const [page, setPage] = useState(1);
    const [rowsPerPage, setRowsPerPage] = useState(10);
    const [searchQuery, setSearchQuery] = useState("");
    const [nameOrder, setNameOrder] = useState<"asc" | "desc">("asc");

    const handleChangePage = (newPage: number) => {
        setPage(newPage);
    };

    const handleChangeRowsPerPage = (val: any) => {
        setRowsPerPage(parseInt(val, 10));
        setPage(1);
    };

    const handleSearchChange = (query: string) => {
        setSearchQuery(query);
        setPage(1);
    };

    // Filter Data
    const filteredRows = data.filter((row) =>
        row.user.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        row.user.email?.toLowerCase().includes(searchQuery.toLowerCase())
    );

    const sortedRows = React.useMemo(() => {
        if (!adminLeaveJourneyUX) return filteredRows;
        const copy = [...filteredRows];
        copy.sort((a, b) => {
            const na = String(a?.user?.name ?? "").toLowerCase();
            const nb = String(b?.user?.name ?? "").toLowerCase();
            const c = na.localeCompare(nb, undefined, { sensitivity: "base" });
            return nameOrder === "asc" ? c : -c;
        });
        return copy;
    }, [filteredRows, adminLeaveJourneyUX, nameOrder]);

    // Pagination
    const paginatedRows = sortedRows.slice(
        (page - 1) * rowsPerPage,
        (page - 1) * rowsPerPage + rowsPerPage
    );

    if (loading) {
        return <div className="text-center py-10">Loading leave balances...</div>;
    }

    return (
        <div className="card__wrapper">
            <div className="manaz-common-mat-list w-full table__wrapper table-responsive mat-list-without-checkbox">
                <TableControls
                    rowsPerPage={rowsPerPage}
                    searchQuery={searchQuery}
                    handleChangeRowsPerPage={handleChangeRowsPerPage}
                    handleSearchChange={handleSearchChange}
                />
                {adminLeaveJourneyUX ? (
                    <div className="mb-3 flex flex-wrap items-center gap-2">
                        <label htmlFor="leave-balance-name-order" className="text-sm font-medium text-gray-900 dark:text-gray-100">
                            Sort employees
                        </label>
                        <select
                            id="leave-balance-name-order"
                            className="rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm text-gray-900 [color-scheme:light] dark:border-gray-300 dark:bg-white dark:text-gray-900"
                            value={nameOrder}
                            onChange={(e) => {
                                setNameOrder(e.target.value === "desc" ? "desc" : "asc");
                                setPage(1);
                            }}
                        >
                            <option value="asc">Name A–Z</option>
                            <option value="desc">Name Z–A</option>
                        </select>
                    </div>
                ) : null}
                <p className="mb-2 text-xs text-body dark:text-body-dark">Year: {year}</p>
                <Box sx={{ width: "100%" }} className="table-responsive">
                    <Paper sx={{ width: "100%", mb: 2 }}>
                        <TableContainer className="table mb-[20px] hover multiple_tables w-full leave-balance-mat-table">
                            <Table className="whitespace-nowrap">
                                <TableHead>
                                    <TableRow className="table__title">
                                        <TableCell className="table__title">Employee</TableCell>
                                        {categories.map((cat) => (
                                            <TableCell
                                                key={cat.id}
                                                className="table__title leave-balance-category-head"
                                                align="center"
                                            >
                                                {cat.name} <br />
                                                <span className="block text-xs font-normal text-black dark:text-white">
                                                    {isCasualCategoryName(cat.name)
                                                        ? "(Used / Total [1 half-day = 0.5 casual day])"
                                                        : "(Used / Total)"}
                                                </span>
                                            </TableCell>
                                        ))}
                                    </TableRow>
                                </TableHead>
                                <TableBody className="table__body">
                                    {paginatedRows.length > 0 ? (
                                        paginatedRows.map((row, index) => (
                                            <TableRow key={index}>
                                                <TableCell>
                                                    <div className="flex items-center gap-3">
                                                        <Link href={`/employee-profile/${row.user.id}`}>
                                                            <Avatar
                                                                alt={row.user.name}
                                                                src={resolveAvatarSrc(row.user.avatar_url)}
                                                                imgProps={{
                                                                    onError: (event) => {
                                                                        (event.currentTarget as HTMLImageElement).src = DEFAULT_AVATAR_SRC;
                                                                    },
                                                                }}
                                                                sx={{ width: 40, height: 40 }}
                                                            />
                                                        </Link>
                                                        <div>
                                                            <Link href={`/employee-profile/${row.user.id}`} className="font-medium text-black dark:text-white">
                                                                {row.user.name}
                                                            </Link>
                                                            <div className="text-xs text-black dark:text-white">{row.user.designation?.name || "Employee"}</div>
                                                        </div>
                                                    </div>
                                                </TableCell>
                                                {categories.map((cat) => {
                                                    const balance = row.balances.find((b: any) => b.categoryId === cat.id);
                                                    const used = balance?.used || 0;
                                                    const total = balance?.total || 0;
                                                    const percentage = total > 0 ? Math.min((used / total) * 100, 100) : 0;
                                                    const usedStr = formatBalanceNumber(Number(used));
                                                    const totalStr = formatBalanceNumber(Number(total));

                                                    return (
                                                        <TableCell key={cat.id} align="center" sx={{ verticalAlign: "middle" }}>
                                                            <div className="w-[120px] mx-auto text-center">
                                                                <div className="text-xs mb-1 tabular-nums">
                                                                    <span className={`font-semibold ${used > total ? 'text-red-500' : 'text-black dark:text-white'}`}>
                                                                        {usedStr}
                                                                    </span>
                                                                    <span className="text-black dark:text-white">{" / "}{totalStr}</span>
                                                                </div>
                                                                <LinearProgress
                                                                    variant="determinate"
                                                                    value={percentage}
                                                                    sx={{
                                                                        height: 6,
                                                                        borderRadius: 3,
                                                                        backgroundColor: 'rgba(128, 128, 128, 0.2)',
                                                                        '& .MuiLinearProgress-bar': {
                                                                            backgroundColor: used > total ? '#ef4444' : '#3b82f6',
                                                                        },
                                                                    }}
                                                                />
                                                            </div>
                                                        </TableCell>
                                                    );
                                                })}
                                            </TableRow>
                                        ))
                                    ) : (
                                        <TableRow>
                                            <TableCell colSpan={categories.length + 1} align="center" className="py-8 text-black dark:text-white">
                                                No employees found.
                                            </TableCell>
                                        </TableRow>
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
    );
};

export default LeaveBalanceTable;
