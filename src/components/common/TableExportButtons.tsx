import React from "react";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Menu from "@mui/material/Menu";
import MenuItem from "@mui/material/MenuItem";
import FileDownloadIcon from "@mui/icons-material/FileDownload";
import TableChartIcon from "@mui/icons-material/TableChart";
import GridOnIcon from "@mui/icons-material/GridOn";

interface TableExportButtonsProps {
  onExportCSV: () => void;
  onExportExcel: () => void;
}

/** Mirrors globals.css `.export-btn-contrast` (SCSS still sets contained buttons to text-white). */
const EXPORT_BTN_SX = {
  "&&": {
    textTransform: "none" as const,
    backgroundColor: "#e2e8f0",
    color: "#0f172a !important",
    border: "1px solid #64748b",
    boxShadow: "none",
    fontWeight: 600,
    "&:hover": {
      backgroundColor: "#cbd5e1",
      color: "#020617 !important",
      borderColor: "#475569",
    },
    "& .MuiButton-startIcon": {
      color: "#0f172a !important",
    },
    "& .MuiSvgIcon-root": {
      color: "#0f172a !important",
    },
  },
};

const TableExportButtons: React.FC<TableExportButtonsProps> = ({
  onExportCSV,
  onExportExcel,
}) => {
  const [anchorEl, setAnchorEl] = React.useState<null | HTMLElement>(null);
  const open = Boolean(anchorEl);

  const handleClick = (event: React.MouseEvent<HTMLButtonElement>) => {
    setAnchorEl(event.currentTarget);
  };

  const handleClose = () => {
    setAnchorEl(null);
  };

  return (
    <Box
      sx={{
        display: "flex",
        alignItems: "center",
        gap: 1,
        width: { xs: "100%", sm: "auto" },
        flexShrink: 0,
        justifyContent: { xs: "stretch", sm: "flex-start" },
        "& .MuiButton-root": {
          width: { xs: "100%", sm: "auto" },
          minHeight: 40,
          boxSizing: "border-box",
        },
      }}
    >
      <Button
        className="export-btn-contrast"
        variant="contained"
        size="small"
        disableElevation
        onClick={handleClick}
        startIcon={<FileDownloadIcon />}
        aria-haspopup="true"
        aria-expanded={open ? "true" : undefined}
        sx={EXPORT_BTN_SX}
      >
        Export
      </Button>
      <Menu
        anchorEl={anchorEl}
        open={open}
        onClose={handleClose}
        MenuListProps={{
          "aria-labelledby": "export-button",
        }}
        PaperProps={{
          sx: {
            bgcolor: "#f8fafc",
            color: "#0f172a",
            border: "1px solid rgba(15,23,42,0.12)",
            "& .MuiMenuItem-root": { color: "#0f172a", fontSize: "0.875rem" },
            "& .MuiSvgIcon-root": { color: "#334155" },
          },
        }}
      >
        <MenuItem
          onClick={() => {
            onExportCSV();
            handleClose();
          }}
        >
          <TableChartIcon fontSize="small" style={{ marginRight: 8 }} /> CSV
        </MenuItem>
        <MenuItem
          onClick={() => {
            onExportExcel();
            handleClose();
          }}
        >
          <GridOnIcon fontSize="small" style={{ marginRight: 8 }} /> Excel
        </MenuItem>
      </Menu>
    </Box>
  );
};

export default TableExportButtons;
