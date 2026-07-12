import React, { useEffect, useState } from "react";
import Header from "./components/Header.jsx";
import ProductGrid from "./components/ProductGrid.jsx";
import CartDrawer from "./components/CartDrawer.jsx";
import CheckoutForm from "./components/CheckoutForm.jsx";
import PaymentStatusBanner from "./components/PaymentStatusBanner.jsx";
import { useCart } from "./context/CartContext.jsx";

export default function App() {
  const { setIsCartOpen, clearCart } = useCart();
  const [showCheckoutForm, setShowCheckoutForm] = useState(false);
  const [paymentStatus, setPaymentStatus] = useState(null);

  // Détecte le retour de Chargily : /?payment=success ou /?payment=failure
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const status = params.get("payment");
    if (status === "success" || status === "failure") {
      setPaymentStatus(status);
      if (status === "success") clearCart();
      // Nettoie l'URL sans recharger la page
      window.history.replaceState({}, "", window.location.pathname);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleGoToCheckout = () => {
    setIsCartOpen(false);
    setShowCheckoutForm(true);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />

      <PaymentStatusBanner
        status={paymentStatus}
        onDismiss={() => setPaymentStatus(null)}
      />

      <ProductGrid />

      <footer className="max-w-5xl mx-auto px-4 py-8 text-center text-xs text-gray-400">
        © {new Date().getFullYear()} Supérette El Baraka — Paiement sécurisé
        via Chargily Pay (Edahabia / CIB)
      </footer>

      <CartDrawer onCheckout={handleGoToCheckout} />

      {showCheckoutForm && (
        <CheckoutForm onClose={() => setShowCheckoutForm(false)} />
      )}
    </div>
  );
}
