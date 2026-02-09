"use client";
import React from "react";
import { Dialog, DialogTitle, DialogContent } from "@mui/material";
import InputField from "@/components/elements/SharedInputs/InputField";
import { useForm } from "react-hook-form";
import {
    departmentStatePropsType,
    IDepartment,
} from "@/interface/common.interface";
import { toast } from "sonner";
import { apiService } from "@/services/apiService";

const DepartmentUpdateModal = ({
    open,
    setOpen,
    editData,
    refetch
}: departmentStatePropsType) => {
    const {
        register,
        handleSubmit,
        control,
        formState: { errors },
    } = useForm<IDepartment>();
    const handleToggle = () => setOpen(!open);

    // Handle form submission
    const onSubmit = async (data: IDepartment) => {
        try {
            if (editData?.id) {
                const response = await apiService.put(`/tenant/departments/${editData.id}`, data);
                if (response.success) {
                    toast.success(response.message || "Department updated successfully!");
                    if (refetch) refetch();
                    setTimeout(() => setOpen(false), 500);
                } else {
                    toast.error(response.message || "Failed to update department!");
                }
            } else {
                toast.error("Error: Department ID is missing!");
            }
        } catch (error: any) {
            toast.error(error.message || "Failed to update department. Please try again.");
        }
    };

    return (
        <>
            <Dialog
                open={open}
                onClose={handleToggle}
                fullWidth
                maxWidth="sm"
                sx={{ "& .MuiDialog-paper": { width: "500px" } }}
            >
                <DialogTitle>
                    <div className="flex justify-between">
                        <h5 className="modal-title">Department Edit</h5>
                        <button
                            onClick={handleToggle}
                            type="button"
                            className="bd-btn-close"
                        >
                            <i className="fa-solid fa-xmark-large"></i>
                        </button>
                    </div>
                </DialogTitle>
                <DialogContent>
                    <form onSubmit={handleSubmit(onSubmit)}>
                        <div className="card__wrapper">
                            <div className="grid grid-cols-12 items-center justify-center gap-y-4 gap-x-3">
                                <div className="col-span-12">
                                    <InputField
                                        label="Name"
                                        id="name"
                                        type="text"
                                        required={false}
                                        defaultValue={editData?.name}
                                        register={register("name")}
                                        error={errors.name}
                                    />
                                </div>
                                <div className="col-span-12">
                                    <InputField
                                        label="Description"
                                        id="description"
                                        type="text"
                                        required={false}
                                        defaultValue={editData?.description}
                                        register={register("description")}
                                        error={errors.description}
                                    />
                                </div>
                                <div className="col-span-12">
                                    <InputField
                                        label="In Time"
                                        id="in_time"
                                        type="time"
                                        required={false}
                                        defaultValue={editData?.in_time}
                                        register={register("in_time")}
                                        error={errors.in_time}
                                    />
                                </div>
                                <div className="col-span-12">
                                    <InputField
                                        label="Out Time"
                                        id="out_time"
                                        type="time"
                                        required={false}
                                        defaultValue={editData?.out_time}
                                        register={register("out_time")}
                                        error={errors.out_time}
                                    />
                                </div>
                            </div>
                        </div>
                        <div className="submit__btn text-center">
                            <button className="btn btn-primary" type="submit">
                                Submit
                            </button>
                        </div>
                    </form>
                </DialogContent>
            </Dialog>
        </>
    );
};

export default DepartmentUpdateModal;
