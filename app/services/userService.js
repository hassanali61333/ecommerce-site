import api from "./axios";



export const  createUser =(data)=> api.post("/addUser",data)
export const  loginUser =(data)=> api.post("/login",data)
// Products/collections 1 minute tak yaad rehte hain, is liye page foran khulta hai
const cache = new Map()
const cached = (url) => {
  const hit = cache.get(url)
  if (hit && Date.now() - hit.time < 60000) return hit.request
  const request = api.get(url)
  cache.set(url, { request, time: Date.now() })
  request.catch(() => cache.delete(url))
  return request
}
// kuch bhi add/update/delete ho to purana data hata do
api.interceptors.response.use((response) => {
  if (response.config.method !== "get") cache.clear()
  return response
})

export const  getProduct =()=> cached("/getProduct")
export const  createOrder = (data)=> api.post("/orders" ,data)
export const   allOrder=()=> api.get("/getAllOrder")
export const   getUser=()=> api.get("/getUser")
export const updateProduct = (id, data) => api.put(`/updateProduct/${id}`, data);
export const deleteProduct =(id)=> api.delete(`/deleteProduct/${id}`)
export const  deleteUser=(id)=> api.delete(`/deleteUser/${id}`)
export const addProduct = (data) => api.post("/createProduct", data, {
  headers: { 'Content-Type': 'multipart/form-data' }
});
export const updateOrder = (id, data) => api.put(`/updateOne/${id}`, data);
export const stockIncrease = (id) => api.put(`/stockIncrese/${id}`);
export const stockDecrease=(data)=> api.put("/stockDecrese",data)
export const getCollection =()=> cached("/getCollection")

export const addCollection =(data)=> api.post("/addCollection/",data, {
  headers : {'Content-Type': 'multipart/form-data'}
})


export const getHistory=(id)=> api.get(`/getSingleOrder/${id}`)
export const trackOrder=(id)=> api.get(`/checkStatus/${id}`)
export const stripePayment=(data)=> api.post("/stripePayment",data)
export const reviews=(data)=> api.post("/review",data)
export const getReview=(id)=> api.get(`/getreview/${id}`)




export const subscribeToPush = async (userID, subscription) => {
  return await api.post("/subscribe", {
    userID,
    subscription,
  });
};