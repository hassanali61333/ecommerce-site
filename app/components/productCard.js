"use client";
import Image from "next/image";
import Link from "next/link";
import { useDispatch, useSelector } from "react-redux";
import { useRouter } from "next/navigation";
import { toast } from "react-toastify";
import { addToCard, setproductID } from "../redux/productSlice";

export default function ProductCard({ item, priority = false }) {
  const dispatch = useDispatch();
  const router = useRouter();
  const user = useSelector((state) => state.products.user);
  const inCart = useSelector((state) => state.products.card.find((c) => c._id === item._id)?.quantity || 0);
  const soldOut = Number(item.stock) <= 0;

  const open = () => {
    dispatch(setproductID(item._id));
    localStorage.setItem("productID", JSON.stringify(item._id));
  };

  const add = () => {
    if (!user) {
      toast.info("login first");
      return router.push("/login");
    }
    if (inCart >= Number(item.stock ?? Infinity)) return toast.error("No more stock available");
    dispatch(addToCard(item));
    toast.success("Added to cart", { autoClose: 1200 });
  };

  return (
    <div className="w-[240px] group">
      <Link href="/productdetail" onClick={open} className="relative block h-[300px] w-full overflow-hidden rounded-[10px] bg-gray-100">
        <Image
          src={item.image}
          alt={item.name}
          fill
          sizes="240px"
          priority={priority}
          className="object-cover transition-transform duration-500 ease-in-out group-hover:scale-110"
        />
        <span className="absolute bottom-3 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-[10px] bg-[rgb(248,189,63)] px-4 py-2 text-sm font-semibold sm:opacity-0 group-hover:opacity-100">
          View Details
        </span>
      </Link>
      <div className="space-y-2 bg-white p-4">
        <h3 className="text-lg text-gray-800">{item.name}</h3>
        <div className="flex items-center gap-3">
          <span className="text-xl font-bold text-blue-600">Rs. {item.discountedPrice}</span>
          {item.originalPrice > item.discountedPrice && (
            <span className="text-sm text-gray-400 line-through">Rs. {item.originalPrice}</span>
          )}
        </div>
        <button
          className="w-full bg-[rgb(252,172,0)] py-1 px-1 rounded-lg cursor-pointer hover:bg-[rgb(201,149,39)] disabled:cursor-not-allowed disabled:opacity-50"
          onClick={add}
          disabled={soldOut}
        >
          {soldOut ? "Out of stock" : "Add to cart"}
        </button>
      </div>
    </div>
  );
}
