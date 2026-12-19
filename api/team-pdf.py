"""One printable, link-enabled visiting card per member of the public directory."""

import json
import re
import sys
from base64 import b64decode
from http.server import BaseHTTPRequestHandler
from io import BytesIO
from pathlib import Path
from urllib.parse import quote, urlsplit
from urllib.request import urlopen

from PIL import Image, ImageOps
from reportlab.graphics.barcode.qrencoder import QRCode, QRErrorCorrectLevel
from reportlab.lib.colors import HexColor, white
from reportlab.lib.utils import ImageReader
from reportlab.pdfbase.pdfmetrics import registerFont, stringWidth
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.pdfgen.canvas import Canvas

SITE = "https://orbit.akshatcodes.me"
PUBLIC = Path(__file__).resolve().parent.parent / "public"
W = 420
INK = HexColor("#10254d")
BODY = HexColor("#314766")
BLUE = HexColor("#1455d8")
LINE = HexColor("#c4d9f6")
SKY = HexColor("#edf5ff")
FONTS = PUBLIC.parent / "pdf-assets"
REG, BOLD = "Inter", "Manrope"
registerFont(TTFont(REG, str(FONTS / "inter.ttf")))
registerFont(TTFont(BOLD, str(FONTS / "manrope.ttf")))


def text(pdf, x, y, value, size, color=INK, font=REG, width=None):
    if width:
        size = min(size, size * width / max(1, stringWidth(value, font, size)))
    pdf.setFillColor(color)
    pdf.setFont(font, size)
    pdf.drawString(x, y, value)


def wrap(value, font, size, width):
    """Preserve paragraphs and break exceptionally long words and addresses."""
    lines = []
    for paragraph in value.splitlines():
        line = ""
        for word in paragraph.split():
            if line and stringWidth(line + " " + word, font, size) > width:
                lines.append(line)
                line = ""
            while stringWidth(word, font, size) > width:
                n = 1
                while stringWidth(word[: n + 1], font, size) <= width:
                    n += 1
                lines.append(word[:n])
                word = word[n:]
            line = (line + " " + word).strip()
        if line:
            lines.append(line)
    return lines


def portrait(person):
    # Never fetch admin-entered URLs from the server. Embedded uploads can
    # be included directly, while external-only photos get a monogram.
    source = person["image"]
    key = person["id"]
    bundled = source == f"/team/{key}.webp" and re.fullmatch("[a-z0-9-]+", key)
    if bundled:
        src = PUBLIC / source.lstrip("/")
    elif source.startswith("data:image/"):
        src = BytesIO(b64decode(source.partition(",")[2]))
    else:
        return None
    with Image.open(src, formats=("WEBP", "PNG", "JPEG")) as img:
        if img.width * img.height > 12_000_000:
            return None
        # Match the crop in the web card. Encode at print resolution so all
        # seven portraits together stay small enough for a mobile download.
        img = ImageOps.exif_transpose(img).convert("RGBA")
        crop = {
            "akshat": (1.5, 0.26, 0.39),
            "keerti": (1.09, 0.85, 0),
            "utkarsh": (1.04, 0.10, 0),
            "anmol": (1, 0.5, 0),
            "madhav": (1, 0.5, 0.05),
        }
        zoom, fx, fy = crop.get(key if bundled else "", (1, 0.5, 0.5))
        side = min(img.size) / zoom
        if bundled and key == "dhruv":
            side = max(img.size) * 1.06
        x, y = (img.width - side) * fx, (img.height - side) * fy
        shot = img.crop((x, y, x + side, y + side)).resize(
            (400, 400), Image.Resampling.LANCZOS
        )
        paper = Image.new("RGB", shot.size, "#e1efff")
        paper.paste(shot, mask=shot.getchannel("A"))
        data = BytesIO()
        paper.save(data, "JPEG", quality=90, optimize=True)
        data.seek(0)
        return ImageReader(data)


