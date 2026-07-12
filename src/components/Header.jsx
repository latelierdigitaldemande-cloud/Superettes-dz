import React from "react";
import { ShoppingCart, Store } from "lucide-react";
import { useCart } from "../context/CartContext.jsx";

export default function Header() {
  const { totalCount, setIsCartOpen } = useCart();

  return (
    <header className="sticky top-0 z-30 bg-white/90 backdrop-blur border-b border-gray-200">
      <div className="max-w-5xl mx-auto px-4 py-3 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="bg-brand-600 text-white p-2 rounded-xl">
            <Store size={22} />
          </div>
          <div>
            <h1 className="font-bold text-lg leading-tight text-gray-900">
              Supérette El Baraka
            </h1>
            <p className="text-xs text-gray-500 leading-tight">
              Livraison rapide • Alger
            </p>
          </div>
        </div>

        <button
          onClick={() => setIsCartOpen(true)}
          className="relative flex items-center gap-2 bg-brand-600 hover:bg-brand-700 transition-colors text-white px-4 py-2 rounded-full font-medium"
          aria-label="Ouvrir le panier"
        >
          <ShoppingCart size={20} />
          <span className="hidden sm:inline">Panier</span>
          {totalCount > 0 && (
            <span className="absolute -top-2 -right-2 bg-red-600 text-white text-xs font-bold rounded-full h-6 w-6 flex items-center justify-center border-2 border-white">
              {totalCount}
            </span>
          )}
        </button>
      </div>
    </header>
  );
}
