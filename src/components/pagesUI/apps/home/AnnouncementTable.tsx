"use client";
import React, { useState, useEffect, useCallback, useMemo } from "react";
import Box from "@mui/material/Box";
import useMediaQuery from "@mui/material/useMediaQuery";
import { useTheme } from "@mui/material/styles";
import Button from "@mui/material/Button";
import Dialog from "@mui/material/Dialog";
import DialogActions from "@mui/material/DialogActions";
import DialogContent from "@mui/material/DialogContent";
import DialogTitle from "@mui/material/DialogTitle";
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
import TableControls from "@/components/elements/SharedInputs/TableControls";
import { IAnnouncement } from "@/interface/table.interface";
import { apiService } from "@/services/apiService";
import { ANNOUNCEMENT_PREVIEW_WORDS, truncateWords } from "@/lib/truncateWords";
import { AnnouncementContentBody } from "@/components/common/AnnouncementContentBody";
import { renderPlainTextWithLinks, stripHtmlToPlain } from "@/lib/linkifyAnnouncement";

const headCells = [
  {
    id: "title",
    numeric: false,
    disablePadding: false,
    label: "Title",
  },
  {
    id: "content",
    numeric: false,
    disablePadding: false,
    label: "Description",
  },
];

const cellWrapSx = {
  whiteSpace: "normal" as const,
  wordBreak: "break-word" as const,
  overflowWrap: "break-word" as const,
  verticalAlign: "top" as const,
};

/** Same floor as admin /announcement page for readable titles on small viewports */
const TITLE_COL_MIN = "10rem";

/** Below ~sm the table is at least this wide so columns stay readable; container scrolls horizontally. */
const COMPACT_TABLE_MIN_WIDTH_PX = 520;

/** Minimum width for the description column on compact (avoids crushed headers). */
const CONTENT_COL_MIN_COMPACT = "12rem";

