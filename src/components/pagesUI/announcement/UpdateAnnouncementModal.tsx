"use client";
import React, { useEffect } from "react";
import { Dialog, DialogTitle, DialogContent, FormControlLabel, Switch } from "@mui/material";
import { IAnnouncement } from "@/interface/table.interface";
import { useForm } from "react-hook-form";
import InputField from "@/components/elements/SharedInputs/InputField";
import { toast } from "sonner";
import { announcementStatePropsType } from "@/interface/common.interface";

import { apiService } from "@/services/apiService";
import { usePermission } from "@/hooks/usePermission";
import { PERMISSIONS } from "@/lib/accessControl";

const UpdateAnnouncementModal = ({
  open,
  setOpen,
  editData,
  refetch,
}: announcementStatePropsType) => {
  const {
    register,
    handleSubmit,
    watch,
    setValue,
    setError,
    clearErrors,
    formState: { errors },
  } = useForm<IAnnouncement>();
  const { checkPermission } = usePermission();
  const canFeatureAnnouncements = checkPermission(PERMISSIONS.FEATURE_ANNOUNCEMENTS);
  const isFeatured = Boolean(watch("is_featured", Boolean(editData?.is_featured)));

  useEffect(() => {
    if (!open || !editData) return;
    setValue("is_featured", Boolean(editData.is_featured));
    setValue("feature_order", (editData.feature_order ?? null) as any);
  }, [open, editData, setValue]);

  const onSubmit = async (data: IAnnouncement) => {
    try {
      clearErrors();
      if (editData?.id) {
        const payload = {
          ...data,
          is_featured: Boolean(data.is_featured),
          feature_order:
            Boolean(data.is_featured) &&
            typeof data.feature_order === "number" &&
            Number.isFinite(data.feature_order)
              ? data.feature_order
              : null,
        };
        const response = await apiService.put(`/tenant/announcements/${editData.id}`, payload);
        if (response.success) {
          toast.success(response?.message || "Announcement update successfully!");
          if (refetch) refetch();
          setTimeout(() => setOpen(false), 500);
        } else {
          toast.error(response?.message || "Failed to update announcement!");
        }
      } else {
        toast.error("Error: Announcement ID is missing!");
      }
    } catch (error: any) {
      const backendErrors = error?.response?.data?.errors;
      if (backendErrors && typeof backendErrors === "object") {
        Object.entries(backendErrors).forEach(([field, messages]) => {
          const message = Array.isArray(messages) ? messages[0] : String(messages);
          setError(field as keyof IAnnouncement, {
            type: "server",
            message,
          });
        });
      }
      toast.error(
        error?.message ||
        "An error occurred while updating the Announcement. Please try again!"
      );
    }
  };
  const handleToggle = () => setOpen(!open);
  return (
    <>
      <Dialog open={open} onClose={handleToggle} fullWidth maxWidth="sm">
        <DialogTitle>
          <div className="flex justify-between">
            <h5 className="modal-title">Edit Announcement</h5>
            <button
              onClick={handleToggle}
              type="button"
              className="bd-btn-close"
            >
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
                        label="Title"
                        id="title"
                        required={false}
                        defaultValue={editData?.title}
                        type="text"
                        register={register("title", {
                          required: "Title is required",
                        })}
                        error={errors.title}
                      />
                    </div>

                    <div className="col-span-12">
                      <InputField
                        label="Content"
                        id="content"
                        defaultValue={editData?.content}
                        isTextArea={true}
                        required={false}
                        register={register("content", {
                          required: "Content is required",
                        })}
                        error={errors.content}
                      />
                    </div>
                    {canFeatureAnnouncements ? (
                      <>
                        <input type="hidden" {...register("is_featured")} />
                        <div className="col-span-12 md:col-span-6">
                          <div className="rounded-lg border border-borderLightest bg-card p-3 dark:border-white/10 dark:bg-card-dark">
                            <FormControlLabel
                              control={
                                <Switch
                                  checked={isFeatured}
                                  onChange={(_e, checked) => {
                                    setValue("is_featured", checked);
                                    clearErrors("feature_order");
                                    if (!checked) {
                                      setValue("feature_order", null as any);
                                    }
                                  }}
                                />
                              }
                              label="Feature on dashboard"
                            />
                          </div>
                        </div>
                        <div className="col-span-12 md:col-span-6">
                          <InputField
                            label="Feature order (lower appears first)"
                            id="feature_order"
                            type="number"
                            required={false}
                            defaultValue={editData?.feature_order ?? ""}
                            register={register("feature_order", {
                              valueAsNumber: true,
                              min: 1,
                            })}
                            error={errors.feature_order as any}
                            disabled={!isFeatured}
                          />
                        </div>
                      </>
                    ) : null}
                  </div>
                </div>
              </div>
            </div>
            <div className="submit__btn flex items-center justify-end gap-[10px]">
              <button
                className="btn btn-danger"
                type="button"
                onClick={handleToggle}
              >
                Cancel
              </button>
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

export default UpdateAnnouncementModal;
