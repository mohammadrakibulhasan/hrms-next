"use client";

import React from "react";
import {
  Dialog,
  DialogTitle,
  DialogContent,
  IconButton,
  Link as MuiLink,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Typography,
} from "@mui/material";
import { useTheme } from "@mui/material/styles";
import NextLink from "next/link";
import useGlobalContext from "@/hooks/use-context";

export type AttendanceSummaryDetailKind =
  | "present"
  | "checked_in"
  | "absent"
  | "holiday"
  | "late"
  | "wfh"
  | "half_day"
  | "leave";

const TITLES: Record<AttendanceSummaryDetailKind, string> = {
  present: "Present (on time)",
  checked_in: "Total present (on time, late, WFH, half day)",
  absent: "Absent",
  holiday: "On company holiday",
  late: "Late employees",
  wfh: "Work from home",
  half_day: "Half day",
  leave: "On leave",
};

export interface AttendanceSummaryDetailRow {
  id?: number;
  name: string;
  employeeId?: string | null;
  email?: string | null;
  department?: string | null;
  checkIn?: string | null;
  checkOut?: string | null;
  /** Calendar dates in the report month when this status applied */
  datesLabel: string;
  statusLabel: string;
}

interface AttendanceSummaryDetailModalProps {
  open: boolean;
  onClose: () => void;
  kind: AttendanceSummaryDetailKind | null;
  dateLabel: string;
  rows: AttendanceSummaryDetailRow[];
}

const AttendanceSummaryDetailModal = ({
  open,
  onClose,
  kind,
  dateLabel,
  rows,
}: AttendanceSummaryDetailModalProps) => {
  const muiTheme = useTheme();
  const { theme: appTheme } = useGlobalContext();
  /** App uses Tailwind `dark` via context; MUI `palette.mode` is often still "light", so prefer this for contrast. */
  const isDarkUi = appTheme === "dark";
  const title = kind ? TITLES[kind] : "Details";

  const profileLinkSx = {
    fontWeight: 600,
    textDecoration: "underline",
    textDecorationColor: isDarkUi ? "rgba(147, 197, 253, 0.55)" : "rgba(37, 99, 235, 0.45)",
    textUnderlineOffset: "3px",
    color: isDarkUi ? "#93c5fd" : muiTheme.palette.primary.main,
    "&:hover": {
      color: isDarkUi ? "#e0f2fe" : muiTheme.palette.primary.dark,
      textDecorationColor: isDarkUi ? "rgba(224, 242, 254, 0.85)" : "rgba(37, 99, 235, 0.7)",
    },
  };

  const tableCellSx = {
    color: isDarkUi ? "rgba(248, 250, 252, 0.92)" : "text.primary",
    borderColor: isDarkUi ? "rgba(148, 163, 184, 0.22)" : "divider",
  };

  return (
    <Dialog
      open={open}
      onClose={onClose}
      maxWidth="lg"
      fullWidth
      scroll="paper"
      PaperProps={{
        sx: {
          bgcolor: isDarkUi ? "#1e293b" : "background.paper",
          backgroundImage: "none",
          color: isDarkUi ? "rgba(248, 250, 252, 0.92)" : "text.primary",
        },
      }}
    >
      <DialogTitle
        sx={{
          display: "flex",
          alignItems: "flex-start",
          justifyContent: "space-between",
          gap: 2,
          pr: 1,
        }}
      >
        <div>
          <Typography
            variant="h6"
            component="span"
            className="block"
            sx={{ color: isDarkUi ? "#f8fafc" : "text.primary" }}
          >
            {title}
          </Typography>
          <Typography
            variant="body2"
            className="mt-1"
            sx={{ color: isDarkUi ? "rgba(226, 232, 240, 0.75)" : "text.secondary" }}
          >
            {dateLabel}
          </Typography>
        </div>
        <IconButton
          aria-label="Close"
          onClick={onClose}
          size="small"
          sx={{
            color: isDarkUi ? "rgba(226, 232, 240, 0.7)" : "text.secondary",
            "&:hover": {
              color: isDarkUi ? "#f8fafc" : "text.primary",
              bgcolor: isDarkUi ? "rgba(255,255,255,0.08)" : "action.hover",
            },
          }}
        >
          <i className="fa-solid fa-xmark" />
        </IconButton>
      </DialogTitle>
      <DialogContent
        dividers
        className="pt-2"
        sx={{
          borderColor: isDarkUi ? "rgba(148, 163, 184, 0.2)" : "divider",
        }}
      >
        {rows.length === 0 ? (
          <Typography
            className="py-6 text-center"
            sx={{ color: isDarkUi ? "rgba(226, 232, 240, 0.65)" : "text.secondary" }}
          >
            No employees in this category for the selected period.
          </Typography>
        ) : (
          <TableContainer>
            <Table size="small">
              <TableHead>
                <TableRow>
                  <TableCell sx={{ ...tableCellSx, fontWeight: 700 }}>Employee</TableCell>
                  <TableCell sx={{ ...tableCellSx, fontWeight: 700 }}>Employee ID</TableCell>
                  <TableCell sx={{ ...tableCellSx, fontWeight: 700 }}>Department</TableCell>
                  <TableCell sx={{ ...tableCellSx, fontWeight: 700 }}>Date(s)</TableCell>
                  <TableCell sx={{ ...tableCellSx, fontWeight: 700 }}>Check-in</TableCell>
                  <TableCell sx={{ ...tableCellSx, fontWeight: 700 }}>Check-out</TableCell>
                  <TableCell sx={{ ...tableCellSx, fontWeight: 700 }}>Status</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {rows.map((row) => (
                  <TableRow key={row.id ?? row.name} hover>
                    <TableCell sx={tableCellSx}>
                      {row.id != null ? (
                        <MuiLink
                          component={NextLink}
                          href={`/employee-profile/${row.id}`}
                          sx={profileLinkSx}
                        >
                          {row.name}
                        </MuiLink>
                      ) : (
                        row.name
                      )}
                    </TableCell>
                    <TableCell sx={tableCellSx}>{row.employeeId || "—"}</TableCell>
                    <TableCell sx={tableCellSx}>{row.department || "—"}</TableCell>
                    <TableCell sx={{ ...tableCellSx, whiteSpace: "normal", maxWidth: 280 }}>
                      {row.datesLabel || "—"}
                    </TableCell>
                    <TableCell sx={tableCellSx}>{row.checkIn || "—"}</TableCell>
                    <TableCell sx={tableCellSx}>{row.checkOut || "—"}</TableCell>
                    <TableCell sx={tableCellSx}>{row.statusLabel}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        )}
      </DialogContent>
    </Dialog>
  );
};

export default AttendanceSummaryDetailModal;
