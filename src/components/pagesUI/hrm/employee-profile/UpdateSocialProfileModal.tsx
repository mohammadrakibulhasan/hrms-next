"use client";
import React from "react";
import { Dialog, DialogTitle, DialogContent } from "@mui/material";
import { ISocialLinks } from "@/interface";
import { useForm } from "react-hook-form";
import { statePropsType } from "@/interface/common.interface";
import { toast } from "sonner";
import InputField from "@/components/elements/SharedInputs/InputField";
import { apiService } from "@/services/apiService";

interface UpdateSocialProfileModalProps extends statePropsType {
  data?: any;
  employeeId?: number;
  refetch?: () => void;
}

const UpdateSocialProfileModal = ({ open, setOpen, data, employeeId, refetch }: UpdateSocialProfileModalProps) => {
  const { register, handleSubmit, reset, setError, formState: { errors } } = useForm<any>({
    defaultValues: {
      linkedin: data?.linkedin || "",
      twitter: data?.twitter || "",
      facebook: data?.facebook || "",
      instagram: data?.instagram || "",
      whatsapp: data?.whatsapp || "",
    }
  });

  const handleToggle = () => setOpen(!open);

  const onSubmit = async (formData: any) => {
    try {
      const payload = {
        social_links: formData
      };

      await apiService.put(`/tenant/users/${employeeId}`, payload);

      toast.success("Social profile updated successfully!");
      if (refetch) refetch();
      setOpen(false);
    } catch (error: any) {
      console.error('Error updating social profile:', error);
      let errorMessage = error?.message || "An error occurred while updating social profile.";

      if (error?.response?.data?.errors) {
        Object.entries(error.response.data.errors).forEach(([field, messages]: [string, any]) => {
          // Map backend error keys to frontend form fields
          let formField = field;
          if (field.startsWith('social_links.')) {
            formField = field.replace('social_links.', '');
          }

          setError(formField as any, {
            type: 'server',
            message: Array.isArray(messages) ? messages.join(', ') : String(messages)
          });
        });
        errorMessage = "Please fix the validation errors.";
      }

      toast.error(errorMessage);
    }
  };

  return (
    <>
      <Dialog open={open} onClose={handleToggle} fullWidth maxWidth="sm"
        sx={{
          "& .MuiDialog-paper": {
            width: "500px",
          },
        }}
      >
        <DialogTitle>
          <div className="flex justify-between">
            <h5 className="modal-title">Social Profile</h5>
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
          <form onSubmit={handleSubmit(onSubmit)}>
            <div className="card__wrapper mb-[20px]">
              <div className="grid grid-cols-12 gap-x-6 maxXs:gap-x-0 gap-y-6 items-center justify-center">
                <div className="col-span-12">
                  <InputField
                    label="Linkedin URL"
                    id="linkedin"
                    type="text"
                    required={false}
                    register={register("linkedin")}
                    error={errors.linkedin as any}
                  />
                </div>
                <div className="col-span-12">
                  <InputField
                    label="Twitter URL"
                    id="twitter"
                    type="text"
                    required={false}
                    register={register("twitter")}
                    error={errors.twitter as any}
                  />
                </div>
                <div className="col-span-12">
                  <InputField
                    label="Facebook URL"
                    id="facebook"
                    type="text"
                    required={false}
                    register={register("facebook")}
                    error={errors.facebook as any}
                  />
                </div>
                <div className="col-span-12">
                  <InputField
                    label="Instagram URL"
                    id="instagram"
                    type="text"
                    required={false}
                    register={register("instagram")}
                    error={errors.instagram as any}
                  />
                </div>
                <div className="col-span-12">
                  <InputField
                    label="WhatsApp Number"
                    id="whatsapp"
                    type="text"
                    required={false}
                    register={register("whatsapp")}
                    error={errors.whatsapp as any}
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

export default UpdateSocialProfileModal;
