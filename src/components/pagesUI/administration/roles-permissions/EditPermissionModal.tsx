"use client";
import React, { useState, useEffect } from "react";
import { Dialog, DialogTitle, DialogContent } from "@mui/material";
import { apiService } from "@/services/apiService";
import { toast } from "sonner";
import { IPermission } from "@/interface/table.interface";
import { useForm } from "react-hook-form";
import InputField from "@/components/elements/SharedInputs/InputField";

interface EditPermissionModalProps {
    open: boolean;
    setOpen: (open: boolean) => void;
    editData: IPermission;
    refreshData: () => void;
}

const EditPermissionModal = ({ open, setOpen, editData, refreshData }: EditPermissionModalProps) => {
    const [loading, setLoading] = useState(false);
    const {
        register,
        handleSubmit,
        formState: { errors },
        setValue,
        reset
    } = useForm<{ name: string }>();

    useEffect(() => {
        if (editData) {
            setValue("name", editData.name);
        }
    }, [editData, setValue]);

    const handleToggle = () => {
        setOpen(!open);
        reset();
    };

    const onSubmit = async (data: { name: string }) => {
        setLoading(true);
        try {
            await apiService.put(`/tenant/permissions/${editData.id}`, {
                name: data.name
            });
            toast.success("Permission updated successfully");
            setOpen(false);
            refreshData();
        } catch (error: any) {
            console.error("Failed to update permission:", error);
            toast.error(error.response?.data?.message || "Failed to update permission");
        } finally {
            setLoading(false);
        }
    };

    return (
        <Dialog open={open} onClose={handleToggle} fullWidth maxWidth="sm">
            <DialogTitle>
                <div className="flex justify-between items-center">
                    <h5 className="modal-title">Edit Permission</h5>
                    <button onClick={handleToggle} type="button" className="bd-btn-close">
                        <i className="fa-solid fa-xmark-large"></i>
                    </button>
                </div>
            </DialogTitle>
            <DialogContent className="common-scrollbar overflow-y-auto">
                <form onSubmit={handleSubmit(onSubmit)}>
                    <div className="grid grid-cols-12 gap-y-5 gap-x-5 maxXs:gap-x-0">
                        <div className="col-span-12">
                            <div className="card__wrapper mb-20">
                                <div className="grid grid-cols-12 gap-y-5 gap-x-5 maxXs:gap-x-0">
                                    <div className="col-span-12">
                                        <InputField
                                            label="Permission Name"
                                            id="name"
                                            type="text"
                                            register={register("name", { required: "Permission Name is required" })}
                                            error={errors.name}
                                        />
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                    <div className="submit__btn flex items-center justify-end gap-[10px]">
                        <button className="btn btn-danger" type="button" onClick={handleToggle}>
                            Cancel
                        </button>
                        <button className="btn btn-primary" type="submit" disabled={loading}>
                            {loading ? "Updating..." : "Update"}
                        </button>
                    </div>
                </form>
            </DialogContent>
        </Dialog>
    );
};

export default EditPermissionModal;
