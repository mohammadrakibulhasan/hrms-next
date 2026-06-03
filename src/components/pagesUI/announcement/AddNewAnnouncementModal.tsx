"use client";
import React, { useEffect, useState } from "react";
import { Dialog, DialogTitle, DialogContent, FormControlLabel, Switch } from "@mui/material";
import { IAnnouncement } from "@/interface/table.interface";
import { useForm } from "react-hook-form";
import InputField from "@/components/elements/SharedInputs/InputField";
import { statePropsType } from "@/interface/common.interface";
import { toast } from "sonner";

import { apiService } from "@/services/apiService";
import { usePermission } from "@/hooks/usePermission";
import { PERMISSIONS } from "@/lib/accessControl";
import FeatureOrderSelect from "./FeatureOrderSelect";
import {
  FEATURE_SLOTS_FULL_MESSAGE,
  getNextAvailableFeatureOrder,
} from "@/lib/announcementFeatureOrder";
// import console from "console";

const AddNewAnnouncementModal = ({ open, setOpen, refetch }: statePropsType) => {
  const {
    register,
    handleSubmit,
    watch,
    setValue,
    setError,
    clearErrors,
    formState: { errors },
    reset,
  } = useForm<IAnnouncement>();
  const { checkPermission } = usePermission();
  const canFeatureAnnouncements = checkPermission(PERMISSIONS.FEATURE_ANNOUNCEMENTS);
  const isFeatured = Boolean(watch("is_featured"));
  const [featureRows, setFeatureRows] = useState<
    { id?: number | string; is_featured?: boolean; feature_order?: number | null }[]
  >([]);

  useEffect(() => {
    if (!open || !canFeatureAnnouncements) return;
    let cancelled = false;
    (async () => {
      try {
        const res = (await apiService.get("/tenant/announcements")) as Record<string, unknown> | unknown[];
        let list: { id?: number | string; is_featured?: boolean; feature_order?: number | null }[] = [];
        if (Array.isArray(res)) {
          list = res as typeof list;
        } else if (res && typeof res === "object") {
          const r = res as Record<string, unknown>;
          if (Array.isArray(r.data)) {
            list = r.data as typeof list;
          } else if (r.data && typeof r.data === "object" && Array.isArray((r.data as Record<string, unknown>).data)) {
            list = (r.data as Record<string, unknown>).data as typeof list;
          }
        }
        if (!cancelled) {
          setFeatureRows(list);
        }
      } catch {
        if (!cancelled) setFeatureRows([]);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [open, canFeatureAnnouncements]);

  const onSubmit = async (data: IAnnouncement) => {
    try {
      clearErrors();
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
      const response = await apiService.post("/tenant/announcements", payload);
      // console.log(response);
      if (response.success) {
        toast.success(response?.message || "Announcement added successfully!");
        if (refetch) refetch();
        reset();
        setValue("is_featured", false);
        setValue("feature_order", null as any);
        setTimeout(() => setOpen(false), 500);
      } else {
        toast.error(response?.message || "Failed to add announcement!");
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
        "An error occurred while adding the Announcement. Please try again!"
      );
    }
  };
  const handleToggle = () => setOpen(!open);

  return (
    <>
      <Dialog open={open} onClose={handleToggle} fullWidth maxWidth="md">
        <DialogTitle>
          <div className="flex justify-between">
            <h5 className="modal-title">Add New Announcement</h5>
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
                        isTextArea={true}
                        required={true}
                        register={register("content", {
                          required: "Content is required",
                        })}
                        error={errors.content}
                      />
                    </div>
                    <div className="col-span-12">
                      <InputField
                        label="Telegram group message"
                        id="telegram_message"
                        isTextArea={true}
                        required={false}
                        register={register("telegram_message", {
                          maxLength: {
                            value: 4096,
                            message: "Message must be at most 4096 characters",
                          },
                        })}
                        error={errors.telegram_message}
                      />
                      <p className="mt-1 text-xs text-body dark:text-body-dark">
                        Optional. If provided, this exact message will be sent to the Telegram group.
                      </p>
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
                                    clearErrors("feature_order");
                                    if (!checked) {
                                      setValue("is_featured", false);
                                      setValue("feature_order", null as any);
                                      return;
                                    }
                                    const next = getNextAvailableFeatureOrder(featureRows, undefined);
                                    if (next === null) {
                                      toast.warning(FEATURE_SLOTS_FULL_MESSAGE);
                                      return;
                                    }
                                    setValue("is_featured", true);
                                    setValue("feature_order", next as any);
                                  }}
                                />
                              }
                              label="Feature on dashboard"
                            />
                          </div>
                        </div>
                        <div className="col-span-12 md:col-span-6">
                          <FeatureOrderSelect
                            id="feature_order"
                            label="Feature position"
                            disabled={!isFeatured}
                            rows={featureRows}
                            currentOrder={watch("feature_order") as number | null}
                            register={register("feature_order", {
                              valueAsNumber: true,
                              validate: (v, formValues) => {
                                if (!formValues.is_featured) return true;
                                const raw = v as unknown;
                                if (raw === "" || raw === null || raw === undefined)
                                  return "Choose a position (1–3) when featured on dashboard";
                                const n = typeof v === "number" ? v : Number(v);
                                if (Number.isNaN(n) || n < 1 || n > 3)
                                  return "Position must be 1, 2, or 3";
                                return true;
                              },
                            })}
                            error={errors.feature_order as any}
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

export default AddNewAnnouncementModal;
