import { SiteLayout } from "@/components/site/SiteLayout";
import React, { useState } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import { login } from "@/api/Index";
import { motion } from "framer-motion";
import Swal from "sweetalert2";
const Login = () => {
  const [formData, setFormData] = useState({
    username: "",
    password: "",
  });
  const navigate=useNavigate()

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  };

 const handleSubmit = async (e: React.FormEvent) => {
  e.preventDefault();

  const payload = {
    ...formData,
  };

  console.log("LOGIN PAYLOAD:", payload);

  try {
    const response = await fetch(login, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
    });

    const result = await response.json();

    console.log("LOGIN RESPONSE:", result);

    if (result.status === true) {
      sessionStorage.setItem("user_id", result.data.user_id);

      await Swal.fire({
        icon: "success",
        title: "Login Successful!",
        text: "Welcome back.",
        timer: 1500,
        showConfirmButton: false,
      });

      navigate("/myprofile", {
        state: {
          user_id: result.data.user_id,
        },
      });
    } else {
      Swal.fire({
        icon: "error",
        title: "Login Failed",
        text: result.message || "Invalid email or password.",
        confirmButtonText: "OK",
      });
    }
  } catch (error) {
    console.error("Login error:", error);

    Swal.fire({
      icon: "error",
      title: "Something went wrong",
      text: "Please try again later.",
      confirmButtonText: "OK",
    });
  }
};

  return (
    <SiteLayout>
      <section className="container-page flex items-center justify-center py-16">
        <motion.div
          initial={{ opacity: 0, y: 25 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="w-full max-w-md rounded-3xl bg-card p-8 shadow-xl border border-border"
        >
          <h2 className="text-3xl font-bold text-center mb-2">
            Welcome Back
          </h2>

          <p className="text-center text-muted-foreground mb-8">
            Login to continue.
          </p>

          <form onSubmit={handleSubmit} className="space-y-5">
            <FInput
              placeholder="Email"
              name="username"
              value={formData.username}
              type="email"
              onChange={handleChange}
            />

            <FInput
              placeholder="password"
              name="password"
              type="password"
              value={formData.password}
              onChange={handleChange}
            />

            <button
              type="submit"
              className="w-full rounded-xl bg-primary py-3 text-white font-semibold hover:opacity-90 transition"
            >
              Login
            </button>
          </form>

          <div className="mt-6 text-center text-sm text-muted-foreground">
            Don't have an account?{" "}
            <a href="/" className="text-primary font-semibold">
              Register
            </a>
          </div>
        </motion.div>
      </section>
    </SiteLayout>
  );
};

function FInput(props: React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input
      {...props}
      className="w-full rounded-xl border border-input bg-background px-4 py-3 text-sm outline-none transition focus:ring-2 focus:ring-primary"
    />
  );
}

export default Login;