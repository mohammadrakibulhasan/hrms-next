"use client";
import React, { useEffect, useState } from "react";
import { Dialog, DialogTitle, DialogContent } from "@mui/material";
import InputField from "@/components/elements/SharedInputs/InputField";
import { FormProvider, useForm } from "react-hook-form";
import {
    departmentStatePropsType,
    IDepartment,
} from "@/interface/common.interface";
import { toast } from "sonner";
import { apiService } from "@/services/apiService";
import DepartmentLineManagersField from "./DepartmentLineManagersField";
import { extractApiItem } from "@/lib/apiResponse";
import WeeklyScheduleTimeFields from "@/components/elements/SharedInputs/WeeklyScheduleTimeFields";
import DateScheduleOverrideFields from "@/components/elements/SharedInputs/DateScheduleOverrideFields";
import WeekendDaysField from "@/components/elements/SharedInputs/WeekendDaysField";
import {
    createEmptyWeeklySchedule,
    normalizeDateOverridesFromApi,
    normalizeWeekendDaysFromApi,
    normalizeWeeklyScheduleFromApi,
    toTimeInputValue,
} from "@/lib/utils/weeklySchedule";

const DepartmentUpdateModal = ({
    open,
    setOpen,
    editData,
    refetch
}: departmentStatePropsType) => {
    const methods = useForm<IDepartment>({
        defaultValues: {
            weekly_schedule: createEmptyWeeklySchedule(),
            schedule_date_overrides: [],
            weekend_days: null,
        },
    });
    const {
        register,
        handleSubmit,
        reset,
        formState: { errors },
    } = methods;
    const [lineManagerIds, setLineManagerIds] = useState<number[]>([]);
    const [assignedManagers, setAssignedManagers] = useState<
        { id: number; name: string; email?: string }[]
    >([]);
    const handleToggle = () => setOpen(!open);

    useEffect(() => {
        if (!open || !editData?.id) return;

        reset({
            name: editData.name,
            description: editData.description,
            in_time: toTimeInputValue(editData.in_time),
            out_time: toTimeInputValue(editData.out_time),
            weekly_schedule: normalizeWeeklyScheduleFromApi(editData.weekly_schedule),
            schedule_date_overrides: normalizeDateOverridesFromApi(editData.schedule_date_overrides),
            weekend_days: normalizeWeekendDaysFromApi(editData.weekend_days),
        });

        const applyManagers = (dept: IDepartment) => {
            const managers = dept.line_managers ?? [];
            setAssignedManagers(managers);
            const ids =
                dept.line_manager_ids ??
                managers.map((m) => Number(m.id));
            setLineManagerIds(ids.filter((id) => Number.isFinite(id)));
        };

        applyManagers(editData);

        void (async () => {
            try {
                const res = await apiService.get(`/tenant/departments/${editData.id}`);
                const dept = extractApiItem<IDepartment>(res);
                if (dept) {
                    applyManagers(dept);
                    reset({
                        name: dept.name,
                        description: dept.description,
                        in_time: toTimeInputValue(dept.in_time),
                        out_time: toTimeInputValue(dept.out_time),
                        weekly_schedule: normalizeWeeklyScheduleFromApi(dept.weekly_schedule),
                        schedule_date_overrides: normalizeDateOverridesFromApi(dept.schedule_date_overrides),
                        weekend_days: normalizeWeekendDaysFromApi(dept.weekend_days),
                    });
                }
            } catch {
                // keep table row data
            }
        })();
    }, [open, editData, reset]);

    const onSubmit = async (data: IDepartment) => {
        try {
            if (editData?.id) {
                const response = await apiService.put(`/tenant/departments/${editData.id}`, {
                    ...data,
                    line_manager_ids: lineManagerIds,
                });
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
                maxWidth="md"
                sx={{ "& .MuiDialog-paper": { width: "700px", maxWidth: "95vw" } }}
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
                    <FormProvider {...methods}>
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
                                    <DepartmentLineManagersField
                                        open={open}
                                        departmentId={editData?.id}
                                        value={lineManagerIds}
                                        onChange={setLineManagerIds}
                                        initialManagers={assignedManagers}
                                    />
                                    <div className="col-span-12 md:col-span-6">
                                        <InputField
                                            label="Default In Time"
                                            id="in_time"
                                            type="time"
                                            required={false}
                                            defaultValue={editData?.in_time}
                                            register={register("in_time")}
                                            error={errors.in_time}
                                        />
                                    </div>
                                    <div className="col-span-12 md:col-span-6">
                                        <InputField
                                            label="Default Out Time"
                                            id="out_time"
                                            type="time"
                                            required={false}
                                            defaultValue={editData?.out_time}
                                            register={register("out_time")}
                                            error={errors.out_time}
                                        />
                                    </div>
                                    <WeekendDaysField inheritLabel="Use company default weekend" />
                                    <WeeklyScheduleTimeFields />
                                    <DateScheduleOverrideFields />
                                </div>
                            </div>
                            <div className="submit__btn text-center">
                                <button className="btn btn-primary" type="submit">
                                    Submit
                                </button>
                            </div>
                        </form>
                    </FormProvider>
                </DialogContent>
            </Dialog>
        </>
    );
};

export default DepartmentUpdateModal;
