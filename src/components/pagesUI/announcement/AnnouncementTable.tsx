"use client";
import React, { useState, useEffect, useCallback } from "react";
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
import { IAnnouncement } from "@/interface/table.interface";
import { announcementHeadCells } from "@/data/table-head-cell/table-head";
import UpdateAnnouncementModal from "./UpdateAnnouncementModal";
import TableControls from "@/components/elements/SharedInputs/TableControls";
import DeleteModal from "@/components/common/DeleteModal";
import { apiService } from "@/services/apiService";
import { toast } from "sonner";
import { usePermission } from "@/hooks/usePermission";

const AnnouncementTable = ({ refreshKey }: { refreshKey: number }) => {
  const [modalOpen, setModalOpen] = useState<boolean>(false);
  const [editData, setEditData] = useState<IAnnouncement | null>(null);
  const [modalDeleteOpen, setModalDeleteOpen] = useState(false);
  const [deleteId, setDeleteId] = useState<number | string>(0);
  const [apiData, setApiData] = useState<IAnnouncement[]>([]);
  const [loading, setLoading] = useState<boolean>(true);

  const { checkPermission } = usePermission();

  const canEditAnnouncement = checkPermission("edit announcements");
  const canDeleteAnnouncement = checkPermission("delete announcements");

  // console.log(canEditAnnouncement, canDeleteAnnouncement);

  const fetchData = useCallback(async () => {
    try {
      setLoading(true);
      const response = await apiService.get("/tenant/announcements");
      console.log(response);
      if (response && Array.isArray(response.data)) {
        setApiData(response.data);
      } else if (Array.isArray(response)) {
        setApiData(response);
      } else {
        setApiData([]);
      }
    } catch (error) {
      console.error("Failed to fetch announcements:", error);
      // toast.error("Failed to fetch announcements");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData, refreshKey]);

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
  } = useMaterialTableHook<IAnnouncement | any>(apiData, 10);

  const handleDeleteApi = async () => {
    try {
      const response = await apiService.delete(`/tenant/announcements/${deleteId}`);
      if (response.success) {
        toast.success(response?.message || "Announcement deleted successfully!");
        setModalDeleteOpen(false);
        fetchData();
      } else {
        toast.error(response?.message || "Failed to delete announcement!");
      }
    } catch (error: any) {
      toast.error(error?.message || "Failed to delete announcement");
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
                        {announcementHeadCells.map((headCell) => (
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
                        {(canEditAnnouncement || canDeleteAnnouncement) && (
                          <TableCell className="table__title">Action</TableCell>
                        )}
                      </TableRow>
                    </TableHead>
                    <TableBody className="table__body">
                      {loading ? (
                        <TableRow>
                          <TableCell colSpan={4} className="text-center">
                            Loading...
                          </TableCell>
                        </TableRow>
                      ) : paginatedRows.length === 0 ? (
                        <TableRow>
                          <TableCell colSpan={4} className="text-center">
                            No data found
                          </TableCell>
                        </TableRow>
                      ) : (
                        paginatedRows.map((row, index) => (
                          <TableRow
                            key={row.id || index}
                            selected={selected.includes(index)}
                            onClick={() => handleClick(index)}
                          >
                            <TableCell>{row?.title}</TableCell>
                            <TableCell sx={{ minWidth: 250, maxWidth: 500 }}>
                              <div style={{ whiteSpace: "normal", overflowWrap: "break-word" }}>
                                {row?.content}
                              </div>
                            </TableCell>
                            <TableCell className="table__icon-box">
                                <div className="flex items-center justify-start gap-[10px]">
                              {canEditAnnouncement && (
                                  <button
                                    type="button"
                                    className="table__icon edit"
                                    onClick={(e) => {
                                    e.stopPropagation();
                                    setModalOpen(true);
                                    setEditData(row);
                                  }}
                                >
                                  <i className="fa-sharp fa-light fa-pen"></i>
                                </button>
                              )}
                              {canDeleteAnnouncement && (
                                <button
                                  className="removeBtn table__icon delete"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    setDeleteId(row.id || 0);
                                    setModalDeleteOpen(true);
                                  }}
                                >
                                  <i className="fa-regular fa-trash"></i>
                                </button>
                              )}
                              </div>
                            </TableCell>
                          </TableRow>
                        ))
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
                count={
                  Math.ceil(filteredRows.length / rowsPerPage) || 1
                }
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
        <UpdateAnnouncementModal
          open={modalOpen}
          setOpen={setModalOpen}
          editData={editData}
          refetch={fetchData}
        />
      )}

      {modalDeleteOpen && (
        <DeleteModal
          open={modalDeleteOpen}
          setOpen={setModalDeleteOpen}
          handleDeleteFunc={handleDeleteApi}
          deleteId={deleteId}
        />
      )}
    </>
  );
};

export default AnnouncementTable;
