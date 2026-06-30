// context/ShopContext.jsx
import React, { createContext, useContext, useEffect, useState, useCallback } from "react";
import { getShopInfo, getServices } from "../services/api";

const ShopContext = createContext(null);

export function ShopProvider({ children }) {
  const [shopInfo, setShopInfo] = useState(null);
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [info, svc] = await Promise.all([getShopInfo(), getServices()]);
      setShopInfo(info);
      setServices(svc);
    } catch (err) {
      setError(err.message || "Could not load shop details.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  return (
    <ShopContext.Provider value={{ shopInfo, services, loading, error, reload: load }}>
      {children}
    </ShopContext.Provider>
  );
}

export function useShop() {
  const ctx = useContext(ShopContext);
  if (!ctx) throw new Error("useShop must be used inside ShopProvider");
  return ctx;
}