def draw_card(pdf, person, number, h):
    # Work in coordinates relative to the bottom of the printed card.
    pdf.saveState()
    pdf.translate(0, h - 232)
    pdf.setFillColor(SKY)
    pdf.rect(0, -20, W, 252, fill=1, stroke=0)
    pdf.setStrokeColor(HexColor("#dbeafa"))
    pdf.setLineWidth(0.45)
    pdf.grid(range(0, W + 1, 21), range(-20, 233, 21))
    pdf.setFillColor(HexColor("#cddff6"))
    pdf.roundRect(20, -3, 380, 212, 5, fill=1, stroke=0)
    frame = pdf.beginPath()
    frame.roundRect(20, 0, 380, 212, 5)
    pdf.clipPath(frame, stroke=0)
    pdf.setFillColor(white)
    pdf.rect(20, 0, 380, 212, fill=1, stroke=0)
    pdf.setFillColor(BLUE)
    pdf.rect(20, 0, 5.5, 212, fill=1, stroke=0)
    pdf.setStrokeColor(HexColor("#7faaff"))
    for i in range(10):
        curve = pdf.beginPath()
        curve.moveTo(222 + 4 * i, -5)
        curve.curveTo(258 + 4 * i, 41, 334 + 3 * i, 90, 409, 64 - 3 * i)
        if i == 5:
            curve.lineTo(409, -5)
            curve.close()
        pdf.drawPath(curve, fill=int(i == 5), stroke=1)
    text(pdf, 344, 17, f"DD {number:02}", 10, white, "Courier-Bold")

    logo = ImageReader(BytesIO((PUBLIC / "mark.webp").read_bytes()))
    pdf.drawImage(logo, 41, 172, 26, 21, mask="auto")
    text(pdf, 72, 178, "Daksh Dynamics", 13, INK, BOLD)
    text(pdf, 43, 132, person["name"], 26.5, INK, BOLD, 222)
    title_size = 13.5
    while len(title := wrap(person["title"], REG, title_size, 222)) > 2:
        title_size -= 0.5
    for i, line in enumerate(title):
        text(pdf, 44, 111 - i * 15, line, title_size, BLUE)

    pdf.setStrokeColor(LINE)
    pdf.setLineWidth(0.75)
    pdf.line(44, 82, 239, 82)
    contacts = []
    if person["phone"]:
        contacts.append(
            ("Call", person["phone"], "tel:" + re.sub(r"[^+0-9]", "", person["phone"]))
        )
    if person["email"]:
        contacts.append(
            ("Email", person["email"], "mailto:" + quote(person["email"], safe="@+."))
        )
    if not contacts:
        contacts.append(
            ("Web", urlsplit(person["profile"]).hostname, person["profile"])
        )
        contacts.append(
            (
                "Card",
                "orbit.akshatcodes.me/card/" + person["id"],
                SITE + "/card/" + person["id"],
            )
        )
    for i, (label, value, url) in enumerate(contacts):
        y = 62 - i * 23
        text(pdf, 44, y, label, 11.3, BLUE, BOLD)
        text(pdf, 82, y, value, 12, BODY, REG, 183)
        pdf.linkURL(url, (40, y - 6, 260, y + 14), relative=1)

    pdf.setFillColor(white)
    pdf.circle(329, 111, 52, stroke=1, fill=1)
    circle = pdf.beginPath()
    circle.circle(329, 111, 48.5)
    pdf.setFillColor(SKY)
    pdf.clipPath(circle, fill=1, stroke=0)
    try:
        image = portrait(person)
    except (OSError, ValueError, Image.DecompressionBombError):
        image = None
    if image:
        pdf.drawImage(image, 280, 62, 98, 98)
    else:
        initials = "".join(part[0] for part in person["name"].split())[:2]
        pdf.setFillColor(BLUE)
        pdf.setFont(BOLD, 28)
        pdf.drawCentredString(329, 102, initials)
    pdf.restoreState()


