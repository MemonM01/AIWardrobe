# vercel runs this file (vercel.json points here), it just loads the app from main.py
from app.main import app

__all__ = ["app"] # says app is the thing this file shares
