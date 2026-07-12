// =============================================================================
// /api/checkout.js — Vercel Serverless Function (Node.js)
// -----------------------------------------------------------------------------
// Rôle : recevoir le panier + les infos client depuis le front-end React,
// RECALCULER le montant total côté serveur (jamais faire confiance au client),
// puis créer une session de paiement ("checkout") auprès de l'API Chargily
// Pay V2, et renvoyer l'URL de paiement sécurisée vers laquelle rediriger
// l'utilisateur.
//
// Documentation officielle Chargily Pay V2 : https://dev.chargily.com
// Endpoint de création de checkout : POST {BASE_URL}/checkouts
// Authentification : header "Authorization: Bearer <SECRET_KEY>"
// =============================================================================

// -----------------------------------------------------------------------------
// 1) CATALOGUE OFFICIEL CÔTÉ SERVEUR (source de vérité pour les prix)
// -----------------------------------------------------------------------------
// ⚠️ SÉCURITÉ : on ne recopie QUE id + price + name ici. Le client envoie
// uniquement { id, quantity }. Le prix affiché côté React (src/data/products.js)
// n'est utilisé QUE pour l'affichage — s'il est modifié via les DevTools du
// navigateur, ça n'a aucun impact ici, car le montant facturé est recalculé
// à partir de CETTE liste.
const PRODUCTS_CATALOG = {
  "cafe-01": { name: "Café moulu 250g", price: 450 },
  "lait-01": { name: "Lait UHT 1L", price: 90 },
  "huile-01": { name: "Huile de table 2L", price: 620 },
  "sucre-01": { name: "Sucre blanc 1kg", price: 150 },
  "semoule-01": { name: "Semoule fine 1kg", price: 130 },
  "oeufs-01": { name: "Œufs (plateau de 30)", price: 480 },
};

const MAX_QUANTITY_PER_ITEM = 50; // garde-fou anti-abus

// -----------------------------------------------------------------------------
// 2) CONFIGURATION CHARGILY (variables d'environnement Vercel)
// -----------------------------------------------------------------------------
// CHARGLI_SECRET_KEY : clé secrète (Bearer token), à définir dans Vercel
//                       > Project Settings > Environment Variables.
//                       NE JAMAIS exposer cette clé côté client.
// CHARGLI_APP_KEY    : clé publique (App/Public Key), utile si vous ajoutez
//                       un jour un widget Chargily côté front. Non utilisée
//                       ici mais on la lit quand même pour rester conforme
//                       au cahier des charges / permettre une évolution future.
// CHARGLI_MODE       : "test" ou "live" — bascule automatiquement l'URL de
//                       l'API Chargily (bac à sable vs production).
const CHARGLI_SECRET_KEY = process.env.CHARGLI_SECRET_KEY;
const CHARGLI_APP_KEY = process.env.CHARGLI_APP_KEY; // réservé pour usage futur (widget front)
const CHARGLI_MODE = process.env.CHARGLI_MODE === "live" ? "live" : "test";

const CHARGILY_BASE_URL =
  CHARGLI_MODE === "live"
    ? "https://pay.chargily.net/api/v2"
    : "https://pay.chargily.net/test/api/v2";

// -----------------------------------------------------------------------------
// 3) VALIDATION DES DONNÉES REÇUES
// -----------------------------------------------------------------------------
function validateCustomer(customer) {
  const errors = [];
  if (!customer || typeof customer !== "object") {
    return ["Informations client manquantes."];
  }

  if (!customer.fullName || customer.fullName.trim().length < 3) {
    errors.push("Le nom complet est invalide.");
  }

  const phoneRegex = /^(0|\+213)(5|6|7)[0-9]{8}$/;
  if (!customer.phone || !phoneRegex.test(String(customer.phone).replace(/\s/g, ""))) {
    errors.push("Le numéro de téléphone est invalide.");
  }

  if (!customer.wilaya || customer.wilaya.trim().length < 2) {
    errors.push("La wilaya est requise.");
  }

  if (!customer.address || customer.address.trim().length < 5) {
    errors.push("L'adresse de livraison est trop courte.");
  }

  return errors;
}

