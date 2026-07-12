// -----------------------------------------------------------------------
// Catalogue produits — source de vérité CÔTÉ CLIENT (pour l'affichage).
// ⚠️ IMPORTANT SÉCURITÉ : ce fichier ne sert QUE pour l'UI. Le prix réel
// facturé est TOUJOURS recalculé côté serveur dans /api/checkout.js à
// partir d'une copie identique de cette liste, afin qu'un utilisateur
// malveillant ne puisse pas modifier le prix envoyé au serveur (falsification
// du panier via les DevTools). Voir la constante PRODUCTS dans api/checkout.js.
// -----------------------------------------------------------------------

export const PRODUCTS = [
  {
    id: "cafe-01",
    name: "Café moulu 250g",
    price: 450, // en DA
    image: "https://placehold.co/300x300/dcfce7/16a34a?text=Café",
    unit: "paquet",
  },
  {
    id: "lait-01",
    name: "Lait UHT 1L",
    price: 90,
    image: "https://placehold.co/300x300/dcfce7/16a34a?text=Lait",
    unit: "brique",
  },
  {
    id: "huile-01",
    name: "Huile de table 2L",
    price: 620,
    image: "https://placehold.co/300x300/dcfce7/16a34a?text=Huile",
    unit: "bidon",
  },
  {
    id: "sucre-01",
    name: "Sucre blanc 1kg",
    price: 150,
    image: "https://placehold.co/300x300/dcfce7/16a34a?text=Sucre",
    unit: "sachet",
  },
  {
    id: "semoule-01",
    name: "Semoule fine 1kg",
    price: 130,
    image: "https://placehold.co/300x300/dcfce7/16a34a?text=Semoule",
    unit: "sachet",
  },
  {
    id: "oeufs-01",
    name: "Œufs (plateau de 30)",
    price: 480,
    image: "https://placehold.co/300x300/dcfce7/16a34a?text=Œufs",
    unit: "plateau",
  },
];
