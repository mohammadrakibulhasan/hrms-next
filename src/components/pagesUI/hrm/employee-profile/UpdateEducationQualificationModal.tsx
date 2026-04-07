"use client";
import React from "react";
import { Dialog, DialogTitle, DialogContent } from "@mui/material";
import { useForm, useFieldArray } from "react-hook-form";
import InputField from "@/components/elements/SharedInputs/InputField";
import FormLabel from "@/components/elements/SharedInputs/FormLabel";
import { statePropsType } from "@/interface/common.interface";
import { toast } from "sonner";
import { apiService } from "@/services/apiService";

interface UpdateEducationQualificationModalProps extends statePropsType {
  data?: any[];
  employeeId?: number;
  refetch?: () => void;
}

const UpdateEducationQualificationModal = ({ open, setOpen, data, employeeId, refetch }: UpdateEducationQualificationModalProps) => {
  const {
    register,
    control,
    handleSubmit,
    setError,
    clearErrors,
    formState: { errors },
  } = useForm<{ educations: any[] }>({
    defaultValues: {
      educations: data && data.length > 0 ? data.map((edu: any) => ({
        ...edu,
        start_year: edu.start_year || (edu.start_date ? new Date(edu.start_date).getFullYear().toString() : ""),
        end_year: edu.end_year || (edu.end_date ? new Date(edu.end_date).getFullYear().toString() : ""),
        type: edu.type || "academic",
      })) : [{ institution: "", degree: "", start_year: "", end_year: "", type: "academic" }]
    }
  });

  const { fields, append, remove } = useFieldArray({
    control,
    name: "educations",
  });

  const handleToggle = () => setOpen(!open);

  const onSubmit = async (formData: { educations: any[] }) => {
    clearErrors();
    try {
      const payload = {
        employee_id: employeeId,
        educations: formData.educations.map((edu: any) => ({
          institution: edu.institution || '',
          degree: edu.degree || '',
          start_year: edu.start_year?.toString().trim() || null,
          end_year: edu.end_year?.toString().trim() || null,
          type: edu.type || 'academic',
        }))
      };

      await apiService.put(`/tenant/users/${employeeId}`, payload);
      toast.success("Education qualification updated successfully!");
      if (refetch) refetch();
      setOpen(false);
    } catch (error: any) {
      console.error('Error updating education:', error);
      let errorMessage = error?.message || "An error occurred while updating education.";

      if (error?.response?.data?.errors) {
        Object.entries(error.response.data.errors).forEach(([field, messages]: [string, any]) => {
          // Clean up the error message by removing "educations.X." prefix
          let cleanedMessage = Array.isArray(messages) ? messages.join(', ') : String(messages);
          cleanedMessage = cleanedMessage
            .replace(/educations\.\d+\./g, '')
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
            <h5 className="modal-title">Education Qualification</h5>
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
                  <h6 className="card__sub-title">Education {index + 1}</h6>
                  {fields.length > 1 && (
                    <button type="button" onClick={() => remove(index)} className="text-danger">
                      <i className="fa-solid fa-trash"></i>
                    </button>
                  )}
                </div>
                <div className="grid grid-cols-12 gap-x-6 maxXs:gap-x-0 gap-y-6">
                  <div className="col-span-12 md:col-span-6">
                    <InputField
                      label="Type"
                      id={`type_${index}`}
                      type="text"
                      register={register(`educations.${index}.type` as const, { required: "Type is required" })}
                      error={(errors.educations as any)?.[index]?.type}
                      defaultValue="academic"
                    />
                  </div>
                  
                  <div className="col-span-12 md:col-span-6">
                    <InputField
                      label="Institution Name"
                      id={`institution_${index}`}
                      type="text"
                      register={register(`educations.${index}.institution` as const)}
                      error={(errors.educations as any)?.[index]?.institution}
                    />
                  </div>
                  <div className="col-span-12 md:col-span-6">
                    <InputField
                      label="Degree"
                      id={`degree_${index}`}
                      type="text"
                      register={register(`educations.${index}.degree` as const)}
                      error={(errors.educations as any)?.[index]?.degree}
                    />
                  </div>
                  <div className="col-span-12 md:col-span-6">
                    <InputField
                      label="Start Year"
                      id={`start_year_${index}`}
                      type="text"
                      required={false}
                      register={register(`educations.${index}.start_year` as const)}
                      error={(errors.educations as any)?.[index]?.start_year}
                    />
                  </div>
                  <div className="col-span-12 md:col-span-6">
                    <InputField
                      label="End Year"
                      id={`end_year_${index}`}
                      type="text"
                      required={false}
                      register={register(`educations.${index}.end_year` as const)}
                      error={(errors.educations as any)?.[index]?.end_year}
                    />
                  </div>
                </div>
              </div>
            ))}

            <div className="mb-4">
              <button
                type="button"
                onClick={() => append({ institution: "", degree: "", start_year: "", end_year: "", type: "academic" })}
                className="btn btn-outline-primary btn-sm"
              >
                <i className="fa-solid fa-plus mr-1"></i> Add More Education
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

export default UpdateEducationQualificationModal;
