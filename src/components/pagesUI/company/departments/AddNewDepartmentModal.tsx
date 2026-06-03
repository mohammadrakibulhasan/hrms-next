"use client";
import React, { useState } from "react";
import { Dialog, DialogTitle, DialogContent } from "@mui/material";
import InputField from "@/components/elements/SharedInputs/InputField";
import { useForm } from "react-hook-form";
import { IDepartment, statePropsType } from "@/interface/common.interface";
import { toast } from "sonner";
import { apiService } from "@/services/apiService";
import DepartmentLineManagersField from "./DepartmentLineManagersField";

const AddNewDepartmentModal = ({ open, setOpen, refetch }: statePropsType) => {
    const { register, handleSubmit, formState: { errors }, reset } = useForm<IDepartment>();
    const [lineManagerIds, setLineManagerIds] = useState<number[]>([]);
    const handleToggle = () => setOpen(!open);

    const onSubmit = async (data: IDepartment) => {
        try {
            const response = await apiService.post("/tenant/departments", {
                ...data,
                line_manager_ids: lineManagerIds,
            });
            if (response.success) {
                toast.success(response.message || "Department added successfully! 🎉");
                if (refetch) refetch();
                reset();
                setLineManagerIds([]);
                setTimeout(() => setOpen(false), 500);
            } else {
                toast.error(response.message || "Failed to add department. Please try again.");
            }
        } catch (error: any) {
            const errorMessage = error?.response?.data?.message || "Failed to add department. Please try again.";
            toast.error(errorMessage);
        }
    };

    return (
        <>
            <Dialog open={open} onClose={handleToggle} fullWidth maxWidth="sm"
                sx={{ "& .MuiDialog-paper": { width: "500px" } }}>
                <DialogTitle>
                    <div className="flex justify-between">
                        <h5 className="modal-title">Add New Department</h5>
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
                            <div className="grid grid-cols-12 items-center justify-center gap-y-3 gap-x-3">
                                <div className="col-span-12">
                                    <InputField
                                        label="Name"
                                        id="name"
                                        type="text"
                                        register={register("name", {
                                            required: "Name is required",
                                        })}
                                        error={errors.name}
                                    />
                                </div>
                                <div className="col-span-12">
                                    <InputField
                                        label="Description"
                                        id="description"
                                        type="text"
                                        register={register("description")}
                                        error={errors.description}
                                        required={false}
                                    />
                                </div>
                                <DepartmentLineManagersField
                                    open={open}
                                    value={lineManagerIds}
                                    onChange={setLineManagerIds}
                                />
                                <div className="col-span-12">
                                    <InputField
                                        label="In Time"
                                        id="in_time"
                                        type="time"
                                        register={register("in_time")}
                                        error={errors.in_time}
                                        required={false}
                                    />
                                </div>
                                <div className="col-span-12">
                                    <InputField
                                        label="Out Time"
                                        id="out_time"
                                        type="time"
                                        register={register("out_time")}
                                        error={errors.out_time}
                                        required={false}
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

export default AddNewDepartmentModal;
