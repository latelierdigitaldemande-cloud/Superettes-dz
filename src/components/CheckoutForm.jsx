import React, { useState } from "react";
import { X, Loader2, AlertCircle } from "lucide-react";
import { useCart } from "../context/CartContext.jsx";

const WILAYAS = [
  "Alger", "Oran", "Constantine", "Blida", "Tizi Ouzou", "Béjaïa",
  "Sétif", "Annaba", "Batna", "Tlemcen", "Boumerdès", "Bouira",
  "Béchar", "Ghardaïa", "Ouargla", "Autre",
];

export default function CheckoutForm({ onClose }) {
  const { items, totalAmount } = useCart();

  const [form, setForm] = useState({
    fullName: "",
    phone: "",
    wilaya: "Alger",
    address: "",
  });
  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [apiError, setApiError] = useState("");

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  // Validation minimaliste côté client (l'API refait toujours sa propre
  // validation côté serveur, on ne lui fait jamais confiance aveuglément).
  const validate = () => {
    const next = {};
    if (form.fullName.trim().length < 3) {
      next.fullName = "Merci d'indiquer votre nom complet.";
    }
    // Numéro algérien : 05/06/07 + 8 chiffres (ou format +213)
    const phoneRegex = /^(0|\+213)(5|6|7)[0-9]{8}$/;
    if (!phoneRegex.test(form.phone.replace(/\s/g, ""))) {
      next.phone = "Numéro de téléphone algérien invalide.";
    }
    if (form.address.trim().length < 5) {
      next.address = "Merci de préciser une adresse de livraison.";
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setApiError("");

    if (items.length === 0) {
      setApiError("Votre panier est vide.");
      return;
    }
    if (!validate()) return;

    setIsSubmitting(true);
    try {
      const response = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customer: form,
          // On envoie uniquement id + quantité : le PRIX est recalculé
          // côté serveur à partir du catalogue officiel, jamais depuis le
          // client, pour éviter toute falsification du montant.
          cart: items.map((it) => ({ id: it.id, quantity: it.quantity })),
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data?.error || "Une erreur est survenue.");
      }

      // Redirection vers la page de paiement sécurisée Chargily
      if (data.checkoutUrl) {
        window.location.href = data.checkoutUrl;
      } else {
        throw new Error("Lien de paiement introuvable dans la réponse.");
      }
    } catch (err) {
      setApiError(err.message || "Impossible de contacter le serveur de paiement.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center">
      <div className="absolute inset-0 bg-black/50" onClick={onClose} />

      <form
        onSubmit={handleSubmit}
        className="relative bg-white w-full sm:w-[420px] sm:rounded-2xl rounded-t-2xl p-5 max-h-[90vh] overflow-y-auto"
      >
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-bold text-lg">Livraison & paiement</h2>
          <button
            type="button"
            onClick={onClose}
            className="p-2 hover:bg-gray-100 rounded-full"
            aria-label="Fermer"
          >
            <X size={20} />
          </button>
        </div>

        <div className="space-y-3">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Nom complet
            </label>
            <input
              type="text"
              name="fullName"
              value={form.fullName}
              onChange={handleChange}
              placeholder="Ex: Amine Benali"
              className="w-full border border-gray-300 rounded-xl px-3 py-2 focus:outline-none focus:ring-2 focus:ring-brand-500"
            />
            {errors.fullName && (
              <p className="text-red-500 text-xs mt-1">{errors.fullName}</p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Téléphone
            </label>
            <input
              type="tel"
              name="phone"
              value={form.phone}
              onChange={handleChange}
              placeholder="Ex: 0551 23 45 67"
              className="w-full border border-gray-300 rounded-xl px-3 py-2 focus:outline-none focus:ring-2 focus:ring-brand-500"
            />
            {errors.phone && (
              <p className="text-red-500 text-xs mt-1">{errors.phone}</p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Wilaya
            </label>
            <select
              name="wilaya"
              value={form.wilaya}
              onChange={handleChange}
              className="w-full border border-gray-300 rounded-xl px-3 py-2 focus:outline-none focus:ring-2 focus:ring-brand-500 bg-white"
            >
              {WILAYAS.map((w) => (
                <option key={w} value={w}>
                  {w}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Adresse de livraison
            </label>
            <textarea
              name="address"
              value={form.address}
              onChange={handleChange}
              rows={2}
              placeholder="Rue, quartier, repère..."
              className="w-full border border-gray-300 rounded-xl px-3 py-2 focus:outline-none focus:ring-2 focus:ring-brand-500"
            />
            {errors.address && (
              <p className="text-red-500 text-xs mt-1">{errors.address}</p>
            )}
          </div>
        </div>

        {apiError && (
          <div className="mt-4 flex items-start gap-2 bg-red-50 text-red-700 text-sm p-3 rounded-xl">
            <AlertCircle size={18} className="shrink-0 mt-0.5" />
            <span>{apiError}</span>
          </div>
        )}

        <div className="mt-5 flex justify-between items-center font-bold text-lg">
          <span>Total à payer</span>
          <span className="text-brand-700">{totalAmount} DA</span>
        </div>

        <button
          type="submit"
          disabled={isSubmitting}
          className="mt-4 w-full flex items-center justify-center gap-2 bg-brand-600 hover:bg-brand-700 disabled:opacity-60 text-white font-semibold py-3 rounded-xl transition-colors"
        >
          {isSubmitting ? (
            <>
              <Loader2 size={18} className="animate-spin" />
              Redirection en cours...
            </>
          ) : (
            "Payer avec Edahabia / CIB"
          )}
        </button>

        <p className="text-center text-xs text-gray-400 mt-3">
          Paiement sécurisé par Chargily Pay 🔒
        </p>
      </form>
    </div>
  );
}
