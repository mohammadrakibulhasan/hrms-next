import React from "react";
import { Dialog, DialogTitle, DialogContent } from "@mui/material";
import { useForm } from "react-hook-form";
import { IEmergencyContact } from "@/interface";
import InputField from "@/components/elements/SharedInputs/InputField";
import { statePropsType } from "@/interface/common.interface";
import { toast } from "sonner";
import { apiService } from "@/services/apiService";

const UpdateEmergencyContactModal = ({
  open,
  setOpen,
  data,
  departments,
  designations,
  emergencyContacts,
  employeeId,
  refetch
}: statePropsType & {
  data?: any;
  departments?: any[];
  designations?: any[];
  emergencyContacts?: any;
  employeeId?: number;
  refetch?: () => void;
}) => {
  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
    setError,
    clearErrors,
    getValues, // Added getValues
  } = useForm<any>();
  const handleToggle = () => setOpen(!open);

  // Handle submit
  const onSubmit = async (formData: any) => {
    // Clear previous errors
    clearErrors();

    try {
      // Prepare the payload with primary contact and conditional secondary contact
      const emergencyContacts = [
        {
          type: 'primary',
          name: formData.fullName || '',
          relationship: formData.relationship || '',
          phone: formData.phoneNumber || '',
          email: formData.emailAddress || '',
          address: formData.address || '',
        }
      ];

      // Only add secondary contact if at least one field has a value
      const hasSecondaryData =
        formData.secondaryFullName?.trim() ||
        formData.secondaryRelationship?.trim() ||
        formData.secondaryPhoneNumber?.trim() ||
        formData.secondaryEmailAddress?.trim() ||
        formData.secondaryAddress?.trim();

      if (hasSecondaryData) {
        emergencyContacts.push({
          type: 'secondary',
          name: formData.secondaryFullName || '',
          relationship: formData.secondaryRelationship || '',
          phone: formData.secondaryPhoneNumber || '',
          email: formData.secondaryEmailAddress || '',
          address: formData.secondaryAddress || '',
        });
      }

      const payload = {
        employee_id: employeeId,
        emergency_contacts: emergencyContacts
      };

      // Make API call to update emergency contacts
      await apiService.put(`/tenant/users/${employeeId}`, payload);

      // Show success toast
      toast.success("Emergency contact updated successfully!");
      if (refetch) refetch();
      setOpen(false);
    } catch (error: any) {
      console.error('Error updating emergency contact:', error);
      let errorMessage = error?.message || 'Failed to update emergency contact';

      if (error?.response?.data?.errors) {
        Object.entries(error.response.data.errors).forEach(([field, messages]: [string, any]) => {
          // Map backend error keys to frontend form fields
          const fieldName =
            field === 'emergency_contacts.0.name' ? 'fullName' :
              field === 'emergency_contacts.0.relationship' ? 'relationship' :
                field === 'emergency_contacts.0.phone' ? 'phoneNumber' :
                  field === 'emergency_contacts.0.email' ? 'emailAddress' :
                    field === 'emergency_contacts.0.address' ? 'address' :
                      field === 'emergency_contacts.1.name' ? 'secondaryFullName' :
                        field === 'emergency_contacts.1.relationship' ? 'secondaryRelationship' :
                          field === 'emergency_contacts.1.phone' ? 'secondaryPhoneNumber' :
                            field === 'emergency_contacts.1.email' ? 'secondaryEmailAddress' :
                              field === 'emergency_contacts.1.address' ? 'secondaryAddress' : field;

          // Clean up the error message by removing "emergency_contacts.0." or "emergency_contacts.1." prefix
          let cleanedMessage = Array.isArray(messages) ? messages.join(', ') : String(messages);
          cleanedMessage = cleanedMessage
            .replace(/emergency_contacts\.\d+\./g, '')
            .replace(/The\s+field/g, 'This field');

          setError(fieldName as any, {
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
      <Dialog open={open} onClose={handleToggle} fullWidth maxWidth="md">
        <DialogTitle>
          <div className="flex justify-between">
            <h5 className="modal-title">Emergency Contact</h5>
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
          <form onSubmit={handleSubmit(onSubmit, (errors) => {
            // Allow submission even with validation errors to let backend handle it or logic to retry
            onSubmit(getValues());
          })}>
            <div className="card__wrapper">
              <h6 className="card__sub-title mb-2.5">Primary Contact</h6>
              <div className="grid grid-cols-12 gap-x-6 maxXs:gap-x-0 gap-y-6">
                <div className="col-span-12 md:col-span-6">
                  <div className="hidden">
                    <InputField
                      label="Type"
                      id="type"
                      type="text"
                      disabled={true}
                      defaultValue="primary"
                    />
                  </div>


                  <InputField
                    label="Full Name"
                    id="fullName"
                    type="text"
                    register={register("fullName", { required: "Full Name is required" })}
                    error={errors.fullName as any}
                    defaultValue={emergencyContacts?.fullName || ""}
                  />
                </div>
                <div className="col-span-12 md:col-span-6">
                  <InputField
                    label="Relationship"
                    id="relationship"
                    type="text"
                    register={register("relationship", { required: "Relationship is required" })}
                    error={errors.relationship as any}
                    defaultValue={emergencyContacts?.relationship || ""}
                  />
                </div>
                <div className="col-span-12 md:col-span-6">
                  <InputField
                    label="Phone"
                    id="Phone"
                    type="text"
                    register={register("phoneNumber", { required: "Phone is required" })}
                    error={errors.phoneNumber as any}
                    defaultValue={emergencyContacts?.phoneNumber || ""}
                  />
                </div>
                <div className="col-span-12 md:col-span-6">
                  <InputField
                    label="Email Address"
                    id="emailAddress"
                    type="email"
                    required={false}
                    register={register("emailAddress")}
                    error={errors.emailAddress as any}
                    defaultValue={emergencyContacts?.emailAddress || ""}

                  />
                </div>

                <div className="col-span-12 md:col-span-6">
                  <InputField
                    label="Address"
                    id="address"
                    type="text"
                    required={false}
                    register={register("address")}
                    error={errors.address as any}
                    defaultValue={emergencyContacts?.address || ""}

                  />
                </div>
              </div>
            </div>
            <div className="card__wrapper">
              <h6 className="card__sub-title mb-2.5">Secondary Contact</h6>
              <div className="grid grid-cols-12 gap-x-6 maxXs:gap-x-0 gap-y-6">
                <div className="col-span-12 md:col-span-6">
                  <div className="hidden">
                    <InputField
                      label="Type"
                      id="type"
                      type="text"
                      disabled={true}
                      defaultValue="secondary"

                    />
                  </div>
                  <InputField
                    label="Full Name"
                    id="secondaryFullName"
                    type="text"
                    required={false}
                    register={register("secondaryFullName")}
                    error={errors.secondaryFullName as any}
                    defaultValue={emergencyContacts?.secondaryFullName || ""}
                  />
                </div>
                <div className="col-span-12 md:col-span-6">
                  <InputField
                    label="Relationship"
                    id="secondaryRelationship"
                    type="text"
                    required={false}
                    register={register("secondaryRelationship")}
                    error={errors.secondaryRelationship as any}
                    defaultValue={emergencyContacts?.secondaryRelationship || ""}
                  />
                </div>
                <div className="col-span-12 md:col-span-6">
                  <InputField
                    label="Phone"
                    id="secondaryPhoneNumber"
                    type="text"
                    required={false}
                    register={register("secondaryPhoneNumber")}
                    error={errors.secondaryPhoneNumber as any}
                    defaultValue={emergencyContacts?.secondaryPhoneNumber || ""}
                  />
                </div>
                <div className="col-span-12 md:col-span-6">
                  <InputField
                    label="Email Address"
                    id="secondaryEmailAddress"
                    type="email"
                    required={false}
                    register={register("secondaryEmailAddress")}
                    error={errors.secondaryEmailAddress as any}
                    defaultValue={emergencyContacts?.secondaryEmailAddress || ""}
                  />
                </div>
                <div className="col-span-12 md:col-span-6">
                  <InputField
                    label="Address"
                    id="secondaryAddress"
                    type="text"
                    required={false}
                    register={register("secondaryAddress")}
                    error={errors.secondaryAddress as any}
                    defaultValue={emergencyContacts?.secondaryAddress || ""}
                  />
                </div>
              </div>
              <div className="submit__btn text-center mt-6">
                <button className="btn btn-primary">Submit</button>
              </div>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </>
  );
};

export default UpdateEmergencyContactModal;
