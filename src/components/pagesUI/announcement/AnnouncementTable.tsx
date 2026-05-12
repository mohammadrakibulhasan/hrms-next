"use client";
import React, { useState, useEffect, useCallback, useMemo } from "react";
import Box from "@mui/material/Box";
import useMediaQuery from "@mui/material/useMediaQuery";
import { useTheme } from "@mui/material/styles";
import Table from "@mui/material/Table";
import TableBody from "@mui/material/TableBody";
import TableCell from "@mui/material/TableCell";
import TableContainer from "@mui/material/TableContainer";
import TableHead from "@mui/material/TableHead";
import Pagination from "@mui/material/Pagination";
import TableRow from "@mui/material/TableRow";
import TableSortLabel from "@mui/material/TableSortLabel";
import Paper from "@mui/material/Paper";
import Dialog from "@mui/material/Dialog";
import DialogTitle from "@mui/material/DialogTitle";
import DialogContent from "@mui/material/DialogContent";
import DialogActions from "@mui/material/DialogActions";
import Button from "@mui/material/Button";
import Switch from "@mui/material/Switch";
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
import { ANNOUNCEMENT_ADMIN_LIST_WORDS, truncateWords } from "@/lib/truncateWords";
import { AnnouncementContentBody } from "@/components/common/AnnouncementContentBody";
import { renderPlainTextWithLinks, stripHtmlToPlain } from "@/lib/linkifyAnnouncement";
import { PERMISSIONS } from "@/lib/accessControl";
import {
  FEATURE_SLOTS_FULL_MESSAGE,
  getNextAvailableFeatureOrder,
} from "@/lib/announcementFeatureOrder";

const announcementCellWrap = {
  whiteSpace: "normal" as const,
  wordBreak: "break-word" as const,
  overflowWrap: "break-word" as const,
  verticalAlign: "top" as const,
};

/** Keeps header labels and title previews readable on narrow viewports (see table-layout + maxWidth:0 on content col). */
const TITLE_COL_MIN = "10rem";

/** Below ~sm the table is at least this wide so columns stay readable; container scrolls horizontally. */
const COMPACT_TABLE_MIN_WIDTH_PX = 520;

/** Minimum width for the preview column on compact (avoids one-letter-per-line headers). */
const CONTENT_COL_MIN_COMPACT = "12rem";

function featureColumnSx(compact: boolean) {
  const w = "5.75rem";
  return {
    width: w,
    minWidth: w,
    maxWidth: w,
    flexShrink: 0,
    boxSizing: "border-box" as const,
    verticalAlign: "middle" as const,
    paddingLeft: compact ? "0.25rem" : "0.5rem",
    paddingRight: compact ? "0.25rem" : "0.5rem",
  };
}

function actionColumnSx(compact: boolean) {
  const w = "7rem";
  return {
    width: w,
    minWidth: w,
    maxWidth: w,
    flexShrink: 0,
    boxSizing: "border-box" as const,
    verticalAlign: "top" as const,
    paddingLeft: compact ? "0.25rem" : "0.5rem",
    paddingRight: compact ? "0.25rem" : "0.5rem",
  };
}

