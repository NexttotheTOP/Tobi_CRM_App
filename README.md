# Klanten CRM

Een eenvoudige, moderne CRM web applicatie voor het beheren van klanten en documenten.

## Features

- **Klantenbeheer**: Voeg klanten toe met contactgegevens en notities
- **Documenten uploaden**: Upload facturen, offertes en foto's per klant
- **Zoeken**: Doorzoek klanten op naam, e-mail, adres of stad
- **Mobiel-vriendelijk**: Responsive design voor gebruik onderweg

## Tech Stack

- **Frontend**: Next.js 14, React, TypeScript
- **Styling**: Tailwind CSS
- **Database**: Supabase (PostgreSQL)
- **File Storage**: Supabase Storage
- **Authenticatie**: Supabase Auth
- **Hosting**: Vercel

---

## Setup Instructies

### 1. Supabase Project Aanmaken

1. Ga naar [supabase.com](https://supabase.com) en maak een gratis account
2. Klik op "New project" en vul de gegevens in
3. Wacht tot het project is aangemaakt (dit duurt ~2 minuten)

### 2. Database Tabellen Aanmaken

1. Ga in je Supabase project naar **SQL Editor** (linker menu)
2. Klik op "New query"
3. Kopieer de inhoud van `supabase/schema.sql` en plak het in de editor
4. Klik op "Run" om de tabellen aan te maken

### 3. Storage Bucket Aanmaken

1. Ga naar **Storage** in het linker menu
2. Klik op "New bucket"
3. Naam: `documents`
4. Zet "Public bucket" **UIT** (moet privé zijn)
5. Klik op "Create bucket"

6. Ga terug naar **SQL Editor**
7. Kopieer de inhoud van `supabase/storage-setup.sql` en voer uit

### 4. Gebruiker Aanmaken

1. Ga naar **Authentication** → **Users**
2. Klik op "Add user" → "Create new user"
3. Vul het e-mailadres en wachtwoord in voor je broer
4. Vink "Auto Confirm User" aan
5. Klik op "Create user"

### 5. API Keys Ophalen

1. Ga naar **Project Settings** (tandwiel icoon) → **API**
2. Kopieer de volgende waardes:
   - **Project URL** (begint met `https://`)
   - **anon public** key (onder "Project API keys")

### 6. Lokaal Draaien (optioneel)

```bash
# Clone de repo
cd /Users/wout_vp/Code/tobi-crm-app

# Maak .env.local bestand
cp env.example .env.local

# Vul de Supabase waardes in .env.local

# Installeer dependencies
npm install

# Start development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in je browser.

---

## Deployment naar Vercel

### 1. GitHub Repository

1. Maak een nieuwe repository op [github.com](https://github.com)
2. Push de code:

```bash
cd /Users/wout_vp/Code/tobi-crm-app
git add .
git commit -m "Initial commit: Klanten CRM app"
git remote add origin https://github.com/JOUW_USERNAME/tobi-crm-app.git
git push -u origin main
```

### 2. Vercel Deployment

1. Ga naar [vercel.com](https://vercel.com) en log in met GitHub
2. Klik op "Add New" → "Project"
3. Selecteer je `tobi-crm-app` repository
4. Onder "Environment Variables" voeg toe:
   - `NEXT_PUBLIC_SUPABASE_URL` = jouw Supabase Project URL
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY` = jouw Supabase anon key
5. Klik op "Deploy"

Je app is nu live op `https://tobi-crm-app.vercel.app` (of vergelijkbare URL).

---

## Projectstructuur

```
tobi-crm-app/
├── src/
│   ├── app/                    # Next.js App Router pages
│   │   ├── page.tsx            # Home - klantenlijst
│   │   ├── login/              # Login pagina
│   │   ├── clients/
│   │   │   ├── new/            # Nieuwe klant toevoegen
│   │   │   └── [id]/           # Klant detail pagina
│   │   └── auth/callback/      # Auth callback handler
│   ├── components/             # React componenten
│   │   ├── Header.tsx
│   │   ├── ClientCard.tsx
│   │   ├── ClientForm.tsx
│   │   ├── FileUpload.tsx
│   │   ├── DocumentList.tsx
│   │   └── SearchBar.tsx
│   ├── lib/                    # Supabase client configuratie
│   └── types/                  # TypeScript types
├── supabase/                   # Database schema SQL bestanden
└── public/                     # Static files
```

---

## Kosten

Bij normaal gebruik blijft alles binnen de gratis tiers:

| Service | Gratis Tier |
|---------|-------------|
| Vercel | Onbeperkt voor persoonlijke projecten |
| Supabase Database | 500 MB |
| Supabase Storage | 1 GB |
| Supabase Auth | 50.000 MAU |

---

## Support

Bij problemen, controleer:
1. Zijn de environment variables correct ingesteld?
2. Is de Supabase database schema correct uitgevoerd?
3. Is de storage bucket aangemaakt met de juiste policies?
4. Is er een gebruiker aangemaakt in Supabase Auth?
