from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from scraper import scrape

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/scrape")
def get_scrape():
    return scrape()