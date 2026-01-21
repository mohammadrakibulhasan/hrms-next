import React from "react";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Menu from "@mui/material/Menu";
import MenuItem from "@mui/material/MenuItem";
import FileDownloadIcon from "@mui/icons-material/FileDownload";
import TableChartIcon from "@mui/icons-material/TableChart"; // For CSV
import GridOnIcon from "@mui/icons-material/GridOn"; // For Excel
import PictureAsPdfIcon from "@mui/icons-material/PictureAsPdf"; // For PDF

interface TableExportButtonsProps {
    onExportCSV: () => void;
    onExportExcel: () => void;
    // onExportPDF: () => void;
}

const TableExportButtons: React.FC<TableExportButtonsProps> = ({
    onExportCSV,
    onExportExcel,
    // onExportPDF,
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
        <Box sx={{ display: "flex", gap: 1 }}>
            <Button
                variant="contained"
                color="primary"
                onClick={handleClick}
                startIcon={<FileDownloadIcon />}
                sx={{
                    textTransform: "none",
                    backgroundColor: "#ffffffff",
                    "&:hover": {
                        backgroundColor: "#d8e1d9ff",
                    },
                }}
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
                {/* <MenuItem
                    onClick={() => {
                        // onExportPDF();
                        handleClose();
                    }}
                >
                    <PictureAsPdfIcon fontSize="small" style={{ marginRight: 8 }} /> PDF
                </MenuItem> */}
            </Menu>
        </Box>
    );
};

export default TableExportButtons;
