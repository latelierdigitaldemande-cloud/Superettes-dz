import React from "react";
import { CheckCircle2, XCircle } from "lucide-react";

// Ce composant lit le paramètre ?payment=success|failure dans l'URL.
// Chargily redirige le client vers success_url / failure_url après paiement
// (voir api/checkout.js). On n'affiche ici qu'un message informatif : la
// confirmation définitive de la commande doit toujours se faire via le
// webhook côté serveur, jamais uniquement via ce paramètre d'URL qui peut
// être manipulé par l'utilisateur.
export default function PaymentStatusBanner({ status, onDismiss }) {
  if (!status) return null;

  const isSuccess = status === "success";

  return (
    <div
      className={`max-w-5xl mx-auto mt-4 mx-4 sm:mx-auto px-4 py-3 rounded-xl flex items-center justify-between gap-3 ${
        isSuccess ? "bg-green-50 text-green-800" : "bg-red-50 text-red-800"
      }`}
    >
      <div className="flex items-center gap-2">
        {isSuccess ? <CheckCircle2 size={20} /> : <XCircle size={20} />}
        <p className="text-sm font-medium">
          {isSuccess
            ? "Paiement reçu ! Votre commande est en cours de préparation. Vous recevrez un appel de confirmation."
            : "Le paiement n'a pas abouti ou a été annulé. Vous pouvez réessayer."}
        </p>
      </div>
      <button
        onClick={onDismiss}
        className="text-xs underline shrink-0"
        aria-label="Fermer le message"
      >
        Fermer
      </button>
    </div>
  );
}
