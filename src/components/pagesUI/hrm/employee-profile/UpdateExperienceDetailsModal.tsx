"use client";
import React from "react";
import { Dialog, DialogTitle, DialogContent } from "@mui/material";
import { useForm, useFieldArray } from "react-hook-form";
import InputField from "@/components/elements/SharedInputs/InputField";
import { statePropsType } from "@/interface/common.interface";
import { toast } from "sonner";
import { apiService } from "@/services/apiService";

interface UpdateExperienceDetailsModalProps extends statePropsType {
  data?: any[];
  employeeId?: number;
  refetch?: () => void;
}

const UpdateExperienceDetailsModal = ({ open, setOpen, data, employeeId, refetch }: UpdateExperienceDetailsModalProps) => {
  const {
    register,
    control,
    handleSubmit,
    setError,
    clearErrors,
    formState: { errors },
  } = useForm<{ experiences: any[] }>({
    defaultValues: {
      experiences: data && data.length > 0 ? data.map((exp: any) => ({
        ...exp,
        company: exp.company || exp.company_name || "",
        start_date: exp.start_date ? exp.start_date.split('T')[0] : "",
        end_date: exp.end_date ? exp.end_date.split('T')[0] : "",
      })) : [{ company: "", designation: "", start_date: "", end_date: "" }]
    }
  });

  const { fields, append, remove } = useFieldArray({
    control,
    name: "experiences",
  });

  const handleToggle = () => setOpen(!open);

  const onSubmit = async (formData: { experiences: any[] }) => {
    clearErrors();
    try {
      const payload = {
        employee_id: employeeId,
        experiences: formData.experiences.map((exp: any) => ({
          company: exp.company,
          designation: exp.designation,
          start_date: exp.start_date,
          end_date: exp.end_date,
        }))
      };

      await apiService.put(`/tenant/users/${employeeId}`, payload);
      toast.success("Experience updated successfully!");
      if (refetch) refetch();
      setOpen(false);
    } catch (error: any) {
      console.error('Error updating experience:', error);
      let errorMessage = error?.message || "An error occurred while updating experience.";

      if (error?.response?.data?.errors) {
        Object.entries(error.response.data.errors).forEach(([field, messages]: [string, any]) => {
          // Clean up the error message by removing "experiences.X." prefix
          let cleanedMessage = Array.isArray(messages) ? messages.join(', ') : String(messages);
          cleanedMessage = cleanedMessage
            .replace(/experiences\.\d+\./g, '')
            .replace(/The\s+(\w+)\s+field/gi, 'The $1 field');

          setError(field as any, {
            type: 'server',
            message: cleanedMessage
          });
        });
        errorMessage = "Please fix the validation errors.";
      }

      toast.error(errorMessage);
    }
  };

  return (
    <>
      <Dialog open={open} onClose={handleToggle} fullWidth maxWidth="md"
        sx={{
          "& .MuiDialog-paper": {
            width: "800px",
          },
        }}
      >
        <DialogTitle>
          <div className="flex justify-between">
            <h5 className="modal-title">Experience Details</h5>
            <button
              onClick={handleToggle}
              type="button"
              className="bd-btn-close"
            >
              <i className="fa-solid fa-xmark-large"></i>
            </button>
          </div>
        </DialogTitle>
        <DialogContent className="common-scrollbar max-h-screen overflow-y-auto">
          <form onSubmit={handleSubmit(onSubmit, (err) => {
            console.error("Validation Errors:", err);
            toast.error("Please fix the validation errors.");
          })}>
            {fields.map((field, index) => (
              <div key={field.id} className="card__wrapper mb-[20px] relative">
                <div className="flex justify-between items-center mb-2.5">
                  <h6 className="card__sub-title">Experience {index + 1}</h6>
                  {fields.length > 1 && (
                    <button type="button" onClick={() => remove(index)} className="text-danger">
                      <i className="fa-solid fa-trash"></i>
                    </button>
                  )}
                </div>
                <div className="grid grid-cols-12 gap-x-6 maxXs:gap-x-0 gap-y-6">
                  <div className="col-span-12 md:col-span-6">
                    <InputField
                      label="Company Name"
                      id={`company_${index}`}
                      type="text"
                      register={register(`experiences.${index}.company` as const, { required: "Company Name is required" })}
                      error={(errors.experiences as any)?.[index]?.company}
                    />
                  </div>
                  <div className="col-span-12 md:col-span-6">
                    <InputField
                      label="Designation"
                      id={`designation_${index}`}
                      type="text"
                      register={register(`experiences.${index}.designation` as const, { required: "Designation is required" })}
                      error={(errors.experiences as any)?.[index]?.designation}
                    />
                  </div>
                  <div className="col-span-12 md:col-span-6">
                    <InputField
                      label="Period From"
                      id={`start_date_${index}`}
                      type="date"
                      register={register(`experiences.${index}.start_date` as const, { required: "Start Date is required" })}
                      error={(errors.experiences as any)?.[index]?.start_date}
                    />
                  </div>
                  <div className="col-span-12 md:col-span-6">
                    <InputField
                      label="Period To"
                      id={`end_date_${index}`}
                      type="date"
                      required={false}
                      register={register(`experiences.${index}.end_date` as const)}
                      error={(errors.experiences as any)?.[index]?.end_date}
                    />
                  </div>
                </div>
              </div>
            ))}

            <div className="mb-4">
              <button
                type="button"
                onClick={() => append({ company: "", designation: "", start_date: "", end_date: "" })}
                className="btn btn-outline-primary btn-sm"
              >
                <i className="fa-solid fa-plus mr-1"></i> Add More Experience
              </button>
            </div>

            <div className="submit__btn text-center">
              <button className="btn btn-primary" type="submit" onClick={() => clearErrors()}>
                Save Changes
              </button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </>
  );
};

export default UpdateExperienceDetailsModal;
