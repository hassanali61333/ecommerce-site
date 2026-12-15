"use client";
import { createSlice } from "@reduxjs/toolkit";


const productSlice = createSlice({
  name: "products",
  initialState: {
    card:[],
    user:null,
    productID :null,
    category :null,
    ready: false // localStorage load ho gaya?
  },
  reducers: {
setcategory :(state,action) =>{
state.category = action.payload;
},


    addToCard: (state, action) => {
  const stock = Number(action.payload.stock ?? Infinity);
  const exist = state.card.find(item => item._id === action.payload._id);
  if (exist) {
    if (exist.quantity < stock) exist.quantity += 1;
  } else if (stock > 0) {
    state.card.push({ ...action.payload, quantity: 1 });
  }
},

hydrate: (state, action) => {
  state.user = action.payload.user;
  state.card = action.payload.card;
  state.category = action.payload.category;
  state.ready = true;
},

setAllCard:(state,action)=>{
state.card = action.payload
},
    setporductDecrement :(state,action)=> {
        const porduct=state.card.find((item) => item._id === action.payload)
     if(porduct && porduct.quantity >1) {
porduct.quantity = porduct.quantity -1
     }  
  },

    

      deleteToCard: (state, action) => {
      state.card= state.card.filter((items)=> items._id !== action.payload )
    },

    setuser :(state,action) =>{
      state.user =action.payload
    },

    setproductID :(state,action) =>{
      state.productID = action.payload
    }
  },
});

export const { addToCard,deleteToCard ,setporductDecrement,hydrate,setAllCard,setuser,setproductID,setcategory} = productSlice.actions;

export default productSlice.reducer;