const AnnouncementTable = () => {
  const theme = useTheme();
  /** Viewport-only; main column can be narrow while window is wide (sidebar layout). */
  const compactViewport = useMediaQuery(theme.breakpoints.down("sm"));
  /** Use for padding/density only — never for maxWidth:0 column tricks (those clip in a narrow main column). */
  const titleColWidth = compactViewport ? "26%" : "34%";
  const titleHeadBodySx = useMemo(
    () => ({ minWidth: TITLE_COL_MIN, width: titleColWidth }),
    [titleColWidth],
  );
  const contentCellSx = useMemo(
    () => ({
      ...cellWrapSx,
      minWidth: CONTENT_COL_MIN_COMPACT,
    }),
    [],
  );
  const [apiData, setApiData] = useState<IAnnouncement[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [detailRow, setDetailRow] = useState<IAnnouncement | null>(null);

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
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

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

  return (
    <>
      <div className="card__wrapper min-w-0">
        <div className="mb-4 border-b border-borderLightest pb-3 dark:border-white/10">
          <h5 className="card__heading-title mb-1 break-words">Announcements</h5>
          <p className="mb-0 text-xs text-muted break-words">
            Descriptions show the first {ANNOUNCEMENT_PREVIEW_WORDS} words. Click a row to read the full announcement.
          </p>
        </div>
        <div className="manaz-common-mat-list w-full min-w-0 table__wrapper announcement-home-table">
          <TableControls
            rowsPerPage={rowsPerPage}
            searchQuery={searchQuery}
            handleChangeRowsPerPage={handleChangeRowsPerPage}
            handleSearchChange={handleSearchChange}
            searchPlaceholder="Search title or description…"
          />
          <Box
            sx={{
              width: "100%",
              minWidth: 0,
              maxWidth: "100%",
              overflowX: "auto",
              WebkitOverflowScrolling: "touch",
              overscrollBehaviorX: "contain",
            }}
          >
            <Paper
              sx={{
                width: "100%",
                maxWidth: "100%",
                minWidth: 0,
                mb: 2,
              }}
            >
              <TableContainer
                className="table mb-[20px] hover multiple_tables w-full announcement-home-mat-table"
                sx={{
                  width: "100%",
                  minWidth: 0,
                  maxWidth: "100%",
                  overflow: "visible",
                }}
              >
                <Table
                  aria-labelledby="tableTitle"
                  size="medium"
                  sx={{
                    tableLayout: "fixed",
                    width: "100%",
                    minWidth: COMPACT_TABLE_MIN_WIDTH_PX,
                    "& .MuiTableCell-root": {
                      whiteSpace: "normal",
                      wordBreak: "break-word",
                      overflowWrap: "break-word",
                    },
                  }}
                >
                  <colgroup>
                    <col style={{ width: titleColWidth }} />
                    <col style={{ width: compactViewport ? "74%" : "66%" }} />
                  </colgroup>
                  <TableHead>
                    <TableRow className="table__title">
                      {headCells.map((headCell) => (
                        <TableCell
                          className="table__title"
                          key={headCell.id}
                          sortDirection={
                            orderBy === headCell.id ? order : false
                          }
                          sx={{
                            ...cellWrapSx,
                            ...(headCell.id === "title" ? titleHeadBodySx : {}),
                            ...(headCell.id === "content"
                              ? { minWidth: CONTENT_COL_MIN_COMPACT }
                              : {}),
                            fontWeight: 600,
                          }}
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
                        <TableCell colSpan={headCells.length} className="text-center">
                          Loading...
                        </TableCell>
                      </TableRow>
                    ) : paginatedRows.length > 0 ? (
                      paginatedRows.map((row, index) => (
                        <TableRow
                          key={row?.id ?? index}
                          hover
                          onClick={() => setDetailRow(row)}
                          onKeyDown={(e) => {
                            if (e.key === "Enter" || e.key === " ") {
                              e.preventDefault();
                              setDetailRow(row);
                            }
                          }}
                          tabIndex={0}
                          role="button"
                          aria-label={`View announcement: ${row?.title || "Untitled"}`}
                          sx={{ cursor: "pointer" }}
                        >
                          <TableCell
                            className="table__designation"
                            sx={{ ...cellWrapSx, ...titleHeadBodySx }}
                          >
                            <span className="font-medium text-body dark:text-body-dark capitalize">
                              {truncateWords(
                                stripHtmlToPlain(row?.title),
                                ANNOUNCEMENT_PREVIEW_WORDS,
                              )}
                            </span>
                          </TableCell>
                          <TableCell className="table__department" sx={contentCellSx}>
                            {renderPlainTextWithLinks(
                              truncateWords(
                                stripHtmlToPlain(row?.content),
                                ANNOUNCEMENT_PREVIEW_WORDS,
                              ),
                            )}
                          </TableCell>
                        </TableRow>
                      ))
                    ) : (
                      <TableRow>
                        <TableCell colSpan={headCells.length} className="text-center">
                          No data found
                        </TableCell>
                      </TableRow>
                    )}
                  </TableBody>
                </Table>
              </TableContainer>
            </Paper>
          </Box>
          <Box className="table-search-box mt-[30px]" sx={{ p: 2, flexWrap: "wrap", gap: 2 }}>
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

      <Dialog
        open={!!detailRow}
        onClose={() => setDetailRow(null)}
        fullWidth
        maxWidth="md"
        scroll="paper"
        aria-labelledby="announcement-detail-title"
      >
        <DialogTitle id="announcement-detail-title" className="break-words pr-10 capitalize">
          {detailRow?.title || "Announcement"}
        </DialogTitle>
        <DialogContent dividers className="min-w-0">
          {detailRow?.content ? (
            <AnnouncementContentBody content={detailRow.content} />
          ) : (
            <Box className="text-body dark:text-body-dark" sx={{ typography: "body1" }}>
              —
            </Box>
          )}
        </DialogContent>
        <DialogActions className="px-4 pb-3">
          <Button variant="contained" onClick={() => setDetailRow(null)} color="primary">
            Close
          </Button>
        </DialogActions>
      </Dialog>
    </>
  );
};

export default AnnouncementTable;
