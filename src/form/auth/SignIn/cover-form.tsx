"use client"
import ErrorMessage from '@/components/error-message/ErrorMessage';
import { ISignInForm } from '@/interface';
import { Checkbox, FormControlLabel } from '@mui/material';
import Link from 'next/link';
import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';
import { useAuth } from '@/contexts/AuthContext';
import { useRouter } from 'next/navigation';

const SignInCoverForm = () => {
    
    const [isPasswordVisible, setIsPasswordVisible] = useState(false);
    const { login } = useAuth();
    const router = useRouter();
    const {
        register,
        handleSubmit,
        formState: { errors },
    } = useForm<ISignInForm>();

    const resolvePostLoginRoute = (): string => {
        try {
            const raw = localStorage.getItem("user");
            if (!raw) return "/";
            const parsed = JSON.parse(raw) as { roles?: Array<{ name?: string }>; role?: string };
            const roleNames = new Set(
                [
                    ...(parsed.roles?.map((r) => (r.name || "").toLowerCase()) || []),
                    (parsed.role || "").toLowerCase(),
                ].filter(Boolean)
            );

            if (roleNames.has("finance") || roleNames.has("finance head")) {
                return "/sde/all-expenses";
            }

            if (roleNames.has("admin")) {
                return "/issues";
            }

            return "/";
        } catch {
            return "/";
        }
    };

    const onSubmit = async (data: ISignInForm) => {
        try {
            const success = await login(data.name, data.password);
            if (success) {
                toast.success("Sign In successfully");
                router.push(resolvePostLoginRoute());
            } else {
                toast.error("Invalid credentials");
            }
        } catch (error: unknown) {
            if (error instanceof Error) {
                toast.error(error.message);
            } else {
                toast.error("Something went wrong!");
            }
        }
    };
    //password visibility handle
    const togglePasswordVisibility = () => {
        setIsPasswordVisible(!isPasswordVisible);
    };

    return (
        <>
            <form onSubmit={handleSubmit(onSubmit)}>
                <div className="from__input-box">
                    <div className="form__input-title">
                        <label htmlFor="nameEmail">Email or Username</label>
                    </div>
                    <div className="form__input">
                        <input
                            className="form-control"
                            id="nameEmail"
                            type="text"
                            {...register("name", { required: "Email or Username is required" })}
                        />
                        <ErrorMessage error={errors.name} />
                    </div>
                </div>
                <div className="from__input-box">
                    <div className="form__input-title flex justify-between">
                        <label htmlFor="passwordInput">Password</label>
                        <Link href="/auth/forget-password">
                            <small>Forgot Password?</small>
                        </Link>
                    </div>
                    <div className="form__input">
                        <input
                            className="form-control"
                            type={isPasswordVisible ? "text" : "password"}
                            id="passwordInput"
                            {...register("password", { required: "Password is required" })}
                        />
                        <ErrorMessage error={errors.password} />
                        <div className="pass-icon" onClick={togglePasswordVisibility}>
                            <i className={`fa-sharp fa-light ${isPasswordVisible ? "fa-eye" : "fa-eye-slash"}`}></i>
                        </div>
                    </div>
                </div>
                <div className="mb-4">
                    <div className="form-check">
                        <FormControlLabel control={
                            <Checkbox className='custom-checkbox' {...register("rememberMe")} />
                        }
                            label="Remember Me"
                        />
                    </div>
                </div>
                <div className="mb-4">
                    <button className="btn btn-primary w-full" type="submit">Sign in</button>
                </div>
            </form>
        </>
    );
};

export default SignInCoverForm;