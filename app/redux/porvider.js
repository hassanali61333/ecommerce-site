"use client";

import { useEffect } from "react";
import { Provider } from "react-redux";
import { store } from "./store";
import { hydrate } from "./productSlice";

const read = (key, fallback) => {
  try {
    return JSON.parse(localStorage.getItem(key)) ?? fallback;
  } catch {
    return fallback;
  }
};

export default function Providers({ children }) {
  // User aur cart sirf ek baar load hote hain, phir har change save hota hai
  useEffect(() => {
    store.dispatch(
      hydrate({ user: read("user", null), card: read("card", []), category: read("category", null) })
    );

    return store.subscribe(() => {
      const { user, card, category } = store.getState().products;
      localStorage.setItem("card", JSON.stringify(card));
      if (category) localStorage.setItem("category", JSON.stringify(category));
      if (user) localStorage.setItem("user", JSON.stringify(user));
      else localStorage.removeItem("user");
    });
  }, []);

  return <Provider store={store}>{children}</Provider>;
}
