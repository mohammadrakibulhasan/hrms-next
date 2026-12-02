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
import { ILeaveCategory } from "@/interface/table.interface";
import { getTableStatusClass } from "@/hooks/use-condition-class";
import { apiService } from "@/services/apiService";
import { toast } from "sonner";
import EditLeaveCategoryModal from "./EditLeaveCategoryModal";
import DeleteModal from "@/components/common/DeleteModal";
import TableControls from "@/components/elements/SharedInputs/TableControls";

interface LeaveCategoryTableProps {
  data: ILeaveCategory[];
  refetch: () => void;
  adminLeaveJourneyUX?: boolean;
}

const headCells = [
  { id: "name", numeric: false, disablePadding: false, label: "Name" },
  { id: "days_per_year", numeric: true, disablePadding: false, label: "Days/Year" },
  { id: "monthly_limit", numeric: true, disablePadding: false, label: "Monthly Limit" },
  { id: "is_paid", numeric: false, disablePadding: false, label: "Paid" },
  { id: "requires_documentation", numeric: false, disablePadding: false, label: "Req. Docs" },
  { id: "is_active", numeric: false, disablePadding: false, label: "Status" },
];

const LeaveCategoryTable = ({ data, refetch, adminLeaveJourneyUX = false }: LeaveCategoryTableProps) => {
  const [modalOpen, setModalOpen] = useState(false);
  const [editData, setEditData] = useState<ILeaveCategory | null>(null);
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
    handleRequestSort,
    handleClick,
    handleChangePage,
    handleChangeRowsPerPage,
    handleSearchChange,
  } = useMaterialTableHook<ILeaveCategory | any>(
    memoizedData,
    10,
    adminLeaveJourneyUX ? { orderBy: "name", order: "asc" } : null,
  );

  const handleDeleteCategory = async (id: number) => {
    try {
      const result = await apiService.delete(`/tenant/leave-categories/${id}`);
      if (result.success) {
        toast.success("Leave category deleted successfully");
        refetch();
        setModalDeleteOpen(false);
      }
    } catch (error: any) {
      console.error("Delete failed:", error);
      toast.error(error?.message || "Failed to delete leave category");
    }
  };

  return (
    <>
      <div className="col-span-12">
        <div className="card__wrapper">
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
                  <Table
                    aria-labelledby="tableTitle"
                    className="whitespace-nowrap"
                  >
                    <TableHead>
                      <TableRow className="table__title">
                        {headCells.map((headCell) => (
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
                        <TableCell className="table__title">Action</TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody className="table__body">
                      {paginatedRows.map((row, index) => {
                        const statusKey = row?.is_active ? "Active" : "Inactive";
                        const stausClass = getTableStatusClass(statusKey);
                        return (
                          <TableRow
                            key={index}
                            selected={selected.includes(index)}
                            onClick={() => handleClick(index)}
                          >
                            <TableCell className="table__loan-amount">
                              <span className="text-heading font-bold">{row?.name}</span> <br/>
                              <span className="text-sm">{row?.description}</span>
                            </TableCell>
                            <TableCell className="table__loan-created">
                              {row?.days_per_year}
                            </TableCell>
                            <TableCell className="table__loan-created">
                              {row?.monthly_limit != null ? `${row.monthly_limit}/month` : "—"}
                            </TableCell>
                            <TableCell className="table__loan-created">
                              {row?.is_paid ? "Yes" : "No"}
                            </TableCell>
                            <TableCell className="table__loan-created">
                              {row?.requires_documentation ? "Yes" : "No"}
                            </TableCell>

                            <TableCell className="table__delivery">
                              <span className={`bd-badge ${stausClass}`}>
                                {statusKey}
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
        <EditLeaveCategoryModal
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
          handleDeleteFunc={handleDeleteCategory}
          deleteId={deleteId}
        />
      )}
    </>
  );
};

export default LeaveCategoryTable;
