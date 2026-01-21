"use client";
import React, { useState } from "react";
import { toast } from "sonner";
import { authService, ChangePasswordRequest } from "@/services/authService";
import ErrorMessage from "@/components/error-message/ErrorMessage";

const ChangePassword = () => {
    const [isLoading, setIsLoading] = useState(false);
    const [formData, setFormData] = useState<ChangePasswordRequest>({
        current_password: "",
        password: "",
        password_confirmation: ""
    });
    const [errors, setErrors] = useState<any>({});
    const [showPassword, setShowPassword] = useState({
        current: false,
        new: false,
        confirm: false
    });

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: value
        }));
    };

    const togglePassword = (field: keyof typeof showPassword) => {
        setShowPassword(prev => ({ ...prev, [field]: !prev[field] }));
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setErrors({}); // Clear errors on submit

        if (formData.password !== formData.password_confirmation) {
            toast.error("New password and confirmation do not match");
            return;
        }

        setIsLoading(true);
        try {
            await authService.changePassword(formData);
            toast.success("Password changed successfully");
            setFormData({
                current_password: "",
                password: "",
                password_confirmation: ""
            });
        } catch (error: any) {
            console.error("Failed to change password:", error);

            if (error?.response?.status === 422 && error?.response?.data?.errors) {
                setErrors(error.response.data.errors);
                const message = error.response.data.message || "Validation failed";
                toast.error(message);
            } else {
                const errorMessage = error?.response?.data?.message || "Failed to change password. Please check your current password.";
                toast.error(errorMessage);
            }
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="col-span-12 md:col-span-6 xl:col-span-4">
            <div className="card__wrapper h-full">
                <div className="card__title-wrap flex items-center justify-between mb-[15px]">
                    <h5 className="card__heading-title">Change Password</h5>
                </div>
                <form onSubmit={handleSubmit}>
                    <div className="mb-4">
                        <label className="form__label mb-1">Current Password</label>
                        <div className="form__input relative">
                            <input
                                type={showPassword.current ? "text" : "password"}
                                name="current_password"
                                value={formData.current_password}
                                onChange={handleChange}
                                className="form-control"
                                required
                                placeholder="Enter current password"
                            />
                            <div className="pass-icon" onClick={() => togglePassword('current')}>
                                <i className={`fa-sharp fa-light ${showPassword.current ? "fa-eye" : "fa-eye-slash"}`}></i>
                            </div>
                        </div>
                        <ErrorMessage error={errors?.current_password?.[0]} />
                    </div>
                    <div className="mb-4">
                        <label className="form__label mb-1">New Password</label>
                        <div className="form__input relative">
                            <input
                                type={showPassword.new ? "text" : "password"}
                                name="password"
                                value={formData.password}
                                onChange={handleChange}
                                className="form-control"
                                required
                                placeholder="Enter new password"
                            />
                            <div className="pass-icon" onClick={() => togglePassword('new')}>
                                <i className={`fa-sharp fa-light ${showPassword.new ? "fa-eye" : "fa-eye-slash"}`}></i>
                            </div>
                        </div>
                        <ErrorMessage error={errors?.password?.[0]} />
                    </div>
                    <div className="mb-6">
                        <label className="form__label mb-1">Confirm New Password</label>
                        <div className="form__input relative">
                            <input
                                type={showPassword.confirm ? "text" : "password"}
                                name="password_confirmation"
                                value={formData.password_confirmation}
                                onChange={handleChange}
                                className="form-control"
                                required
                                placeholder="Confirm new password"
                            />
                            <div className="pass-icon" onClick={() => togglePassword('confirm')}>
                                <i className={`fa-sharp fa-light ${showPassword.confirm ? "fa-eye" : "fa-eye-slash"}`}></i>
                            </div>
                        </div>
                        <ErrorMessage error={errors?.password_confirmation?.[0]} />
                    </div>
                    <div className="flex justify-end">
                        <button
                            type="submit"
                            className="btn btn-primary"
                            disabled={isLoading}
                        >
                            {isLoading ? "Updating..." : "Update Password"}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default ChangePassword;
