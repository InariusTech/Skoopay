# Skoopay

Dues and levy collection for Nigerian student bodies. A treasurer creates a levy and shares one link. Students pay by bank transfer, upload proof, and get a receipt once the treasurer confirms.

Live: https://skoopay.vercel.app

## Stack

Next.js, Tailwind, Supabase (Postgres, auth, storage), hosted on Vercel.

## Run it

```
npm install
cp .env.example .env.local
npm run dev
```

Fill `.env.local` with your Supabase project URL and publishable key.

## Notes

Payments are manual for now: bank transfer, proof upload, treasurer confirmation. Online payments come later.

Built by InariusTech.
