from bs4 import BeautifulSoup
import requests

def scrape():
    url = "https://itsrainingraincoats.com/ongoing-events/"

    response = requests.get(url, timeout=10)
    response.raise_for_status()

    soup = BeautifulSoup(response.text, "html.parser")

    headings = soup.find_all("h2")

    programmes = []

    # Skip the page title "Ongoing Events"
    for h in headings[1:]:
        title = h.get_text(strip=True)

        # Description
        text_div = h.find_next("div", class_="wpb_text_column")
        description = (
            text_div.get_text(" ", strip=True)
            if text_div else ""
        )

        # Image
        img = h.find_next("img")
        image = img["src"] if img else ""

        programmes.append({
            "title": title,
            "description": description,
            "image": image,
            "link": url
        })

    return programmes

    
    