"""Thumb3 CI previews from out/thumb3/thumbnail-video3.jpg + the face cut-out. Usage: python3 scripts/thumb3_previews.py"""
from PIL import Image, ImageDraw, ImageFont, ImageOps
O = 'out/thumb3/'
im = Image.open(O + 'thumbnail-video3.jpg').convert('RGB')
im.resize((168, round(168 * im.height / im.width)), Image.LANCZOS).save(O + 'thumb3-168.png')
ImageOps.grayscale(im.resize((168, round(168 * im.height / im.width)), Image.LANCZOS)).save(O + 'thumb3-168-gray.png')
ov = im.copy().convert('RGBA'); d = ImageDraw.Draw(ov)
def font(sz):
    try: return ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', sz)
    except Exception: return ImageFont.load_default()
d.rounded_rectangle((1280 - 170, 720 - 60, 1280, 720), 8, fill=(0, 0, 0, 200)); d.text((1280 - 85, 720 - 30), '9:12', fill='white', font=font(30), anchor='mm')
d.rounded_rectangle((0, 0, 220, 70), 35, fill=(0, 0, 0, 200)); d.text((110, 35), 'LAST VIDEO', fill='white', font=font(26), anchor='mm')
ov.convert('RGB').save(O + 'thumb3-overlay.png')
face = Image.open('public/thumbnail-assets/face/face_blazerWhite_concern_right.png').convert('RGBA')
navy = (5, 14, 29); h = 720
big = face.resize((round(face.width * h / face.height), h), Image.LANCZOS)
small = face.resize((168, round(168 * face.height / face.width)), Image.LANCZOS)
sheet = Image.new('RGB', (big.width + 168 + 60, h), navy)
sheet.paste(big, (20, 0), big); sheet.paste(small, (big.width + 40, 20), small)
sheet.save(O + 'face-cutout-review.png')
