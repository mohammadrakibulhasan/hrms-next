import React from "react";
import Box from "@mui/material/Box";
import Select from "@mui/material/Select";
import MenuItem from "@mui/material/MenuItem";
import TextField from "@mui/material/TextField";
import Stack from "@mui/material/Stack";
import useGlobalContext from "@/hooks/use-context";

interface TableControlsProps {
  rowsPerPage: number;
  searchQuery: string;
  handleChangeRowsPerPage: (value: number) => void;
  handleSearchChange: (query: string) => void;
  rowsPerPageOptions?: number[];
  searchPlaceholder?: string;
  /** Renders after Search, immediately before `endAdornment` (e.g. date filters left of Export). */
  beforeExport?: React.ReactNode;
  /** Renders after the search field in the same flex row (e.g. Export) so controls share one baseline. */
  endAdornment?: React.ReactNode;
}

const TableControls: React.FC<TableControlsProps> = ({
  rowsPerPage,
  searchQuery,
  handleChangeRowsPerPage,
  handleSearchChange,
  rowsPerPageOptions = [5, 10, 15, 20, 25, 50, 100],
  searchPlaceholder,
  beforeExport,
  endAdornment,
}) => {
  const { theme: appTheme } = useGlobalContext();
  const isDarkUi = appTheme === "dark";
  const labelColor = isDarkUi ? "#e2e8f0" : undefined;

  return (
    <Box
      className="table-controls-toolbar mb-4 sm:mb-[30px]"
      sx={{
        // Grid: column 1 = "Show entries" (auto width), column 2 = search+export (remaining space, min 0).
        // Prevents flex overlap when the main area is narrower than the viewport (e.g. beside sidebar).
        display: "grid",
        gridTemplateColumns: {
          xs: "minmax(0, 1fr)",
          sm: "auto minmax(0, 1fr)",
        },
        columnGap: { xs: 0, sm: 2 },
        rowGap: 1.5,
        // Center both columns on one row (avoid stretched cells with top-aligned left vs centered right)
        alignItems: "center",
        width: "100%",
        minWidth: 0,
        px: { xs: 0, sm: 2 },
        py: { xs: 1, sm: 0 },
        color: labelColor,
      }}
    >
      {/* One line: Show [n] entries — never wrap mid-phrase */}
      <Stack
        direction="row"
        alignItems="center"
        spacing={1}
        useFlexGap
        sx={{
          flexWrap: "nowrap",
          whiteSpace: "nowrap",
          width: "fit-content",
          maxWidth: "100%",
          minWidth: 0,
          alignSelf: "center",
          justifySelf: "start",
          minHeight: 40,
        }}
      >
        <Box
          component="span"
          sx={{ fontSize: "0.875rem", color: labelColor ?? "inherit", flexShrink: 0 }}
        >
          Show
        </Box>
        <Select
          value={rowsPerPage}
          onChange={(e) => handleChangeRowsPerPage(+e.target.value)}
          size="small"
          sx={{
            width: { xs: 76, sm: 100 },
            minWidth: 72,
            flexShrink: 0,
            "& .MuiOutlinedInput-root": {
              display: "flex",
              alignItems: "center",
              minHeight: 40,
              boxSizing: "border-box",
            },
          }}
          className="manaz-table-row-per-page"
        >
          {rowsPerPageOptions.map((option) => (
            <MenuItem key={option} value={option} className="menu-item">
              {option}
            </MenuItem>
          ))}
        </Select>
        <Box
          component="span"
          sx={{ fontSize: "0.875rem", color: labelColor ?? "inherit", flexShrink: 0 }}
        >
          entries
        </Box>
      </Stack>

      <Stack
        direction={{ xs: "column", sm: "row" }}
        alignItems={{ xs: "stretch", sm: "center" }}
        spacing={1}
        useFlexGap
        sx={{
          gridColumn: { xs: "1 / -1" },
          alignSelf: "center",
          justifySelf: { xs: "stretch", sm: "end" },
          justifyContent: { xs: "stretch", sm: "flex-end" },
          minWidth: 0,
          width: "100%",
          maxWidth: "100%",
          flexWrap: { sm: "wrap" },
          minHeight: 40,
        }}
      >
        <Stack
          direction="row"
          alignItems="center"
          spacing={1}
          useFlexGap
          sx={{
            flex: { sm: "1 1 auto" },
            minWidth: 0,
            maxWidth: "100%",
            width: { xs: "100%", sm: "auto" },
            justifyContent: { sm: "flex-end" },
          }}
        >
          <Box
            component="label"
            htmlFor="outlined-search"
            sx={{
              fontSize: "0.875rem",
              lineHeight: 1,
              flexShrink: 0,
              cursor: "text",
              color: labelColor ?? "inherit",
              display: "flex",
              alignItems: "center",
              alignSelf: "center",
            }}
          >
            Search:
          </Box>
          <TextField
            id="outlined-search"
            type="search"
            value={searchQuery}
            onChange={(e) => handleSearchChange(e.target.value)}
            size="small"
            className="manaz-table-search-input"
            placeholder={searchPlaceholder}
            sx={{
              flex: { xs: 1, sm: "1 1 auto" },
              minWidth: 0,
              maxWidth: { sm: 360 },
              width: { xs: "100%", sm: "auto" },
              "& .MuiInputBase-root": {
                width: "100%",
                alignItems: "center",
                minHeight: 40,
              },
              "& .MuiInputBase-input": isDarkUi
                ? { color: "#f1f5f9" }
                : undefined,
            }}
          />
        </Stack>
        {beforeExport ? (
          <Box
            sx={{
              display: "flex",
              alignItems: "center",
              flexShrink: 1,
              minWidth: 0,
              width: { xs: "100%", sm: "auto" },
              maxWidth: "100%",
              alignSelf: { xs: "stretch", sm: "center" },
              justifyContent: { xs: "stretch", sm: "flex-end" },
            }}
          >
            {beforeExport}
          </Box>
        ) : null}
        {endAdornment ? (
          <Box
            sx={{
              display: "flex",
              alignItems: "center",
              flexShrink: 0,
              width: { xs: "100%", sm: "auto" },
              alignSelf: { xs: "stretch", sm: "center" },
            }}
          >
            {endAdornment}
          </Box>
        ) : null}
      </Stack>
    </Box>
  );
};

export default TableControls;
