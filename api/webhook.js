// =============================================================================
// /api/webhook.js — Vercel Serverless Function (Node.js)
// -----------------------------------------------------------------------------
// Rôle : recevoir les notifications serveur-à-serveur envoyées par Chargily
// Pay lorsqu'un paiement change de statut (payé, échoué...).
//
// ⚠️ POURQUOI C'EST IMPORTANT : la redirection du navigateur vers
// success_url (?payment=success) peut être manipulée par l'utilisateur
// (il suffit de taper l'URL). Le SEUL moyen fiable de savoir qu'une commande
// est réellement payée est de vérifier ce webhook, signé par Chargily avec
// votre clé secrète (HMAC SHA-256).
//
// Configuration requise : dans le Dashboard Chargily > Développeurs, ou en
// passant "webhook_url" à la création du checkout (déjà fait dans
// /api/checkout.js), Chargily enverra un POST ici à chaque évènement.
// =============================================================================

import crypto from "crypto";

const CHARGLI_SECRET_KEY = process.env.CHARGLI_SECRET_KEY;

// Vercel doit nous donner le corps BRUT de la requête (non parsé) pour que
// la vérification de signature HMAC soit correcte : on désactive le
// body-parser automatique.
export const config = {
  api: {
    bodyParser: false,
  },
};

function readRawBody(req) {
  return new Promise((resolve, reject) => {
    let data = "";
    req.on("data", (chunk) => (data += chunk));
    req.on("end", () => resolve(data));
    req.on("error", reject);
  });
}

export default async function handler(req, res) {
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).end();
  }

  if (!CHARGLI_SECRET_KEY) {
    console.error("CHARGLI_SECRET_KEY manquante — webhook rejeté.");
    return res.status(500).end();
  }

  try {
    const rawBody = await readRawBody(req);
    const signature = req.headers["signature"];

    if (!signature) {
      return res.status(400).json({ error: "Signature manquante." });
    }

    // Calcul de la signature attendue (HMAC SHA-256 du corps brut avec la
    // clé secrète), comparaison en temps constant pour éviter les attaques
    // de timing.
    const expectedSignature = crypto
      .createHmac("sha256", CHARGLI_SECRET_KEY)
      .update(rawBody)
      .digest("hex");

    const isValid = crypto.timingSafeEqual(
      Buffer.from(signature),
      Buffer.from(expectedSignature)
    );

    if (!isValid) {
      console.warn("Signature de webhook invalide — requête ignorée.");
      return res.status(403).json({ error: "Signature invalide." });
    }

    const event = JSON.parse(rawBody);

    switch (event.type) {
      case "checkout.paid": {
        const checkout = event.data;
        // ✅ Paiement confirmé. C'est ICI, et uniquement ici, qu'il faut :
        //   - marquer la commande comme "payée" en base de données,
        //   - déclencher la préparation de la commande,
        //   - envoyer un SMS/email de confirmation au client.
        // Les infos client + panier sont disponibles dans checkout.metadata
        // (voir la construction du payload dans /api/checkout.js).
        console.log("✅ Paiement confirmé :", checkout.id, checkout.metadata);
        break;
      }

      case "checkout.failed": {
        const checkout = event.data;
        console.log("❌ Paiement échoué :", checkout.id);
        break;
      }

      default:
        console.log("Évènement Chargily non géré :", event.type);
    }

    // Chargily attend un statut 200 pour considérer le webhook comme livré.
    return res.status(200).json({ received: true });
  } catch (err) {
    console.error("Erreur traitement webhook :", err);
    return res.status(500).json({ error: "Erreur interne." });
  }
}
