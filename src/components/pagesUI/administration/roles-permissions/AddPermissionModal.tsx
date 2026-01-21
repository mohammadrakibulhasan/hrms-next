"use client";
import React, { useState } from "react";
import { Dialog, DialogTitle, DialogContent } from "@mui/material";
import { apiService } from "@/services/apiService";
import { toast } from "sonner";
import { useForm } from "react-hook-form";
import InputField from "@/components/elements/SharedInputs/InputField";

interface AddPermissionModalProps {
    open: boolean;
    setOpen: (open: boolean) => void;
    refreshData: () => void;
}

const AddPermissionModal = ({ open, setOpen, refreshData }: AddPermissionModalProps) => {
    const [loading, setLoading] = useState(false);
    const {
        register,
        handleSubmit,
        formState: { errors },
        reset,
    } = useForm<{ name: string }>();

    const handleToggle = () => {
        setOpen(!open);
        reset();
    };

    const onSubmit = async (data: { name: string }) => {
        setLoading(true);
        try {
            await apiService.post("/tenant/permissions", {
                name: data.name
            });
            toast.success("Permission created successfully");
            setOpen(false);
            refreshData();
            reset();
        } catch (error: any) {
            console.error("Failed to create permission:", error);
            toast.error(error.response?.data?.message || "Failed to create permission");
        } finally {
            setLoading(false);
        }
    };

    return (
        <Dialog open={open} onClose={handleToggle} fullWidth maxWidth="sm">
            <DialogTitle>
                <div className="flex justify-between items-center">
                    <h5 className="modal-title">Add New Permission</h5>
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
                            {loading ? "Creating..." : "Submit"}
                        </button>
                    </div>
                </form>
            </DialogContent>
        </Dialog>
    );
};

export default AddPermissionModal;
