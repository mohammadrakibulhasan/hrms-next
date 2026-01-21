"use client"
import ErrorMessage from '@/components/error-message/ErrorMessage';
import { IResetPasswordForm } from '@/interface';
import { authService } from '@/services/authService';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';

const ResetPasswordCoverForm = () => {
    const [isPasswordVisible, setIsPasswordVisible] = useState(false);
    const [isConfirmPasswordVisible, setIsConfirmPasswordVisible] = useState(false);

    const searchParams = useSearchParams();
    const router = useRouter();
    const token = searchParams.get('token');
    const email = searchParams.get('email');

    const {
        register,
        handleSubmit,
        watch,
        setError,
        formState: { errors, isSubmitting },
    } = useForm<IResetPasswordForm>();

    const onSubmit = async (data: IResetPasswordForm) => {
        if (!token || !email) {
            toast.error("Invalid password reset link.");
            return;
        }

        try {
            await authService.resetPassword({
                token,
                email,
                password: data.password,
                password_confirmation: data.password2,
            });
            toast.success("Password reset successfully");
            setTimeout(() => {
                router.push('/auth/sign-in');
            }, 2000);
        } catch (error: any) {
            if (error.response && error.response.data) {
                const errorData = error.response.data;
                if (errorData.errors) {
                    Object.keys(errorData.errors).forEach((key) => {
                        setError(key as keyof IResetPasswordForm, {
                            type: "server",
                            message: errorData.errors[key][0]
                        });
                    });
                }
                toast.error(errorData.message || "Something went wrong!");
            } else if (error instanceof Error) {
                toast.error(error.message);
            } else {
                toast.error("Something went wrong!");
            }
        }
    };
    //handle password visible toggle
    const togglePasswordVisibility = () => {
        setIsPasswordVisible(!isPasswordVisible);
    };

    const toggleConfirmPasswordVisibility = () => {
        setIsConfirmPasswordVisible(!isConfirmPasswordVisible);
    };
    return (
        <>
            <form onSubmit={handleSubmit(onSubmit)}>
                <div className="from__input-box">
                    <div className="form__input-title">
                        <label htmlFor="passwordInput">New Password</label>
                    </div>
                    <div className="form__input">
                        <input
                            className="form-control"
                            type={isPasswordVisible ? "text" : "password"}
                            id="passwordInput"
                            {...register("password", {
                                required: "Password is required",
                                minLength: { value: 6, message: "Password must be at least 6 characters" }
                            })}
                        />
                        <ErrorMessage error={errors.password} />
                        <div className="pass-icon" onClick={togglePasswordVisibility}>
                            <i className={`fa-sharp fa-light ${isPasswordVisible ? "fa-eye" : "fa-eye-slash"}`}></i>
                        </div>
                    </div>
                </div>
                <div className="from__input-box">
                    <div className="form__input-title">
                        <label htmlFor="passwordInput2">Confirm Password</label>
                    </div>
                    <div className="form__input">
                        <input
                            className="form-control"
                            type={isConfirmPasswordVisible ? "text" : "password"}
                            {...register("password2", {
                                required: "Please confirm your password",
                                validate: value => value === watch("password") || "Passwords do not match",
                            })}
                        />

                        <ErrorMessage error={errors.password2} />
                        <div className="pass-icon" onClick={toggleConfirmPasswordVisibility}>
                            <i className={`fa-sharp fa-light ${isConfirmPasswordVisible ? "fa-eye" : "fa-eye-slash"}`}></i>
                        </div>
                    </div>
                </div>
                <div className="mb-4">
                    <button className="btn btn-primary w-full" type="submit">Set new password</button>
                </div>
                <div className="text-center">
                    <Link href="/auth/sign-in">Back to login</Link>
                </div>
            </form>
        </>
    );
};

export default ResetPasswordCoverForm;