"use client";

import { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import Link from "next/link";
import { getProduct } from "../services/userService";
import Navbar from "../components/navbar";
import Footer from "../components/footer";
import ProductCard from "../components/productCard";

export default function Category() {
  const category = useSelector((state) => state.products.category);
  const ready = useSelector((state) => state.products.ready);
  const [products, setProducts] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!category) return;
    getProduct()
      .then((res) => setProducts(res.data.data.filter((item) => item.category === category)))
      .catch(() => setError("Products load nahi ho sakay."));
  }, [category]);

  let message = "";
  if (error) message = error;
  else if (ready && !category) message = "Pehle collection chunein.";
  else if (!products) message = "Loading...";
  else if (products.length === 0) message = "No products found";

  return (
    <>
      <Navbar />
      <h1 className="text-[25px] px-6 font-bold pt-[20px]">{category} Collection</h1>
      <div className="min-h-[60vh] p-6">
        {message ? (
          <p className="text-gray-500">
            {message} <Link href="/collection" className="text-green-600 underline">Collections</Link>
          </p>
        ) : (
          <div className="grid grid-cols-[repeat(auto-fill,minmax(280px,1fr))] gap-6 justify-items-center">
            {products.map((item) => <ProductCard item={item} key={item._id} />)}
          </div>
        )}
      </div>
      <Footer />
    </>
  );
}
