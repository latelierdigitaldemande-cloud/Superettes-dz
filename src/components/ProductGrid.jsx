import React from "react";
import { Plus } from "lucide-react";
import { PRODUCTS } from "../data/products.js";
import { useCart } from "../context/CartContext.jsx";

export default function ProductGrid() {
  const { addItem } = useCart();

  return (
    <section id="produits" className="max-w-5xl mx-auto px-4 py-8">
      <h2 className="text-2xl font-bold text-gray-900 mb-1">
        Nos produits du quotidien
      </h2>
      <p className="text-gray-500 mb-6">
        Sélectionnez vos articles, on s'occupe de la livraison.
      </p>

      <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
        {PRODUCTS.map((product) => (
          <div
            key={product.id}
            className="bg-white rounded-2xl border border-gray-200 shadow-sm hover:shadow-md transition-shadow overflow-hidden flex flex-col"
          >
            <img
              src={product.image}
              alt={product.name}
              className="w-full aspect-square object-cover"
              loading="lazy"
            />
            <div className="p-3 flex flex-col flex-1">
              <h3 className="font-semibold text-gray-900 text-sm leading-tight mb-1">
                {product.name}
              </h3>
              <p className="text-brand-700 font-bold text-lg mb-3">
                {product.price} DA
                <span className="text-xs text-gray-400 font-normal">
                  {" "}
                  / {product.unit}
                </span>
              </p>
              <button
                onClick={() => addItem(product)}
                className="mt-auto flex items-center justify-center gap-1 bg-brand-50 hover:bg-brand-100 text-brand-700 font-medium text-sm py-2 rounded-xl transition-colors"
              >
                <Plus size={16} />
                Ajouter
              </button>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
