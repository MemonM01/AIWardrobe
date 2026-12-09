# AIWardrobe

## why i made this

my closet is a mess, i can never find stuff and i forget what i own. so i made a digital closet, you upload pics of your clothes with some tags and it makes outfits from what you have.

## what it does

- upload clothes with a photo + tags (category, colour, formality, pattern, season)
- see all your clothes in one place
- generate outfits, it scores them on colour and formality
- profile with age, gender and style prefs

## built with

- frontend: react + vite + tailwind
- backend: fastapi (python)
- supabase for login, database and storing the images

## the "AI" part

theres no AI yet lol. the outfits are made with normal rules in `backend/app/services/outfit_logic.py`. i wanted to use an AI model to tag the photos but the APIs cost money so i did it without for now.

## next time

- add actual AI, maybe train my own small model to tag clothes instead of paying for an API
- use that to make better outfits based on what you like
- save which outfits you actually wear so it can learn from it

## bugs

- style prefs get saved but dont do anything
- cant clear age or gender once you set it, backend ignores null so the old value stays
- bad formality value gives a 500 error instead of a 400
- deleting a garment doesnt delete the photo from storage
- colours only match by exact name, "dark blue" isnt neutral but "blue" always is
- no message if it cant make any outfits (no tops or no bottoms)
- file input doesnt clear after uploading

## todo

- use season in the algorithm (no shorts in winter)
- use style prefs and pattern
- make the images private
- check the token on the backend instead of asking supabase every time
- write tests
- AI stuff (see above)

## running it

backend
```bash
cd backend
source venv/bin/activate
uvicorn app.main:app --reload
```

frontend
```bash
cd frontend
npm install
npm run dev
```
