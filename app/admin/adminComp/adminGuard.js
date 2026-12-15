"use client";
import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useSelector } from "react-redux";

// Sirf screen chhupata hai. Asli hifazat backend par honi chahiye.
export default function AdminGuard({ children }) {
  const router = useRouter();
  const { user, ready } = useSelector((state) => state.products);
  const allowed = user?.role === "admin";

  useEffect(() => {
    if (ready && !allowed) router.replace("/login");
  }, [ready, allowed, router]);

  return allowed ? children : <p className="p-6 text-center">Checking...</p>;
}