function buildOrderFromCart(cart) {
  if (!Array.isArray(cart) || cart.length === 0) {
    throw new Error("Le panier est vide ou invalide.");
  }

  let total = 0;
  const orderItems = [];

  for (const rawItem of cart) {
    const { id, quantity } = rawItem || {};
    const product = PRODUCTS_CATALOG[id];

    if (!product) {
      throw new Error(`Produit inconnu : ${id}`);
    }

    const qty = Number(quantity);
    if (!Number.isInteger(qty) || qty <= 0 || qty > MAX_QUANTITY_PER_ITEM) {
      throw new Error(`Quantité invalide pour ${product.name}.`);
    }

    const lineTotal = product.price * qty;
    total += lineTotal;

    orderItems.push({
      id,
      name: product.name,
      unitPrice: product.price,
      quantity: qty,
      lineTotal,
    });
  }

  return { orderItems, total };
}

// -----------------------------------------------------------------------------
// 4) HANDLER PRINCIPAL
// -----------------------------------------------------------------------------
export default async function handler(req, res) {
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ error: "Méthode non autorisée." });
  }

  if (!CHARGLI_SECRET_KEY) {
    // Erreur de configuration serveur : ne jamais continuer sans clé secrète.
    console.error("CHARGLI_SECRET_KEY manquante dans les variables d'environnement.");
    return res.status(500).json({ error: "Configuration de paiement indisponible." });
  }

  try {
    const { customer, cart } = req.body || {};

    // --- Validation des infos client ---
    const customerErrors = validateCustomer(customer);
    if (customerErrors.length > 0) {
      return res.status(400).json({ error: customerErrors.join(" ") });
    }

    // --- Recalcul sécurisé du panier et du montant total ---
    let orderItems, total;
    try {
      ({ orderItems, total } = buildOrderFromCart(cart));
    } catch (err) {
      return res.status(400).json({ error: err.message });
    }

    if (total <= 0) {
      return res.status(400).json({ error: "Montant total invalide." });
    }

    // --- Détermination de l'URL de base du site (pour les redirections) ---
    // Sur Vercel, l'en-tête "x-forwarded-host" contient le domaine réel.
    const host = req.headers["x-forwarded-host"] || req.headers.host;
    const protocol = req.headers["x-forwarded-proto"] || "https";
    const siteUrl = process.env.SITE_URL || `${protocol}://${host}`;

    // --- Construction de la requête vers Chargily Pay V2 ---
    const checkoutPayload = {
      amount: total, // montant en DA, recalculé côté serveur
      currency: "dzd",
      locale: "fr",
      description: `Commande Supérette El Baraka — ${orderItems.length} article(s)`,
      success_url: `${siteUrl}/?payment=success`,
      failure_url: `${siteUrl}/?payment=failure`,
      webhook_url: `${siteUrl}/api/webhook`,
      // Les infos client + détail du panier sont stockées en métadonnées :
      // elles seront renvoyées telles quelles dans le webhook de confirmation,
      // ce qui permet de reconstituer la commande sans base de données.
      metadata: {
        client_name: customer.fullName,
        client_phone: customer.phone,
        wilaya: customer.wilaya,
        address: customer.address,
        items: orderItems,
      },
    };

    const chargilyResponse = await fetch(`${CHARGILY_BASE_URL}/checkouts`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${CHARGLI_SECRET_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(checkoutPayload),
    });

    const chargilyData = await chargilyResponse.json();

    if (!chargilyResponse.ok) {
      console.error("Erreur API Chargily :", chargilyData);
      return res.status(502).json({
        error:
          chargilyData?.message ||
          "Le service de paiement a refusé la demande. Veuillez réessayer.",
      });
    }

    if (!chargilyData.checkout_url) {
      console.error("Réponse Chargily inattendue :", chargilyData);
      return res.status(502).json({ error: "Réponse de paiement invalide." });
    }

    // --- Succès : on renvoie l'URL de paiement au front-end ---
    return res.status(200).json({
      checkoutUrl: chargilyData.checkout_url,
      checkoutId: chargilyData.id,
      total,
    });
  } catch (err) {
    console.error("Erreur inattendue /api/checkout :", err);
    return res.status(500).json({ error: "Erreur interne du serveur." });
  }
}
