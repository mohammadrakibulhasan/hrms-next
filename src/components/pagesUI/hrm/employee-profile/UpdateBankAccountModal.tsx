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
    formState: { errors },
  } = useForm<IBankAccount>({
    defaultValues: {
      account_holder_name: bankAccount.account_holder_name || "",
      account_number: bankAccount.account_number || "",
      bank_name: bankAccount.bank_name || "",
      branch_name: bankAccount.branch_name || "",
      swift_code: bankAccount.swift_code || "",
    }
  });
  const handleToggle = () => setOpen(!open);

  //handle submit form
  const onSubmit = async (formData: IBankAccount) => {
    try {
      const payload = {
        bank_accounts: [formData]
      };
      await apiService.put(`/tenant/users/${employeeId}`, payload);
      toast.success("Bank Account updated successfully!");
      if (refetch) refetch();
      setOpen(false);
    } catch (error: any) {
      toast.error(error?.message || "An error occurred while updating bank account.");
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
                    id="account_holder_name"
                    type="text"
                    required={false}
                    register={register("account_holder_name")}
                    error={errors.account_holder_name as any}
                  />
                </div>
                <div className="col-span-12">
                  <InputField
                    label="Account Number"
                    id="account_number"
                    type="text"
                    required={false}
                    register={register("account_number")}
                    error={errors.account_number as any}
                  />
                </div>
                <div className="col-span-12">
                  <InputField
                    label="Bank Name"
                    id="bank_name"
                    type="text"
                    required={false}
                    register={register("bank_name")}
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

export default UpdateBankAccountModal;
