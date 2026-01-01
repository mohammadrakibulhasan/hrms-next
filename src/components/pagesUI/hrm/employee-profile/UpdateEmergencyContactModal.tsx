import React from "react";
import { Dialog, DialogTitle, DialogContent } from "@mui/material";
import { useForm } from "react-hook-form";
import { IEmergenryContact } from "@/interface";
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
  emergencyContacts
}: statePropsType & {
  data?: any;
  departments?: any[];
  designations?: any[];
  emergencyContacts?: IEmergenryContact;
}) => {
  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
    setError,
    clearErrors,
    getValues, // Added getValues
  } = useForm<IEmergenryContact>();
  const handleToggle = () => setOpen(!open);

  // Handle submit
  const onSubmit = async (formData: IEmergenryContact) => {
    // Clear previous errors
    clearErrors();

    try {
      // Prepare the payload with both primary and secondary contacts
      const payload = {
        emergency_contacts: [
          {
            type: 'primary',
            name: formData.fullName || '',
            relationship: formData.relationship || '',
            phone: formData.phoneNumber || '',
            email: formData.emailAddress || '',
            address: formData.address || '',
          },
          {
            type: 'secondary',
            name: formData.secondaryFullName || '',
            relationship: formData.secondaryRelationship || '',
            phone: formData.secondaryPhoneNumber || '',
            email: formData.secondaryEmailAddress || '',
            address: formData.secondaryAddress || '',
          }
        ]
      };

      // Make API call to update emergency contacts
      const response = await apiService.put(`/tenant/user`, payload);

      // Show success toast
      toast.success("Emergency contact updated successfully!");
      reset();
      setTimeout(() => setOpen(false), 2000);
    } catch (error) {
      console.error('Error updating emergency contact:', error);
      let errorMessage = 'Failed to update emergency contact';

      // Handle Error object from apiService
      if (error instanceof Error && error.message.includes('HTTP 422:')) {
        try {
          const errorData = JSON.parse(error.message.split('HTTP 422: ')[1]);
          if (errorData.errors) {
            console.log('Setting errors for fields:', errorData.errors);
            // Set field-level errors for react-hook-form
            Object.entries(errorData.errors).forEach(([field, messages]) => {
              // Map backend error keys to frontend form fields
              // Backend Returns array: emergency_contacts[0] is primary, emergency_contacts[1] is secondary
              const fieldName =
                // Primary Contact Mappings (index 0)
                field === 'emergency_contacts.0.name' ? 'fullName' :
                  field === 'emergency_contacts.0.relationship' ? 'relationship' :
                    field === 'emergency_contacts.0.phone' ? 'phoneNumber' :
                      field === 'emergency_contacts.0.email' ? 'emailAddress' :
                        field === 'emergency_contacts.0.address' ? 'address' :
                          // Secondary Contact Mappings (index 1)
                          field === 'emergency_contacts.1.name' ? 'secondaryFullName' :
                            field === 'emergency_contacts.1.relationship' ? 'secondaryRelationship' :
                              field === 'emergency_contacts.1.phone' ? 'secondaryPhoneNumber' :
                                field === 'emergency_contacts.1.email' ? 'secondaryEmailAddress' :
                                  field === 'emergency_contacts.1.address' ? 'secondaryAddress' :
                                    // Fallback for flat structure if backend changes back or for legacy support
                                    field === 'primary_contact.full_name' ? 'fullName' :
                                      field === 'primary_contact.relationship' ? 'relationship' :
                                        field === 'primary_contact.phone_number' ? 'phoneNumber' :
                                          field === 'primary_contact.email_address' ? 'emailAddress' :
                                            field === 'primary_contact.address' ? 'address' :
                                              field === 'secondary_contact.full_name' ? 'secondaryFullName' :
                                                field === 'secondary_contact.relationship' ? 'secondaryRelationship' :
                                                  field === 'secondary_contact.phone_number' ? 'secondaryPhoneNumber' :
                                                    field === 'secondary_contact.email_address' ? 'secondaryEmailAddress' :
                                                      field === 'secondary_contact.address' ? 'secondaryAddress' : field;

              console.log(`Setting error for ${field} -> ${fieldName}:`, messages);
              setError(fieldName as any, {
                type: 'server',
                message: Array.isArray(messages) ? messages.join(', ') : String(messages)
              });
            });
            // Show only the main message in toast
            errorMessage = errorData.message || 'Validation errors occurred';
          } else if (errorData.message) {
            errorMessage = errorData.message;
          }
        } catch (parseError) {
          console.error('Failed to parse error:', parseError);
        }
      }
      // Handle object error with response property
      else if (error && typeof error === 'object' && 'response' in error) {
        const errorResponse: any = error.response;
        if (errorResponse?.data?.errors) {
          const errors = errorResponse.data.errors;
          const errorMessages = Object.entries(errors).map(([field, messages]) => {
            const fieldMessages = Array.isArray(messages) ? messages.join(', ') : messages;
            return `${field}: ${fieldMessages}`;
          }).join('\n');
          errorMessage = `Validation errors:\n${errorMessages}`;
        } else if (errorResponse?.data?.message) {
          errorMessage = errorResponse.data.message;
        }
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
                    required={false}
                    register={register("fullName")}
                    error={errors.fullName}
                    defaultValue={emergencyContacts?.fullName || ""}
                  />
                  {errors.fullName && (
                    <div className="text-red-500 text-sm mt-1">
                      {errors.fullName.message}
                    </div>
                  )}
                </div>
                <div className="col-span-12 md:col-span-6">
                  <InputField
                    label="Relationship"
                    id="relationship"
                    type="text"
                    required={false}
                    register={register("relationship")}
                    error={errors.relationship}
                    defaultValue={emergencyContacts?.relationship || ""}
                  />
                  {errors.relationship && (
                    <div className="text-red-500 text-sm mt-1">
                      {errors.relationship.message}
                    </div>
                  )}
                </div>
                <div className="col-span-12 md:col-span-6">
                  <InputField
                    label="Phone"
                    id="Phone"
                    type="text"
                    required={false}
                    register={register("phoneNumber")}
                    error={errors.phoneNumber}
                    defaultValue={emergencyContacts?.phoneNumber || ""}
                  />
                  {errors.phoneNumber && (
                    <div className="text-red-500 text-sm mt-1">
                      {errors.phoneNumber.message}
                    </div>
                  )}
                </div>
                <div className="col-span-12 md:col-span-6">
                  <InputField
                    label="Email Address"
                    id="emailAddress"
                    type="email"
                    required={false}
                    register={register("emailAddress")}
                    error={errors.emailAddress}
                    defaultValue={emergencyContacts?.emailAddress || ""}

                  />
                  {errors.emailAddress && (
                    <div className="text-red-500 text-sm mt-1">
                      {errors.emailAddress.message}
                    </div>
                  )}
                </div>

                <div className="col-span-12 md:col-span-6">
                  <InputField
                    label="Address"
                    id="address"
                    type="text"
                    required={false}
                    register={register("address")}
                    error={errors.address}
                    defaultValue={emergencyContacts?.address || ""}

                  />
                  {errors.address && (
                    <div className="text-red-500 text-sm mt-1">
                      {errors.address.message}
                    </div>
                  )}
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
                    register={register("secondaryFullName")}
                    required={false}
                    error={errors.secondaryFullName}
                    defaultValue={emergencyContacts?.secondaryFullName || ""}
                  />
                  {errors.secondaryFullName && (
                    <div className="text-red-500 text-sm mt-1">
                      {errors.secondaryFullName.message}
                    </div>
                  )}
                </div>
                <div className="col-span-12 md:col-span-6">
                  <InputField
                    label="Relationship"
                    id="secondaryRelationship"
                    type="text"
                    register={register("secondaryRelationship")}
                    required={false}
                    error={errors.secondaryRelationship}
                    defaultValue={emergencyContacts?.secondaryRelationship || ""}
                  />
                  {errors.secondaryRelationship && (
                    <div className="text-red-500 text-sm mt-1">
                      {errors.secondaryRelationship.message}
                    </div>
                  )}
                </div>
                <div className="col-span-12 md:col-span-6">
                  <InputField
                    label="Phone"
                    id="secondaryPhoneNumber"
                    type="text"
                    required={false}
                    register={register("secondaryPhoneNumber")}
                    error={errors.secondaryPhoneNumber}
                    defaultValue={emergencyContacts?.secondaryPhoneNumber || ""}
                  />
                  {errors.secondaryPhoneNumber && (
                    <div className="text-red-500 text-sm mt-1">
                      {errors.secondaryPhoneNumber.message}
                    </div>
                  )}
                </div>
                <div className="col-span-12 md:col-span-6">
                  <InputField
                    label="Email Address"
                    id="secondaryEmailAddress"
                    type="email"
                    register={register("secondaryEmailAddress")}
                    error={errors.secondaryEmailAddress}
                    defaultValue={emergencyContacts?.secondaryEmailAddress || ""}
                  />
                  {errors.secondaryEmailAddress && (
                    <div className="text-red-500 text-sm mt-1">
                      {errors.secondaryEmailAddress.message}
                    </div>
                  )}
                </div>
                <div className="col-span-12 md:col-span-6">
                  <InputField
                    label="Address"
                    id="secondaryAddress"
                    type="text"
                    register={register("secondaryAddress")}
                    error={errors.secondaryAddress}
                    defaultValue={emergencyContacts?.secondaryAddress || ""}
                  />
                  {errors.secondaryAddress && (
                    <div className="text-red-500 text-sm mt-1">
                      {errors.secondaryAddress.message}
                    </div>
                  )}
                </div>
              </div>
            </div>
            <div className="submit__btn text-center">
              <button className="btn btn-primary">Submit</button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </>
  );
};

export default UpdateEmergencyContactModal;
