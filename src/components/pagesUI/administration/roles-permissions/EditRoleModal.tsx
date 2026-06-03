"use client";
import React, { useState, useEffect } from "react";
import { Dialog, DialogTitle, DialogContent, DialogActions, FormControlLabel, Checkbox, Typography } from "@mui/material";
import { apiService } from "@/services/apiService";
import { toast } from "sonner";
import { IPermission, IRole } from "@/interface/table.interface";
import { useForm } from "react-hook-form";
import InputField from "@/components/elements/SharedInputs/InputField";

const FORM_ID = "edit-role-form";

interface EditRoleModalProps {
    open: boolean;
    setOpen: (open: boolean) => void;
    editData: IRole;
    refreshData: () => void;
}

const EditRoleModal = ({ open, setOpen, editData, refreshData }: EditRoleModalProps) => {
    const [permissions, setPermissions] = useState<IPermission[]>([]);
    const [selectedPermissions, setSelectedPermissions] = useState<number[]>([]);
    const [loading, setLoading] = useState(false);
    const [searchQuery, setSearchQuery] = useState("");
    const {
        register,
        handleSubmit,
        formState: { errors },
        setValue,
    } = useForm<{ name: string }>();

    useEffect(() => {
        if (editData) {
            setValue("name", editData.name);
            const initialPermissionIds = editData.permissions.map(p => p.id);
            setSelectedPermissions(initialPermissionIds);
        }
    }, [editData, setValue]);

    useEffect(() => {
        const fetchPermissions = async () => {
            try {
                const response = await apiService.get("/tenant/permissions");
                if (response && response.permissions) {
                    setPermissions(response.permissions);
                } else if (response && response.data && response.data.permissions) {
                    setPermissions(response.data.permissions);
                }
            } catch (error) {
                console.error("Failed to fetch permissions:", error);
            }
        };
        if (open) {
            fetchPermissions();
        }
    }, [open]);

    const handlePermissionChange = (permissionId: number) => {
        setSelectedPermissions(prev =>
            prev.includes(permissionId)
                ? prev.filter(id => id !== permissionId)
                : [...prev, permissionId]
        );
    };

    const handleSelectAll = (checked: boolean) => {
        if (checked) {
            const allIds = filteredPermissions.map(p => p.id);
            // Add all visible IDs that aren't already selected
            const newSelected = [...selectedPermissions, ...allIds.filter(id => !selectedPermissions.includes(id))];
            setSelectedPermissions(newSelected);
        } else {
            // Unselect all visible IDs
            const visibleIds = filteredPermissions.map(p => p.id);
            setSelectedPermissions(prev => prev.filter(id => !visibleIds.includes(id)));
        }
    };

    const handleToggle = () => {
        setOpen(!open);
        setSearchQuery("");
    };

    const onSubmit = async (data: { name: string }) => {
        setLoading(true);
        try {
            await apiService.put(`/tenant/roles/${editData.id}/permissions`, {
                name: data.name,
                permissions: selectedPermissions
            });
            toast.success("Role updated successfully");
            setOpen(false);
            refreshData();
        } catch (error: any) {
            console.error("Failed to update role:", error);
            toast.error(error.response?.data?.message || "Failed to update role");
        } finally {
            setLoading(false);
        }
    };

    const filteredPermissions = permissions.filter(p =>
        p.name.toLowerCase().includes(searchQuery.toLowerCase())
    );

    const isAllSelected = filteredPermissions.length > 0 && filteredPermissions.every(p => selectedPermissions.includes(p.id));

    return (
        <Dialog open={open} onClose={handleToggle} fullWidth maxWidth="lg">
            <DialogTitle>
                <div className="flex justify-between items-center">
                    <h5 className="modal-title">Edit Role</h5>
                    <button onClick={handleToggle} type="button" className="bd-btn-close">
                        <i className="fa-solid fa-xmark-large"></i>
                    </button>
                </div>
            </DialogTitle>
            <DialogContent className="common-scrollbar overflow-y-auto">
                <form id={FORM_ID} onSubmit={handleSubmit(onSubmit)}>
                    <div className="grid grid-cols-12 gap-y-5 gap-x-5 maxXs:gap-x-0">
                        <div className="col-span-12">
                            <div className="card__wrapper mb-20">
                                <div className="grid grid-cols-12 gap-y-5 gap-x-5 maxXs:gap-x-0">
                                    <div className="col-span-12">
                                        <InputField
                                            label="Role Name"
                                            id="name"
                                            type="text"
                                            register={register("name", { required: "Role Name is required" })}
                                            error={errors.name}
                                            disabled={editData.is_protected && editData.name === 'Super Admin'}
                                        />
                                        {editData.is_protected && <Typography variant="caption" color="textSecondary" className="mt-1 block">Some actions are restricted for this role.</Typography>}
                                    </div>
                                    <div className="col-span-12">
                                        <div className="mb-3 space-y-3">
                                            <Typography variant="subtitle1" className="font-medium shrink-0">
                                                Permissions
                                            </Typography>
                                            <div className="flex w-full flex-wrap items-center justify-between gap-3">
                                                <input
                                                    type="text"
                                                    placeholder="Search permissions..."
                                                    className="form-control !w-auto min-w-[200px] w-72 max-w-full py-2 px-3 text-sm"
                                                    value={searchQuery}
                                                    onChange={(e) => setSearchQuery(e.target.value)}
                                                />
                                                <FormControlLabel
                                                    control={
                                                        <Checkbox
                                                            checked={isAllSelected}
                                                            onChange={(e) => handleSelectAll(e.target.checked)}
                                                            size="small"
                                                        />
                                                    }
                                                    label="Select All"
                                                    className="m-0 shrink-0"
                                                    sx={{ margin: 0, whiteSpace: "nowrap" }}
                                                />
                                            </div>
                                        </div>

                                        <div className="max-h-[400px] overflow-y-auto border p-4 rounded-lg bg-gray-50/50">
                                            {filteredPermissions.length > 0 ? (
                                                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                                                    {filteredPermissions.map((permission) => (
                                                        <div key={permission.id} className="flex items-center p-2 border rounded bg-white hover:shadow-sm transition-shadow gap-2">
                                                            <Checkbox
                                                                checked={selectedPermissions.includes(permission.id)}
                                                                onChange={() => handlePermissionChange(permission.id)}
                                                                size="small"
                                                                sx={{ padding: '4px 8px 4px 4px' }}
                                                            />
                                                            <span className="text-sm truncate cursor-pointer select-none" onClick={() => handlePermissionChange(permission.id)}>
                                                                {permission.name}
                                                            </span>
                                                        </div>
                                                    ))}
                                                </div>
                                            ) : (
                                                <div className="text-center py-8 text-gray-500">
                                                    No permissions found
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </form>
            </DialogContent>
            <DialogActions className="submit__btn !w-full !justify-between !gap-0 !px-6 !pb-4 !pt-2">
                <button className="btn btn-danger" type="button" onClick={handleToggle}>
                    Cancel
                </button>
                <button
                    className="btn btn-primary"
                    type="submit"
                    form={FORM_ID}
                    disabled={loading}
                >
                    {loading ? "Updating..." : "Update Role"}
                </button>
            </DialogActions>
        </Dialog>
    );
};

export default EditRoleModal;
