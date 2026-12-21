import re


def slugify(text: str) -> str:
    cleaned = re.sub(r"[^a-z0-9]+", "-", (text or "").lower().strip())
    return cleaned.strip("-")