def draw_links(pdf, person, number, count):
    url = SITE + "/card/" + person["id"]
    pdf.setLineWidth(0.8)
    pdf.setStrokeColor(LINE)
    pdf.line(30, 139, 390, 139)
    links = []
    for field, label in (
        ("github", "GitHub"),
        ("linkedin", "LinkedIn"),
        ("profile", "Dhruv OS" if person["id"] == "dhruv" else "Profile"),
    ):
        target = person[field]
        if not target:
            continue
        parsed = urlsplit(target)
        handle = (
            parsed.hostname
            if field == "profile"
            else parsed.path.rstrip("/").split("/")[-1]
        )
        links.append((label, handle, target))
    for i, (label, value, target) in enumerate(links):
        y = 81 + (len(links) - 1) * 15 - i * 30
        text(pdf, 30, y, label, 12, INK, BOLD)
        text(pdf, 96, y, value, 12, BLUE, REG, 177)
        pdf.setStrokeColor(BLUE)
        pdf.setLineWidth(1.1)
        pdf.lines(
            [(282, y, 289, y + 7), (283, y + 7, 289, y + 7), (289, y + 1, 289, y + 7)]
        )
        pdf.linkURL(target, (28, y - 9, 297, y + 16))

    qr = QRCode(None, QRErrorCorrectLevel.M)
    qr.addData(url)
    qr.make()
    cell = 70 / qr.getModuleCount()
    pdf.setFillColor(INK)
    path = pdf.beginPath()
    for row, bits in enumerate(qr.modules):
        for col, bit in enumerate(bits):
            if bit:
                path.rect(
                    318 + col * cell, 123 - (row + 1) * cell, cell + 0.04, cell + 0.04
                )
    pdf.drawPath(path, stroke=0, fill=1, fillMode=1)
    text(pdf, 326, 36, "Open card", 10.5, BLUE, BOLD)
    pdf.linkURL(url, (308, 31, 398, 133))
    text(pdf, 30, 15, SITE.removeprefix("https://"), 10.5, BODY)
    pdf.linkURL(SITE + "/", (25, 8, 156, 31))
    text(pdf, 337, 15, f"{number:02} / {count:02}", 9.5, BODY)


def render(team):
    output = BytesIO()
    pdf = Canvas(output, pagesize=(W, 600), pageCompression=1)
    pdf.setTitle("Daksh Dynamics | Team visiting cards")
    pdf.setAuthor("Daksh Dynamics")
    for i, p in enumerate(team, 1):
        roles = [
            wrap(part, BOLD, 14, 346) for part in p["role"].split("|") if part.strip()
        ]
        bio = wrap(p["bio"], REG, 12, 360)
        # Longer edited bios expand their page instead of losing text.
        h = max(620, 439 + sum(map(len, roles)) * 18 + len(bio) * 17)
        pdf.setPageSize((W, h))
        pdf.bookmarkPage(p["id"])
        pdf.addOutlineEntry(p["name"], p["id"])
        draw_card(pdf, p, i, h)
        y = h - 285
        for role in roles:
            pdf.setFillColor(BLUE)
            pdf.circle(33, y + 5, 2.3, fill=1, stroke=0)
            for line in role:
                text(pdf, 44, y, line, 14, INK, BOLD)
                y -= 18
        y -= 8
        for line in bio:
            text(pdf, 30, y, line, 12, BODY)
            y -= 17
        draw_links(pdf, p, i, len(team))
        pdf.showPage()
    pdf.save()
    return output.getvalue()


class handler(BaseHTTPRequestHandler):
    def do_GET(self):
        try:
            with urlopen(SITE + "/api/cards", timeout=8) as response:
                team = json.load(response)["team"]
            content = render(team)
        except (OSError, ValueError, KeyError) as error:
            print(
                "Team export failed",
                type(error).__name__,
                getattr(error, "filename", None),
                file=sys.stderr,
            )
            self.send_error(503, "Could not prepare the team PDF. Please retry.")
            return
        self.send_response(200)
        self.send_header("Content-Type", "application/pdf")
        self.send_header(
            "Content-Disposition", 'attachment; filename="Daksh-Dynamics-Team.pdf"'
        )
        self.send_header("Content-Length", str(len(content)))
        self.send_header("Cache-Control", "private, no-store")
        self.end_headers()
        self.wfile.write(content)


if __name__ == "__main__":
    sys.stdout.buffer.write(render(json.load(sys.stdin)["team"]))
