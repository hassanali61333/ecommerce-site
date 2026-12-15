  "use client"
  import { getProduct } from "../services/userService";
  import { useState,useEffect } from "react";
  import { FaTruck } from "react-icons/fa";
  import Footer from "../components/footer";
  import Navbar from "../components/navbar";
  import ProductCard from "../components/productCard";





export default function Product() {
  const [Product,setProduct] =useState([])
  const [Search,setsearach] =useState("")
  const [loading,setloading]=useState(true)

    useEffect(() => {
      const handleProduct = async () => {
        try {
          const res = await getProduct();
          
          setProduct(res.data.data)
        } catch (err) {
          console.log(err);
        }
        finally{
          setloading(false)
        }
      };

      handleProduct();
    }, []);

  const filter = Product.filter((items)=>
    items.name.toLowerCase().includes(Search.toLocaleLowerCase())
  )
    return (
      <>
      <Navbar/>
      <section className="p-6" >
                <h1 className="text-[40px] font-bold mb-4">All Products</h1>
        <div className="flex flex-wrap gap-3  justify-center py-3">
            <input
              className="flex-1  border border-gray-300 py-2 px-3 rounded-md"
              placeholder="Search product"
              onChange={(e)=>setsearach(e.target.value)}
            />
            <div className="bg-black text-white px-4 py-[12px] rounded-[10px] flex items-center gap-2">
              <FaTruck />
              <p className="text-sm">Free Shipping All Over Pakistan</p>
            </div>
          </div>
            {loading ? <p className="text-[24px]">loading product....</p> :

  <div className="w-full  grid grid-cols-[repeat(auto-fill,minmax(300px,1fr))] gap-6 justify-items-center">

        {filter.map((items)=>(
          <ProductCard item={items} key={items._id} />
        ))}
        {filter.length === 0 && <p className="text-gray-500">No product found</p>}

        </div>
  }
      
      </section>
      <Footer/>
      </>
    );
  }