# AIWardrobe

## The problem

Looking at my closet, it's a mess! I can never find the piece I'm looking for, clothes get buried, forgotten or re-bought by accident, and every morning turns into the same routine of standing there trying to remember what actually goes with what. I wanted a simple digital record of everything I own, so instead of digging through drawers, I could see my whole wardrobe in one place and get an outfit suggestion without the guesswork.

That's what this project is: a digital closet. You upload a photo of each item you own, tag it (category, colour, formality, pattern, season), and the app keeps track of it for you. When you want an outfit, it puts one together from what you've actually got.

## What it does

- **Catalogue your clothes** — upload a photo of a garment along with a few tags (shirt/pants/shoes/etc., primary colour, how formal it is, pattern, season) and it's stored against your account.
- **Browse your closet** — see everything you own in one list instead of an overflowing rail or drawer.
- **Generate an outfit** — pulls a top, a bottom, an optional layer, shoes, and an accessory from your own garments and scores the combinations by colour harmony and formality consistency, so it's not just randomly thrown together.
- **Swap a piece** — don't like the shirt it picked? Swap just that slot and it re-ranks alternatives against the rest of the outfit.
- **Profile** — basic info (age, gender, style preferences, a body photo) that's there for future personalisation.

## How it's built

- **Frontend**: React + Vite, talking to Supabase for authentication and to the backend for everything else.
- **Backend**: FastAPI (Python), with Supabase as the database and file storage.
- **Database**: Postgres via Supabase, with row-level security as a defense-in-depth layer even though the backend itself uses the service-role key (see `backend/schema.sql`).

## About the "AI" in the name

Honest answer: there isn't any AI in here yet. The outfit generator is entirely rule-based, it looks at colour and formality and scores combinations with plain logic (see `backend/app/services/outfit_logic.py`). No model, no inference, no external API call for garment tagging or outfit matching.

The original idea was to have a model auto-tag uploaded photos (category, colour, pattern) and/or generate outfit suggestions more intelligently than hand-written scoring rules. I didn't build that part this round mainly because the obvious routes (hosted vision APIs) needed a paid subscription, and I didn't want to gate the whole project behind that.

## What I'd do differently / next time

- **Actually add the AI.** The rule-based scoring works but it's dumb, it doesn't learn your taste, and it can't tag a photo for you (you have to manually pick category/colour/pattern on every upload today).
- **Train something myself instead of renting an API.** Rather than paying for a hosted vision model, a smaller, self-trained model (e.g. a lightweight image classifier for garment category/colour, fine-tuned on my own wardrobe photos) is a realistic next step and would actually teach me something instead of just wiring up someone else's endpoint.
- **Use that model for two things**: auto-tagging garments on upload (so I stop manually typing colour/pattern/formality), and improving outfit generation with learned style preferences instead of fixed colour/formality heuristics.
- Longer term: outfit history/feedback (did I actually wear what it suggested?) to give any future model real signal to learn from.

## Running it locally

**Backend**
```bash
cd backend
source venv/bin/activate
uvicorn app.main:app --reload
```
Runs at `http://127.0.0.1:8000` (docs at `/docs`). Needs a `.env` with your Supabase project URL/keys — see `backend/app/config.py`.

**Frontend**
```bash
cd frontend
npm install
npm run dev
```