const AnnouncementTable = ({ refreshKey }: { refreshKey: number }) => {
  const theme = useTheme();
  const compactTable = useMediaQuery(theme.breakpoints.down("sm"));
  const actionColSx = useMemo(() => actionColumnSx(compactTable), [compactTable]);
  const featureColSx = useMemo(() => featureColumnSx(compactTable), [compactTable]);
  const titleColWidth = compactTable ? "26%" : "22%";
  const titleHeadBodySx = useMemo(
    () =>
      compactTable
        ? { minWidth: TITLE_COL_MIN, maxWidth: "42%", width: "auto" as const }
        : { minWidth: TITLE_COL_MIN },
    [compactTable],
  );
  const contentCellSx = useMemo(
    () =>
      compactTable
        ? { ...announcementCellWrap, minWidth: CONTENT_COL_MIN_COMPACT }
        : {
            ...announcementCellWrap,
            minWidth: 0,
            maxWidth: 0,
            width: "100%" as const,
          },
    [compactTable],
  );

  const [modalOpen, setModalOpen] = useState<boolean>(false);
  const [editData, setEditData] = useState<IAnnouncement | null>(null);
  const [modalDeleteOpen, setModalDeleteOpen] = useState(false);
  const [deleteId, setDeleteId] = useState<number | string>(0);
  const [apiData, setApiData] = useState<IAnnouncement[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [viewerRow, setViewerRow] = useState<IAnnouncement | null>(null);
  const [togglingFeatureId, setTogglingFeatureId] = useState<number | string | null>(null);

  const { checkPermission } = usePermission();

  const canEditAnnouncement = checkPermission("edit announcements");
  const canDeleteAnnouncement = checkPermission("delete announcements");
  const canFeatureAnnouncements = checkPermission(PERMISSIONS.FEATURE_ANNOUNCEMENTS);

  // console.log(canEditAnnouncement, canDeleteAnnouncement);

  const fetchData = useCallback(async () => {
    try {
      setLoading(true);
      const response = await apiService.get("/tenant/announcements");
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
    page,
    rowsPerPage,
    searchQuery,
    paginatedRows,
    filteredRows,
    handleRequestSort,
    handleChangePage,
    handleChangeRowsPerPage,
    handleSearchChange,
  } = useMaterialTableHook<IAnnouncement | any>(apiData, 10);

  const showFeatureCol = canFeatureAnnouncements;
  const showActionCol = canEditAnnouncement || canDeleteAnnouncement;
  const tableColSpan =
    announcementHeadCells.length + (showFeatureCol ? 1 : 0) + (showActionCol ? 1 : 0);

  const handleQuickFeatureToggle = async (
    row: IAnnouncement,
    checked: boolean,
    e: React.ChangeEvent<HTMLInputElement>,
  ) => {
    e.stopPropagation();
    const id = row.id;
    if (id === undefined || id === null) return;

    const title = row.title ?? "";
    const content = row.content ?? "";

    if (!checked) {
      setTogglingFeatureId(id);
      try {
        const res = await apiService.put(`/tenant/announcements/${id}`, {
          title,
          content,
          is_featured: false,
          feature_order: null,
        });
        if (res.success) {
          toast.success(res?.message || "Removed from dashboard features");
          fetchData();
        } else {
          toast.error(res?.message || "Failed to update");
        }
      } catch (err: unknown) {
        const message = err instanceof Error ? err.message : "Failed to update";
        toast.error(message);
      } finally {
        setTogglingFeatureId(null);
      }
      return;
    }

    const next = getNextAvailableFeatureOrder(apiData, id);
    if (next === null) {
      toast.warning(FEATURE_SLOTS_FULL_MESSAGE);
      return;
    }

    setTogglingFeatureId(id);
    try {
      const res = await apiService.put(`/tenant/announcements/${id}`, {
        title,
        content,
        is_featured: true,
        feature_order: next,
      });
      if (res.success) {
        toast.success(res?.message || "Featured on dashboard");
        fetchData();
      } else {
        toast.error(res?.message || "Failed to update");
      }
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : "Failed to update";
      toast.error(message);
    } finally {
      setTogglingFeatureId(null);
    }
  };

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
      <div className="col-span-12 min-w-0">
        <div className="card__wrapper min-w-0">
          <div className="manaz-common-mat-list w-full min-w-0 table__wrapper table-responsive mat-list-without-checkbox">
            <TableControls
              rowsPerPage={rowsPerPage}
              searchQuery={searchQuery}
              handleChangeRowsPerPage={handleChangeRowsPerPage}
              handleSearchChange={handleSearchChange}
              searchPlaceholder="Search title or description…"
            />
            <Box sx={{ width: "100%", minWidth: 0, maxWidth: "100%" }} className="table-responsive">
              <Paper sx={{ width: "100%", maxWidth: "100%", mb: 2 }}>
                <TableContainer
                  className="table mb-[20px] hover multiple_tables w-full announcement-admin-mat-table"
                  sx={{
                    maxWidth: "100%",
                    overflowX: "auto",
                    WebkitOverflowScrolling: "touch",
                  }}
                >
                  <Table
                    aria-labelledby="tableTitle"
                    sx={{
                      // `auto` on small screens works better with a min-width title column; `fixed` + content maxWidth:0 was crushing col 1.
                      tableLayout: compactTable ? "auto" : "fixed",
                      width: "100%",
                      minWidth: compactTable ? COMPACT_TABLE_MIN_WIDTH_PX : 0,
                      "& .MuiTableCell-root": {
                        whiteSpace: "normal",
                        wordBreak: "break-word",
                        overflowWrap: "break-word",
                      },
                    }}
                  >
                    <colgroup>
                      <col
                        style={{
                          width: compactTable ? TITLE_COL_MIN : titleColWidth,
                        }}
                      />
                      <col />
                      {showFeatureCol ? <col style={{ width: "5.75rem" }} /> : null}
                      {showActionCol ? <col style={{ width: "7rem" }} /> : null}
                    </colgroup>
                    <TableHead>
                      <TableRow className="table__title">
                        {announcementHeadCells.map((headCell) => (
                          <TableCell
                            className="table__title"
                            key={headCell.id}
                            sortDirection={
                              orderBy === headCell.id ? order : false
                            }
                            sx={{
                              ...announcementCellWrap,
                              ...(headCell.id === "title" ? titleHeadBodySx : {}),
                              ...(headCell.id === "content" && compactTable
                                ? { minWidth: CONTENT_COL_MIN_COMPACT }
                                : {}),
                              textAlign: "center",
                            }}
                          >
                            <TableSortLabel
                              active={orderBy === headCell.id}
                              direction={
                                orderBy === headCell.id ? order : "asc"
                              }
                              onClick={() => handleRequestSort(headCell.id)}
                              sx={{
                                display: "inline-flex",
                                justifyContent: "center",
                                ...(compactTable ? {} : { width: "100%" }),
                              }}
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
                        {showFeatureCol ? (
                          <TableCell
                            className="table__title"
                            sx={{ ...featureColSx, textAlign: "center" }}
                          >
                            Feature
                          </TableCell>
                        ) : null}
                        {showActionCol ? (
                          <TableCell
                            className="table__title"
                            sx={{ ...actionColSx, textAlign: "center" }}
                          >
                            Action
                          </TableCell>
                        ) : null}
                      </TableRow>
                    </TableHead>
                    <TableBody className="table__body">
                      {loading ? (
                        <TableRow>
                          <TableCell colSpan={tableColSpan} className="text-center">
                            Loading...
                          </TableCell>
                        </TableRow>
                      ) : paginatedRows.length === 0 ? (
                        <TableRow>
                          <TableCell colSpan={tableColSpan} className="text-center">
                            No data found
                          </TableCell>
                        </TableRow>
                      ) : (
                        paginatedRows.map((row, index) => (
                          <TableRow
                            key={row.id || index}
                            hover
                            onClick={() => setViewerRow(row)}
                            sx={{ cursor: "pointer" }}
                          >
                            <TableCell
                              className="capitalize"
                              sx={{ ...announcementCellWrap, ...titleHeadBodySx }}
                            >
                              <div className="flex flex-col gap-1">
                                <span>
                                  {truncateWords(
                                    stripHtmlToPlain(row?.title),
                                    ANNOUNCEMENT_ADMIN_LIST_WORDS,
                                  )}
                                </span>
                                {row?.is_featured ? (
                                  <span className="inline-flex w-fit rounded-full bg-primary/15 px-2 py-0.5 text-[11px] font-semibold text-primary">
                                    Featured{row?.feature_order ? ` #${row.feature_order}` : ""}
                                  </span>
                                ) : null}
                              </div>
                            </TableCell>
                            <TableCell sx={contentCellSx}>
                              {renderPlainTextWithLinks(
                                truncateWords(
                                  stripHtmlToPlain(row?.content),
                                  ANNOUNCEMENT_ADMIN_LIST_WORDS,
                                ),
                              )}
                            </TableCell>
                            {showFeatureCol ? (
                              <TableCell
                                sx={{ ...featureColSx, textAlign: "center" }}
                                onClick={(e) => e.stopPropagation()}
                              >
                                <Switch
                                  size="small"
                                  checked={Boolean(row.is_featured)}
                                  disabled={togglingFeatureId === row.id}
                                  onChange={(e, checked) =>
                                    void handleQuickFeatureToggle(row, checked, e)
                                  }
                                  inputProps={{
                                    "aria-label": "Feature on dashboard",
                                  }}
                                />
                              </TableCell>
                            ) : null}
                            {showActionCol ? (
                              <TableCell className="table__icon-box" sx={actionColSx}>
                                <div className="flex items-center justify-start gap-1 sm:gap-[10px]">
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
                                      type="button"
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
                            ) : null}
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
          announcementsForFeatures={apiData}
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

      <Dialog
        open={!!viewerRow}
        onClose={() => setViewerRow(null)}
        fullWidth
        maxWidth="md"
        scroll="paper"
        aria-labelledby="announcement-viewer-title"
      >
        <DialogTitle
          id="announcement-viewer-title"
          className="break-words pr-10 capitalize"
          sx={{ textAlign: "center", width: "100%" }}
        >
          {stripHtmlToPlain(viewerRow?.title) || viewerRow?.title || "Announcement"}
        </DialogTitle>
        <DialogContent dividers className="min-w-0">
          <AnnouncementContentBody content={viewerRow?.content || ""} />
        </DialogContent>
        <DialogActions className="px-4 pb-3">
          <Button variant="contained" color="primary" onClick={() => setViewerRow(null)}>
            Close
          </Button>
          {canEditAnnouncement && viewerRow ? (
            <Button
              variant="outlined"
              onClick={() => {
                setEditData(viewerRow);
                setModalOpen(true);
                setViewerRow(null);
              }}
            >
              Edit
            </Button>
          ) : null}
        </DialogActions>
      </Dialog>
    </>
  );
};

export default AnnouncementTable;
