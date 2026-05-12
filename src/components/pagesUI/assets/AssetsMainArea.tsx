"use client";

import Link from "next/link";
import React, { useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import { apiService } from "@/services/apiService";
import TableControls from "@/components/elements/SharedInputs/TableControls";
import Box from "@mui/material/Box";
import Pagination from "@mui/material/Pagination";
import AssetFormModal from "./AssetFormModal";
import DeleteModal from "@/components/common/DeleteModal";
import { useAuth } from "@/contexts/AuthContext";
import { PERMISSIONS, ROLE_NAMES } from "@/lib/accessControl";

type Asset = {
  id: number;
  asset_name: string;
  asset_type: string;
  other_asset_type?: string | null;
  asset_id?: string | null;
  asset_code?: string | null;
  location?: string | null;
  assigned_to?: number | null;
  assignee?: { id: number; name?: string | null; first_name?: string | null; last_name?: string | null } | null;
  status: string;
};

const statusClass: Record<string, string> = {
  Active: "bg-success/15 text-success",
  "Under Maintenance": "bg-warning/15 text-warning",
  Broken: "bg-danger/15 text-danger",
};

const cleanAssetName = (name?: string | null): string =>
  (name || "").replace(/\s*\(u\d+\s*seed\)\s*/i, " ").trim() || "-";
const cleanAssetCode = (code?: string | null): string =>
  (code || "").replace(/^u\d+-/i, "").trim();
const displayAssetType = (asset: Asset): string =>
  asset.asset_type === "Other" ? (asset.other_asset_type?.trim() || "Other") : asset.asset_type;

const AssetsMainArea = () => {
  const { checkRole, checkPermission } = useAuth();
  const [assets, setAssets] = useState<Asset[]>([]);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [createOpen, setCreateOpen] = useState(false);
  const [editAsset, setEditAsset] = useState<Asset | null>(null);
  const [modalDeleteOpen, setModalDeleteOpen] = useState(false);
  const [deleteAssetId, setDeleteAssetId] = useState(0);
  const [deleteAssetDetail, setDeleteAssetDetail] = useState("");

  const canDeleteAsset =
    checkRole(ROLE_NAMES.SUPER_ADMIN) ||
    checkRole(ROLE_NAMES.TENANT_ADMIN) ||
    checkPermission(PERMISSIONS.MANAGE_ASSETS);

  const confirmDeleteAsset = async (id: number) => {
    try {
      const res = await apiService.delete(`/tenant/assets/${id}`);
      if (res?.success) {
        toast.success("Asset deleted");
        setEditAsset((current) => (current?.id === id ? null : current));
        void fetchAssets();
      }
    } catch (error: any) {
      toast.error(error?.message || "Failed to delete asset");
    }
  };

  const fetchAssets = async () => {
    try {
      setLoading(true);
      const res = await apiService.get("/tenant/assets");
      setAssets(res?.data?.data?.data ?? res?.data ?? []);
    } catch (error: any) {
      toast.error(error?.message || "Failed to load assets");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void fetchAssets();
  }, []);

  const filteredAssets = useMemo(() => {
    const key = search.trim().toLowerCase();
    if (!key) return assets;
    return assets.filter((asset) =>
      [
        cleanAssetName(asset.asset_name),
        displayAssetType(asset),
        cleanAssetCode(asset.asset_id) || "",
        cleanAssetCode(asset.asset_code) || "",
        asset.location || "",
        asset.assignee?.name || `${asset.assignee?.first_name || ""} ${asset.assignee?.last_name || ""}`.trim(),
        asset.status,
      ]
        .join(" ")
        .toLowerCase()
        .includes(key)
    );
  }, [assets, search]);

  const summary = useMemo(() => {
    return filteredAssets.reduce(
      (acc, asset) => {
        acc.total += 1;
        if (asset.status === "Active") acc.active += 1;
        if (asset.status === "Under Maintenance") acc.maintenance += 1;
        if (asset.status === "Broken") acc.broken += 1;
        return acc;
      },
      { total: 0, active: 0, maintenance: 0, broken: 0 }
    );
  }, [filteredAssets]);

  const paginatedAssets = useMemo(() => {
    const start = (page - 1) * rowsPerPage;
    return filteredAssets.slice(start, start + rowsPerPage);
  }, [filteredAssets, page, rowsPerPage]);

  const normalizedEditAsset = useMemo(() => {
    if (!editAsset) return null;
    return {
      id: editAsset.id,
      asset_name: editAsset.asset_name || "",
      asset_type: editAsset.asset_type || "Other",
      other_asset_type: editAsset.other_asset_type ?? "",
      asset_code: editAsset.asset_code ?? editAsset.asset_id ?? "",
      location: editAsset.location ?? "",
      assigned_to: editAsset.assigned_to ? String(editAsset.assigned_to) : "",
      status: editAsset.status || "Active",
    };
  }, [editAsset]);

  return (
    <div className="app__slide-wrapper text-black dark:text-white">
      <div className="breadcrumb__wrapper mb-[25px]">
        <nav>
          <ol className="breadcrumb flex items-center mb-0">
            <li className="breadcrumb-item"><Link href="/">Home</Link></li>
            <li className="breadcrumb-item active">Assets</li>
          </ol>
        </nav>
      </div>

      <div className="grid grid-cols-12 gap-4 mb-4">
        <div className="card__wrapper col-span-12 md:col-span-3"><p className="text-xs text-black dark:text-white">Total assets</p><h4>{summary.total}</h4></div>
        <div className="card__wrapper col-span-12 md:col-span-3"><p className="text-xs text-black dark:text-white">Active</p><h4 className="text-success">{summary.active}</h4></div>
        <div className="card__wrapper col-span-12 md:col-span-3"><p className="text-xs text-black dark:text-white">Maintenance</p><h4 className="text-warning">{summary.maintenance}</h4></div>
        <div className="card__wrapper col-span-12 md:col-span-3"><p className="text-xs text-black dark:text-white">Broken</p><h4 className="text-danger">{summary.broken}</h4></div>
      </div>

      <div className="card__wrapper mb-4">
        <div className="flex items-center justify-between gap-3">
          <div>
            <h5 className="card__heading-title mb-1">Asset Management</h5>
            <p className="text-xs text-black dark:text-white">Create and edit assets from modal forms.</p>
          </div>
          <button type="button" className="btn btn-primary" onClick={() => setCreateOpen(true)}>Create asset</button>
        </div>
      </div>

      <div className="card__wrapper">
        <h5 className="card__heading-title mb-3">Asset Registry</h5>
        {loading ? <p>Loading...</p> : (
          <>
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
              searchPlaceholder="Search assets..."
            />
          </div>
          <div className="table-responsive">
            <table className="table mb-[20px] hover multiple_tables w-full">
              <thead><tr><th>Name</th><th>Type</th><th>Asset ID</th><th>Location</th><th>Assigned To</th><th>Status</th><th>Action</th></tr></thead>
              <tbody>
                {paginatedAssets.map((asset) => (
                  <tr key={asset.id}>
                    <td>{cleanAssetName(asset.asset_name)}</td>
                    <td>{displayAssetType(asset)}</td>
                    <td>{cleanAssetCode(asset.asset_id) || cleanAssetCode(asset.asset_code) || "-"}</td>
                    <td>{asset.location || "-"}</td>
                    <td>{asset.assignee?.name || `${asset.assignee?.first_name || ""} ${asset.assignee?.last_name || ""}`.trim() || "-"}</td>
                    <td>
                      <span className={`rounded-full px-2 py-1 text-xs font-medium ${statusClass[asset.status] || "bg-secondary/15 text-secondary"}`}>
                        {asset.status}
                      </span>
                    </td>
                    <td>
                      <div className="flex items-center justify-start gap-2">
                        <button
                          type="button"
                          className="table__icon edit"
                          title="Edit asset"
                          aria-label="Edit asset"
                          onClick={() => setEditAsset(asset)}
                        >
                          <i className="fa-sharp fa-light fa-pen" />
                        </button>
                        {canDeleteAsset ? (
                          <button
                            type="button"
                            className="table__icon edit text-red-600 hover:text-red-700 dark:text-red-400 dark:hover:text-red-300"
                            title="Delete asset"
                            aria-label="Delete asset"
                            onClick={() => {
                              setDeleteAssetId(asset.id);
                              setDeleteAssetDetail(
                                `Remove "${cleanAssetName(asset.asset_name)}" from the asset registry?`,
                              );
                              setModalDeleteOpen(true);
                            }}
                          >
                            <i className="fa-regular fa-trash-can" />
                          </button>
                        ) : null}
                      </div>
                    </td>
                  </tr>
                ))}
                {!paginatedAssets.length && <tr><td colSpan={7}>No assets found.</td></tr>}
              </tbody>
            </table>
          </div>
          <Box className="table-search-box mt-[30px]" sx={{ p: 2 }}>
            <Box>
              {`Showing ${filteredAssets.length ? (page - 1) * rowsPerPage + 1 : 0} to ${Math.min(page * rowsPerPage, filteredAssets.length)} of ${filteredAssets.length} entries`}
            </Box>
            <Pagination
              count={Math.max(1, Math.ceil(filteredAssets.length / rowsPerPage))}
              page={page}
              onChange={(_, val) => setPage(val)}
              variant="outlined"
              shape="rounded"
              className="manaz-pagination-button"
            />
          </Box>
          </>
        )}
      </div>
      <AssetFormModal
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        onSaved={fetchAssets}
      />
      <AssetFormModal
        open={Boolean(editAsset)}
        onClose={() => setEditAsset(null)}
        onSaved={fetchAssets}
        editAsset={normalizedEditAsset}
      />
      {modalDeleteOpen ? (
        <DeleteModal
          open={modalDeleteOpen}
          setOpen={setModalDeleteOpen}
          handleDeleteFunc={confirmDeleteAsset}
          deleteId={deleteAssetId}
          detail={deleteAssetDetail}
        />
      ) : null}
    </div>
  );
};

export default AssetsMainArea;
