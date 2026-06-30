import React from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import { Toaster } from "react-hot-toast";
import App from "./App.jsx";
import { ShopProvider } from "./context/ShopContext.jsx";
import { AuthProvider } from "./context/AuthContext.jsx";
import "./index.css";

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <BrowserRouter>
      <AuthProvider>
        <ShopProvider>
          <App />
          <Toaster
            position="top-center"
            toastOptions={{
              style: {
                background: "#1E1812",
                color: "#F3ECDD",
                border: "1px solid #2E2419",
              },
              success: { iconTheme: { primary: "#C7973F", secondary: "#15110D" } },
            }}
          />
        </ShopProvider>
      </AuthProvider>
    </BrowserRouter>
  </React.StrictMode>
);
