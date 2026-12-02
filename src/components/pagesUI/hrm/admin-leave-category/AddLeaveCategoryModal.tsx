"use client";
import React from "react";
import { Dialog, DialogTitle, DialogContent } from "@mui/material";
import { useForm } from "react-hook-form";
import InputField from "@/components/elements/SharedInputs/InputField";
import FormLabel from "@/components/elements/SharedInputs/FormLabel";
import { apiService } from "@/services/apiService";
import { toast } from "sonner";
import { ILeaveCategory } from "@/interface/table.interface";

interface AddLeaveCategoryModalProps {
  open: boolean;
  setOpen: (open: boolean) => void;
  refetch: () => void;
}

const AddLeaveCategoryModal = ({ open, setOpen, refetch }: AddLeaveCategoryModalProps) => {
  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
    setError,
    clearErrors,
  } = useForm<ILeaveCategory>();

  const handleToggle = () => {
    setOpen(!open);
    reset();
    clearErrors();
  };

  const onSubmit = async (data: ILeaveCategory) => {
    clearErrors();
    try {
      const payload = {
        name: data.name,
        description: data.description,
        days_per_year: data.days_per_year,
        monthly_limit:
          data.monthly_limit === undefined || data.monthly_limit === null || String(data.monthly_limit) === ""
            ? null
            : Number(data.monthly_limit),
        is_paid: data.is_paid || false,
        requires_documentation: data.requires_documentation || false,
        is_active: data.is_active || true,
      };

      const result = await apiService.post("/tenant/leave-categories", payload);
      if (result.success) {
        toast.success("Leave category created successfully");
        reset();
        if (refetch) refetch();
        setOpen(false);
      }
    } catch (error: any) {
      console.log(error);
      let errorMessage = 'Failed Creation';

      if (error?.response?.data?.errors) {
        Object.entries(error.response.data.errors).forEach(([field, messages]: [string, any]) => {
          setError(field as any, {
            type: 'server',
            message: Array.isArray(messages) ? messages.join(', ') : String(messages)
          });
        });
        errorMessage = "validation errors.";
      }

      toast.error(errorMessage);
    }
  };

  return (
    <>
      <Dialog open={open} onClose={handleToggle} fullWidth maxWidth="sm">
        <DialogTitle>
          <div className="flex justify-between">
            <h5 className="modal-title">Add Leave Category</h5>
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
            <div className="grid grid-cols-12">
              <div className="col-span-12">
                <div className="card__wrapper mb-20">
                  <div className="grid grid-cols-12 gap-x-5 gap-y-5 maxXs:gap-x-0">
                    <div className="col-span-12">
                      <InputField
                        label="Category Name"
                        id="name"
                        required={true}
                        register={register("name", {
                          required: "Category Name is required",
                        })}
                        error={errors.name}
                      />
                    </div>

                    <div className="col-span-12">
                      <InputField
                        label="Description"
                        id="description"
                        isTextArea={true}
                        register={register("description")}
                        error={errors.description}
                      />
                    </div>
                    
                    <div className="col-span-12 md:col-span-6">
                        <InputField
                            label="Days Per Year"
                            id="days_per_year"
                            type="number"
                            required={true}
                            register={register("days_per_year", {
                                required: "Days Per Year is required",
                                min: { value: 0, message: "Must be positive" }
                            })}
                            error={errors.days_per_year}
                        />
                    </div>

                    <div className="col-span-12 md:col-span-6">
                        <InputField
                            label="Monthly Limit (days)"
                            id="monthly_limit"
                            type="number"
                            required={false}
                            register={register("monthly_limit", {
                                min: { value: 0, message: "Must be positive" },
                                max: { value: 31, message: "Max 31" },
                            })}
                            error={errors.monthly_limit as any}
                        />
                        <p className="text-xs text-body mt-1">
                            Max days per month (e.g. Work From Home = 2). Pending + approved count. Leave blank for no limit.
                        </p>
                    </div>

                    <div className="col-span-12 md:col-span-3 flex flex-col gap-2">
                        <label className="flex items-center gap-2 cursor-pointer mt-8">
                            <input
                                type="checkbox"
                                className="form-checkbox h-5 w-5 text-primary"
                                {...register("is_paid")}
                            />
                            <span className="text-black dark:text-white">Is Paid Leave?</span>
                        </label>
                    </div>

                    <div className="hidden col-span-12 md:col-span-6 flex flex-col gap-2">
                        <label className="flex items-center gap-2 cursor-pointer">
                            <input
                                type="checkbox"
                                className="form-checkbox h-5 w-5 text-primary"
                                {...register("requires_documentation")}
                            />
                            <span className="text-black dark:text-white">Requires Documentation?</span>
                        </label>
                    </div>
                    
                    <div className="col-span-12 md:col-span-3 flex flex-col gap-2">
                        <label className="flex items-center gap-2 cursor-pointer mt-8">
                            <input
                                type="checkbox"
                                className="form-checkbox h-5 w-5 text-primary"
                                defaultChecked={true}
                                {...register("is_active")}
                            />
                            <span className="text-black dark:text-white">Is Active?</span>
                        </label>
                    </div>

                  </div>
                </div>
              </div>
            </div>
            <div className="submit__btn text-center">
              <button
                type="submit"
                className="btn btn-primary"
                onClick={() => clearErrors()}
              >
                Submit
              </button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </>
  );
};

export default AddLeaveCategoryModal;
