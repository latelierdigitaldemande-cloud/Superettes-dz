# Supérette El Baraka — Site E-commerce One Page

Site e-commerce mono-page pour une supérette en Algérie, avec paiement en
ligne par carte **Edahabia / CIB** via **Chargily Pay**.

## Stack technique

- **Front-end** : React 18 + Vite + TailwindCSS
- **Back-end** : Vercel Serverless Functions (Node.js)
- **Paiement** : Chargily Pay API V2

## Arborescence

```
superette-dz/
├── api/
│   ├── checkout.js      # Crée la session de paiement Chargily (calcul du prix sécurisé)
│   └── webhook.js        # Reçoit et vérifie les notifications de paiement Chargily
├── src/
│   ├── components/
│   │   ├── Header.jsx
│   │   ├── ProductGrid.jsx
│   │   ├── CartDrawer.jsx
│   │   ├── CheckoutForm.jsx
│   │   └── PaymentStatusBanner.jsx
│   ├── context/
│   │   └── CartContext.jsx
│   ├── data/
│   │   └── products.js
│   ├── App.jsx
│   ├── main.jsx
│   └── index.css
├── index.html
├── vite.config.js
├── tailwind.config.js
├── postcss.config.js
├── vercel.json
├── .env.example
└── package.json
```

## Installation locale

```bash
npm install
cp .env.example .env   # puis renseignez vos clés Chargily (mode test)
npm run dev
```

Pour tester l'API serverless en local (recommandé), utilisez la CLI Vercel :

```bash
npm i -g vercel
vercel dev
```

## Déploiement sur Vercel

1. Poussez ce projet sur un dépôt GitHub.
2. Sur [vercel.com](https://vercel.com), cliquez sur **New Project** et
   importez le dépôt.
3. Vercel détecte automatiquement Vite (voir `vercel.json`).
4. Dans **Project Settings > Environment Variables**, ajoutez :
   - `CHARGLI_SECRET_KEY`
   - `CHARGLI_APP_KEY`
   - `CHARGLI_MODE` (`test` ou `live`)
5. Déployez.

## Configuration Chargily Pay

1. Créez un compte sur [pay.chargily.com](https://pay.chargily.com).
2. Récupérez vos clés API (test puis live) dans **Développeurs**.
3. Renseignez l'URL de webhook si vous préférez la configurer depuis le
   dashboard plutôt que dynamiquement (déjà géré automatiquement dans
   `api/checkout.js` via le champ `webhook_url`) : `https://votre-domaine.vercel.app/api/webhook`.

## Sécurité — points clés

- **Le prix n'est jamais calculé côté client.** `api/checkout.js` recalcule
  systématiquement le montant total à partir d'un catalogue serveur, pour
  empêcher toute falsification du panier depuis les DevTools du navigateur.
- **La clé secrète Chargily n'est jamais exposée** au front-end (aucune
  variable préfixée `VITE_` ne la contient).
- **La confirmation de paiement définitive** se fait via le webhook
  (`api/webhook.js`), signé en HMAC SHA-256 et vérifié en temps constant —
  jamais uniquement via le paramètre `?payment=success` de l'URL, qui peut
  être falsifié par l'utilisateur.
- Toutes les entrées utilisateur (téléphone, adresse, quantités) sont
  validées à la fois côté client (UX) et côté serveur (sécurité réelle).

## Prochaines étapes suggérées

- Brancher une vraie base de données (ex: Vercel Postgres, Supabase) pour
  stocker les commandes reçues dans `api/webhook.js`.
- Ajouter l'envoi d'un SMS/email de confirmation de commande.
- Remplacer les images placeholder par vos vraies photos produits.
