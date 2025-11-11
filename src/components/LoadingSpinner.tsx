"use client";

import { motion } from "framer-motion";

interface LoadingSpinnerProps {
  text?: string;
  size?: "sm" | "md" | "lg";
  className?: string;
}

export default function LoadingSpinner({
  text = "Loading...",
  size = "md",
  className = "",
}: LoadingSpinnerProps) {
  const sizeClasses = {
    sm: "h-6 w-6",
    md: "h-12 w-12",
    lg: "h-16 w-16",
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className={`flex justify-center items-center py-20 ${className}`}
    >
      <div
        className={`animate-spin rounded-full border-b-2 border-emerald-600 ${sizeClasses[size]}`}
      ></div>
      {text && <p className="text-gray-400 ml-4">{text}</p>}
    </motion.div>
  );
}
