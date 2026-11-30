"""Face cut-out for Thumb3: crop (watermark out), rembg birefnet-portrait, edge clean, numeric checks."""
import sys, numpy as np
from PIL import Image, ImageFilter
from scipy import ndimage as ndi
from rembg import new_session, remove
from pymatting import estimate_foreground_ml

SRC, OUT = sys.argv[1], sys.argv[2]
MODEL = sys.argv[3] if len(sys.argv) > 3 else 'birefnet-portrait'
CROP = (350, 0, 2500, 1568)  # subject spans about x 580-2230; sparkle watermark sits right of x 2580
im = Image.open(SRC).convert('RGB')
old_bg = np.array(im.crop((0, 0, 300, 300))).reshape(-1, 3).mean(0)
c = im.crop(CROP)
c = c.resize((round(c.width * 1300 / c.height), 1300), Image.LANCZOS)  # downscale first (memory)
kw = dict(alpha_matting=True, alpha_matting_foreground_threshold=240, alpha_matting_background_threshold=15, alpha_matting_erode_size=8) if MODEL != 'birefnet-portrait' else {}
m = remove(c, session=new_session(MODEL), only_mask=True, **kw)
a = np.array(m).astype(np.float32) / 255
a = ndi.grey_erosion(a, size=(3, 3))                       # ~1 px erode against the grey halo
a = np.array(Image.fromarray((a * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(0.8))).astype(np.float32) / 255  # ~1 px feather
a[a < 0.02] = 0
rgb = np.array(c).astype(np.float64) / 255
fg = estimate_foreground_ml(rgb, a.astype(np.float64))   # decontaminate edge colour
out = np.dstack([np.clip(fg, 0, 1), a])
img = Image.fromarray((out * 255).astype(np.uint8), 'RGBA')
if img.height > 1300:
    img = img.resize((round(img.width * 1300 / img.height), 1300), Image.LANCZOS)
img.save(OUT, optimize=True)

A = np.array(img)[..., 3] / 255; RGB = np.array(img)[..., :3].astype(float); h, w = A.shape
corners = [A[:20, :20].max(), A[:20, -20:].max(), A[-20:, :20].max(), A[-20:, -20:].max()]
cov = (A > 0.5).mean()
lab, n = ndi.label(A > 0.5); sizes = np.bincount(lab.ravel())[1:]
big = sizes.max() / sizes.sum()
edge = (A > 0.05) & (A < 0.95)
edge_col = RGB[edge].mean(0); dist = np.linalg.norm(edge_col - old_bg)
s = int(0.15 * min(h, w)); br = A[-s:, -s:]
res = {
 'mode': img.mode, 'size': img.size, 'corners_max_alpha': [round(float(x), 3) for x in corners],
 'coverage_pct': round(cov * 100, 1), 'regions': int(n), 'largest_region_share': round(float(big), 4),
 'edge_avg_rgb': edge_col.round(1).tolist(), 'old_bg_rgb': old_bg.round(1).tolist(), 'edge_dist_from_bg': round(float(dist), 1),
 'bottom_right_square_px': s, 'bottom_right_opaque_px': int((br > 0.5).sum()),
}
for k, v in res.items(): print(k, v)
ok = img.mode == 'RGBA' and max(corners) == 0 and 0.25 <= cov <= 0.65 and big > 0.98 and dist > 40 and res['bottom_right_opaque_px'] == 0
print('CUTOUT CHECK', 'PASSED' if ok else 'FAILED'); sys.exit(0 if ok else 1)
