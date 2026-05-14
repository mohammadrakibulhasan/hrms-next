"use client";

import Link from "next/link";
import React, { useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import { apiService } from "@/services/apiService";
import { formatAmountDisplay } from "@/lib/formatAmountDisplay";
import TableControls from "@/components/elements/SharedInputs/TableControls";
import Box from "@mui/material/Box";
import Pagination from "@mui/material/Pagination";
import SdeCategoryModal from "./SdeCategoryModal";

type Category = { id: number; name: string; limit_amount?: string | null; is_active: boolean };

const SdeCategoriesMainArea = () => {
  const [rows, setRows] = useState<Category[]>([]);
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [createOpen, setCreateOpen] = useState(false);
  const [editCategory, setEditCategory] = useState<Category | null>(null);

  const load = async () => {
    try {
      const res = await apiService.get("/tenant/sde/categories");
      setRows(res?.data ?? []);
    } catch (error: any) {
      toast.error(error?.message || "Failed to load categories");
    }
  };

  useEffect(() => {
    void load();
  }, []);

  const filteredRows = useMemo(() => {
    const key = search.trim().toLowerCase();
    if (!key) return rows;
    return rows.filter((row) => `${row.name} ${row.limit_amount || ""}`.toLowerCase().includes(key));
  }, [rows, search]);

  const paginatedRows = useMemo(() => {
    const start = (page - 1) * rowsPerPage;
    return filteredRows.slice(start, start + rowsPerPage);
  }, [filteredRows, page, rowsPerPage]);

  return (
    <div className="app__slide-wrapper text-black dark:text-white">
      <div className="breadcrumb__wrapper mb-[25px]">
        <nav><ol className="breadcrumb flex items-center mb-0"><li className="breadcrumb-item"><Link href="/">Home</Link></li><li className="breadcrumb-item active">SDE Categories</li></ol></nav>
      </div>
      <div className="card__wrapper mb-4">
        <div className="flex items-center justify-between gap-3">
          <div>
            <h5 className="card__heading-title mb-1">Category Management</h5>
            <p className="text-xs text-black dark:text-white">Create and edit categories from modal forms.</p>
          </div>
          <button className="btn btn-primary" type="button" onClick={() => setCreateOpen(true)}>Create category</button>
        </div>
      </div>
      <div className="card__wrapper">
        <h5 className="card__heading-title mb-3">Configured Categories</h5>
        <div className="manaz-common-mat-list w-full table__wrapper table-responsive mat-list-without-checkbox">
          <TableControls
            rowsPerPage={rowsPerPage}
            searchQuery={search}
            handleChangeRowsPerPage={(val) => {
              setRowsPerPage(Number(val));
              setPage(1);
            }}
            handleSearchChange={(query) => {
              setSearch(query);
              setPage(1);
            }}
            searchPlaceholder="Search categories..."
          />
        </div>
        <div className="table-responsive">
          <table className="table mb-[20px] hover multiple_tables w-full">
            <thead><tr><th>Name</th><th>Limit</th><th>Active</th><th>Action</th></tr></thead>
            <tbody>
              {paginatedRows.map((r) => (
                <tr key={r.id}>
                  <td>{r.name}</td>
                  <td>{r.limit_amount != null && String(r.limit_amount).trim() !== "" ? formatAmountDisplay(r.limit_amount) : "—"}</td>
                  <td>
                    <span className={`rounded-full px-2 py-1 text-xs font-medium ${r.is_active ? "bg-success/15 text-success" : "bg-danger/15 text-danger"}`}>
                      {r.is_active ? "Yes" : "No"}
                    </span>
                  </td>
                  <td>
                    <button type="button" className="btn btn-sm btn-outline-primary" onClick={() => setEditCategory(r)}>
                      Edit
                    </button>
                  </td>
                </tr>
              ))}
              {!paginatedRows.length && <tr><td colSpan={4}>No categories found.</td></tr>}
            </tbody>
          </table>
        </div>
        <Box className="table-search-box mt-[30px]" sx={{ p: 2 }}>
          <Box>
            {`Showing ${filteredRows.length ? (page - 1) * rowsPerPage + 1 : 0} to ${Math.min(page * rowsPerPage, filteredRows.length)} of ${filteredRows.length} entries`}
          </Box>
          <Pagination
            count={Math.max(1, Math.ceil(filteredRows.length / rowsPerPage))}
            page={page}
            onChange={(_, val) => setPage(val)}
            variant="outlined"
            shape="rounded"
            className="manaz-pagination-button"
          />
        </Box>
      </div>
      <SdeCategoryModal open={createOpen} onClose={() => setCreateOpen(false)} onSaved={load} />
      <SdeCategoryModal open={Boolean(editCategory)} onClose={() => setEditCategory(null)} onSaved={load} editCategory={editCategory} />
    </div>
  );
};

export default SdeCategoriesMainArea;
