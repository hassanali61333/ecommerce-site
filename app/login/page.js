"use client"
import Link from "next/link";
import { useState } from "react";
import { loginUser } from "../services/userService.js";
import { toast } from "react-toastify";
import { setuser } from "../redux/productSlice.js";
import { useDispatch } from "react-redux";
import { useRouter } from "next/navigation";
import Navbar from "../components/navbar.js";
import Footer from "../components/footer.js";
import { subscribeToPush } from "../services/userService.js"; // Import the subscribeToPush function
import {     FaSpinner , FaEnvelope, FaEye, FaEyeSlash, FaLock } from "react-icons/fa";
export default function Login() {
  const [toggle, setToggle] = useState(false);
  const [email, setemail] = useState("");
  const [password, setpassword] = useState("");
  const dispatch = useDispatch();
  const router = useRouter();
  const [loading, setLoading] = useState(false);



const urlBase64ToUint8Array = (base64String) => {
  const padding = "=".repeat((4 - (base64String.length % 4)) % 4);

  const base64 = (base64String + padding)
    .replace(/-/g, "+")
    .replace(/_/g, "/");

  const rawData = window.atob(base64);

  return Uint8Array.from([...rawData].map((char) => char.charCodeAt(0)));
};

const subscribeAdminToPush = async (userID) => {
  try {

    if (!("Notification" in window)) {
      return;
    }

    if (!("serviceWorker" in navigator)) {
      return;
    }

    if (!("PushManager" in window)) {
      return;
    }


    // Permission
    let permission = Notification.permission;

    if (permission === "default") {
      permission = await Notification.requestPermission();
    }


    if (permission !== "granted") {
      return;
    }

    // Register Service Worker
    const registration = await navigator.serviceWorker.register("/sw.js");


    await navigator.serviceWorker.ready;


    // VAPID key
    const vapidKey = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY;


    if (!vapidKey) {
      console.error("❌ VAPID public key missing");
      return;
    }

    const applicationServerKey =
      urlBase64ToUint8Array(vapidKey);

    // Check existing subscription
    let subscription =
      await registration.pushManager.getSubscription();

    if (!subscription) {
      subscription =
        await registration.pushManager.subscribe({
          userVisibleOnly: true,
          applicationServerKey,
        });
    }


    // Save MongoDB
    const response = await subscribeToPush(
      userID,
      subscription.toJSON()
    );
    toast.success("Push subscription saved successfully!");


  } catch (error) {
    console.error(
      "❌ Push setup error:",
      error
    );
  }
};
const handlelogin = async () => {
  if (loading) return; // double click se bachao

  setLoading(true);
  try {
    const response = await loginUser({ email, password });
    toast.success("Login successful");
    dispatch(setuser(response.data.data));
    localStorage.setItem("user", JSON.stringify(response.data.data));
    const role = response.data.data.role;
    console.log("User role:", role); // Log the role to check its value

    if (role === "admin") {
      subscribeAdminToPush(response.data.data._id);
      router.push("/admin");
    } else {
      router.push("/product");
    }
  } catch (err) {
    toast.error(err.response?.data?.message || err.message || "Login failed");
  } finally {
    setLoading(false);
  }
};

  return (
    <>
    <Navbar/>
    <section className="py-[50px] flex justify-center items-center bg-gray-100 px-4">
      <div className="w-full max-w-md bg-white shadow-xl rounded-2xl p-8">
        <div className="text-center mb-6">
          <h2 className="text-2xl font-bold">Welcome Back</h2>
          <p className="text-gray-500 text-sm">Login to access the account</p>
        </div>

        <div className="relative mb-4">
          <FaEnvelope className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            type="email"
            placeholder="Email Address"
            className="w-full border border-gray-300 rounded-lg py-2 pl-10 pr-3 focus:outline-none focus:ring-2 focus:ring-green-500"
            onChange={(e) => setemail(e.target.value)}
          />
        </div>

        <div className="relative mb-6">
          <FaLock className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            type={toggle ? "text" : "password"}
            placeholder="Password"
            className="w-full border border-gray-300 rounded-lg py-2 pl-10 pr-10 focus:outline-none focus:ring-2 focus:ring-green-500"
            onChange={(e) => setpassword(e.target.value)}
          />
          <button
            type="button"
            onClick={() => setToggle(!toggle)}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500"
          >
            {toggle ? <FaEyeSlash /> : <FaEye />}
          </button>
        </div>

    <button
  className="w-full bg-green-600 text-white py-2 rounded-lg hover:bg-green-700 transition duration-300 flex items-center justify-center gap-2 disabled:opacity-60 disabled:cursor-not-allowed"
  onClick={handlelogin}
  disabled={loading}
>
  {loading ? (
    <>
      <FaSpinner className="animate-spin" />
      Logging in...
    </>
  ) : (
    "Login"
  )}
</button>

        <p className="text-center text-sm text-gray-500 mt-4">
          Don't have an account?{" "}
          <Link
            href="/signup"
            className="text-green-600 font-medium hover:underline"
          >
            Signup
          </Link>
        </p>
      </div>
    </section>
<Footer/>
    </>
  );
}