import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";

import { registerUser } from "../services/authService";

import "./Register.css";

const registerSchema = z
  .object({
    name: z.string().trim().min(3, "Name must contain at least 3 characters"),
    email: z.string().trim().email("Enter a valid email"),
    password: z
      .string()
      .min(8, "Minimum 8 characters")
      .max(72, "Password is too long")
      .regex(/[A-Z]/, "One uppercase letter required")
      .regex(/[a-z]/, "One lowercase letter required")
      .regex(/[0-9]/, "One number required")
      .regex(/[^A-Za-z0-9]/, "One special character required"),

    confirmPassword: z.string(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });

export default function Register() {
  const [successMessage, setSuccessMessage] = useState("");

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      name: "",
      email: "",
      password: "",
      confirmPassword: "",
    },
  });

  const mutation = useMutation({
    mutationFn: registerUser,

    onSuccess: (response) => {
      setSuccessMessage(response.message);
      reset();
    },

    onError: (error) => {
      setSuccessMessage(
        error.response?.data?.message || "Something went wrong",
      );
    },
  });

  const onSubmit = (data) => {
    setSuccessMessage("");

    mutation.mutate(data);
  };

  return (
    <div className="register-container">
      <div className="register-card">
        <h1>Create Account</h1>

        <p className="subtitle">Register to access subscription plans</p>

        {successMessage && (
          <div
            className={mutation.isSuccess ? "success-message" : "error-message"}
          >
            {successMessage}
          </div>
        )}

        <form onSubmit={handleSubmit(onSubmit)}>
          <div className="form-group">
            <label>Full Name</label>

            <input
              type="text"
              placeholder="Enter your name"
              {...register("name")}
            />

            <small>{errors.name?.message}</small>
          </div>

          <div className="form-group">
            <label>Email Address</label>

            <input
              type="email"
              placeholder="Enter your email"
              {...register("email")}
            />

            <small>{errors.email?.message}</small>
          </div>

          <div className="form-group">
            <label>Password</label>

            <input
              type="password"
              placeholder="Enter password"
              {...register("password")}
            />

            <small>{errors.password?.message}</small>
          </div>

          <div className="form-group">
            <label>Confirm Password</label>

            <input
              type="password"
              placeholder="Confirm password"
              {...register("confirmPassword")}
            />

            <small>{errors.confirmPassword?.message}</small>
          </div>

          <button type="submit" disabled={mutation.isPending}>
            {mutation.isPending ? "Creating Account..." : "Register"}
          </button>
        </form>
      </div>
    </div>
  );
}
