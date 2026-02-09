import React from "react";
import { Dialog, DialogTitle, DialogContent } from "@mui/material";
import { useForm } from "react-hook-form";
import { IBankAccount } from "@/interface";
import InputField from "@/components/elements/SharedInputs/InputField";
import { statePropsType } from "@/interface/common.interface";
import { toast } from "sonner";
import { apiService } from "@/services/apiService";

interface UpdateBankAccountModalProps extends statePropsType {
  data?: any[];
  employeeId?: number;
  refetch?: () => void;
}

const UpdateBankAccountModal = ({ open, setOpen, data, employeeId, refetch }: UpdateBankAccountModalProps) => {
  const bankAccount = data && data.length > 0 ? data[0] : {};

  const {
    register,
    handleSubmit,
    setError,
    clearErrors,
    formState: { errors },
  } = useForm<IBankAccount>({
    defaultValues: {
      account_holder: bankAccount.account_holder || bankAccount.account_holder_name || "",
      account_number: bankAccount.account_number || "",
      bank_name: bankAccount.bank_name || "",
      branch_name: bankAccount.branch_name || "",
      swift_code: bankAccount.swift_code || "",
    }
  });
  const handleToggle = () => setOpen(!open);

  //handle submit form
  const onSubmit = async (formData: IBankAccount) => {
    clearErrors();
    try {
      const payload = {
        employee_id: employeeId,
        bank_accounts: [formData]
      };
      await apiService.put(`/tenant/users/${employeeId}`, payload);
      toast.success("Bank Account updated successfully!");
      if (refetch) refetch();
      setOpen(false);
    } catch (error: any) {
      console.error('Error updating bank account:', error);
      let errorMessage = error?.message || "An error occurred while updating bank account.";

      if (error?.response?.data?.errors) {
        Object.entries(error.response.data.errors).forEach(([field, messages]: [string, any]) => {
          // Map backend field names to frontend if they differ
          // In this modal, bank_accounts.0.account_holder should map to account_holder
          let formField = field;
          if (field.startsWith('bank_accounts.0.')) {
            formField = field.replace('bank_accounts.0.', '');
          }

          // Clean up the error message by removing "bank_accounts.0." prefix
          let cleanedMessage = Array.isArray(messages) ? messages.join(', ') : String(messages);
          cleanedMessage = cleanedMessage
            .replace(/bank_accounts\.\d+\./gi, '')
            .replace(/The\s+(\w+)\s+field/gi, 'The $1 field');

          setError(formField as any, {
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
      <Dialog open={open} onClose={handleToggle} fullWidth maxWidth="sm">
        <DialogTitle>
          <div className="flex justify-between">
            <h5 className="modal-title">Bank Account Information</h5>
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
              <div className="grid grid-cols-12 gap-y-6 justify-center align-center">
                <div className="col-span-12">
                  <InputField
                    label="Account Holder Name"
                    id="account_holder"
                    type="text"
                    register={register("account_holder", { required: "Account Holder Name is required" })}
                    error={errors.account_holder as any}
                  />
                </div>
                <div className="col-span-12">
                  <InputField
                    label="Account Number"
                    id="account_number"
                    type="text"
                    register={register("account_number", { required: "Account Number is required" })}
                    error={errors.account_number as any}
                  />
                </div>
                <div className="col-span-12">
                  <InputField
                    label="Bank Name"
                    id="bank_name"
                    type="text"
                    register={register("bank_name", { required: "Bank Name is required" })}
                    error={errors.bank_name as any}
                  />
                </div>
                <div className="col-span-12">
                  <InputField
                    label="Branch Name"
                    id="branch_name"
                    type="text"
                    required={false}
                    register={register("branch_name")}
                    error={errors.branch_name as any}
                  />
                </div>
                <div className="col-span-12">
                  <InputField
                    label="SWIFT Code"
                    id="swift_code"
                    type="text"
                    required={false}
                    register={register("swift_code")}
                    error={errors.swift_code as any}
                  />
                </div>
              </div>
            </div>
            <div className="submit__btn text-center">
              <button className="btn btn-primary" type="submit" onClick={() => clearErrors()}>
                Submit
              </button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </>
  );
};

export default UpdateBankAccountModal;
