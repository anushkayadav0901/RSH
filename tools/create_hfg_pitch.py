"""Generate the 16:9 Hack for Good pitch PDF with truthful prototype status."""
from pathlib import Path
from reportlab.pdfgen import canvas
from reportlab.lib.colors import HexColor
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / 'docs' / 'HFG_Pitch_Deck.pdf'
W, H = 960, 540
BG = '#0A0D14'
PANEL = '#151C27'
WHITE = '#F5F8FA'
MUTED = '#A9B6C6'
RED = '#F25D65'
TEAL = '#46D5B1'
BLUE = '#74B8F0'

for name, path in [('Arial', 'C:/Windows/Fonts/arial.ttf'), ('Arial-Bold', 'C:/Windows/Fonts/arialbd.ttf')]:
    pdfmetrics.registerFont(TTFont(name, path))

c = canvas.Canvas(str(OUT), pagesize=(W, H))
c.setTitle('Aarogya Raksha - Hack for Good VYUH 11.0 pitch')
c.setAuthor('Aarogya Raksha team')

def color(value): c.setFillColor(HexColor(value))

def text(x, y, value, size=20, bold=False, fill=WHITE):
    color(fill); c.setFont('Arial-Bold' if bold else 'Arial', size); c.drawString(x, y, value)

def lines(x, y, values, size=19, gap=31, fill=MUTED):
    for i, value in enumerate(values): text(x, y - i * gap, value, size, fill=fill)

def box(x, y, w, h, fill=PANEL, radius=18):
    color(fill); c.roundRect(x, y, w, h, radius, fill=1, stroke=0)

def rule(x, y, w, fill=TEAL):
    c.setStrokeColor(HexColor(fill)); c.setLineWidth(3); c.line(x, y, x+w, y)

def dot(x, y, fill=TEAL, r=7): color(fill); c.circle(x, y, r, fill=1, stroke=0)

def base(index, title, kicker=None):
    color(BG); c.rect(0, 0, W, H, fill=1, stroke=0)
    color(RED); c.rect(0, H-9, W, 9, fill=1, stroke=0)
    text(48, 478, title, 31, True)
    if kicker: text(49, 444, kicker, 14, fill=MUTED)
    rule(48, 425, 864, RED)
    text(48, 26, 'AAROGYA RAKSHA  /  VYUH 11.0', 10, True, MUTED)
    text(892, 26, f'{index:02d}', 11, True, MUTED)

def step(x, y, number, title, subtitle, accent=TEAL):
    box(x, y, 257, 168)
    dot(x+28, y+130, accent, 16)
    text(x+22, y+123, str(number), 17, True, BG)
    text(x+20, y+85, title, 20, True)
    text(x+20, y+54, subtitle, 14, fill=MUTED)

# Cover
color(BG); c.rect(0, 0, W, H, fill=1, stroke=0)
color(RED); c.rect(0, H-10, W, 10, fill=1, stroke=0)
box(620, 0, 340, H, '#13252B', 0)
c.setStrokeColor(HexColor(TEAL)); c.setLineWidth(4)
c.circle(792, 270, 125, fill=0, stroke=1)
c.circle(792, 270, 88, fill=0, stroke=1)
color(RED); c.roundRect(770, 235, 44, 70, 7, fill=1, stroke=0); c.roundRect(757, 248, 70, 44, 7, fill=1, stroke=0)
text(52, 416, 'HEALTH  /  OPEN INNOVATION', 15, True, TEAL)
text(52, 337, 'Aarogya', 57, True)
text(52, 270, 'Raksha', 57, True)
text(53, 205, 'Emergency response that connects', 24)
text(53, 173, 'people, care and voice', 24)
text(53, 84, 'Hack for Good - VYUH 11.0  |  IBS Hyderabad  |  December 2026', 15, fill=MUTED)
c.showPage()

base(1, 'The first minutes are fragmented', 'A healthcare coordination problem, especially for an injured or isolated person')
step(48, 200, 1, 'Detection', 'A crash or distress occurs', RED)
step(351, 200, 2, 'Communication', 'Location and context are lost', BLUE)
step(654, 200, 3, 'Response', 'Helpers lack a shared view', TEAL)
text(48, 124, 'Target users: patients, nearby helpers, families and hospital teams', 19, True)
text(48, 88, 'A shared incident record can connect the steps while manual calling stays available.', 17, fill=MUTED)
c.showPage()

base(2, 'One platform for an urgent moment', 'Original SIH concept retained in the HFG repository')
box(48, 123, 412, 272)
text(73, 352, 'Emergency', 23, True, RED)
lines(73, 311, ['SOS with a cancellation countdown', 'Location and incident timeline', 'Helper and hospital alert paths', 'Smart Helmet event listener'], 17, 42)
box(500, 123, 412, 272)
text(525, 352, 'Everyday care', 23, True, TEAL)
lines(525, 311, ['Doctor appointments', 'Medical ID and Health Vault', 'First-aid and Safety Circle', 'Hospital view and patient dashboard'], 17, 42)
text(49, 82, 'Original mobile-first design, navigation and visual identity are preserved.', 18, fill=MUTED)
c.showPage()

base(3, 'Helmet signal to cancellable SOS', 'Physical bridge code and synthetic simulation are distinct demonstration paths')
for x, title, body, accent in [
    (48, 'ESP32', 'Motion and impact data', BLUE),
    (267, 'Bridge', 'Local device to Firestore', TEAL),
    (486, 'Detection', 'Rule or optional ML', RED),
    (705, 'SOS', 'Countdown and alerts', RED),
]:
    box(x, 223, 198, 145); dot(x+28, 333, accent); text(x+18, 286, title, 20, True); text(x+18, 250, body, 12, fill=MUTED)
for x in (248, 467, 686):
    c.setStrokeColor(HexColor(TEAL)); c.setLineWidth(3); c.line(x, 295, x+15, 295)
text(48, 152, 'Debounce repeated readings. Check for an active SOS first.', 19, True)
text(48, 110, 'No physical helmet run is claimed for this HFG build.', 16, fill=MUTED)
c.showPage()

base(4, 'Kaya connects conversation to care', 'ElevenLabs voice and typed requests use the same app tools')
step(48, 215, 1, 'Listen', 'Tap to grant microphone', BLUE)
step(351, 215, 2, 'Understand', 'Scribe transcribes speech', TEAL)
step(654, 215, 3, 'Act', 'Open a real app workflow', RED)
text(48, 163, '“SOS” opens the existing cancellable emergency flow.', 21, True)
text(48, 123, 'Demo doctor cards open booking with the selected time. The patient confirms.', 18, fill=MUTED)
text(48, 83, 'Live API use needs Firebase deployment, an ElevenLabs key and a voice ID.', 15, fill=MUTED)
c.showPage()

base(5, 'Voice does not control emergency safety', 'Manual SOS and typed interaction remain available when audio or the network fails')
box(48, 150, 400, 245)
text(72, 350, 'Voice path', 23, True, TEAL)
lines(72, 306, ['Microphone permission', 'Authenticated transcription', 'Command or Kaya reply', 'Optional spoken guidance'], 18, 41)
box(488, 150, 424, 245)
text(512, 350, 'Fallback path', 23, True, RED)
lines(512, 306, ['Manual SOS control', 'Cancellable countdown', 'Text response when audio fails', 'Call 112 or 108 directly'], 18, 41)
text(48, 98, 'The browser cannot listen when the page is closed.', 17, True)
c.showPage()

base(6, 'Architecture connects app, cloud and voice', 'Secrets remain in server-side Firebase Functions')
box(48, 290, 202, 102); text(69, 349, 'Patient app', 21, True); text(69, 318, 'React + Capacitor', 14, fill=MUTED)
box(375, 290, 210, 102); text(393, 349, 'Firebase', 21, True); text(393, 318, 'Auth + Firestore', 14, fill=MUTED)
box(708, 290, 204, 102); text(728, 349, 'Care teams', 21, True); text(728, 318, 'Scoped portal views', 14, fill=MUTED)
box(48, 130, 202, 102); text(69, 189, 'Smart Helmet', 21, True); text(69, 158, 'ESP32 + Node bridge', 14, fill=MUTED)
box(375, 130, 210, 102); text(393, 189, 'Cloud Functions', 21, True); text(393, 158, 'Token checks + proxy', 14, fill=MUTED)
box(708, 130, 204, 102); text(728, 189, 'ElevenLabs', 21, True); text(728, 158, 'Scribe + speech', 14, fill=MUTED)
for y in (340, 180):
    c.setStrokeColor(HexColor(TEAL)); c.setLineWidth(3); c.line(252, y, 368, y); c.line(587, y, 701, y)
text(48, 80, 'Optional: Gemini assistance and Python ML severity service', 15, fill=MUTED)
c.showPage()

base(7, 'A practical five-minute demonstration', 'Use synthetic data; cancel an SOS before any configured alert sends')
items = [
    ('0:00', 'Show the emergency gap and patient dashboard'),
    ('0:50', 'Show the synthetic crash or helmet telemetry route'),
    ('1:45', 'Say “SOS” to Kaya; show and cancel the countdown'),
    ('2:45', 'Ask for a nearby hospital and open care'),
    ('3:35', 'Show appointment, vault and hospital view'),
    ('4:25', 'Explain tests, safety limits and next steps'),
]
for i, (time, value) in enumerate(items):
    y = 380 - i*52
    dot(59, y+5, RED if i == 2 else TEAL, 6)
    text(80, y, time, 17, True, TEAL)
    text(162, y, value, 18)
c.showPage()

base(8, 'What is tested and what still needs proof', 'Prototype evidence from this repository, not a clinical validation claim')
box(48, 132, 410, 264)
text(72, 350, 'Verified in code', 23, True, TEAL)
lines(72, 306, ['Normal sensor movement', 'Critical crash classification', 'Voice command routing', 'False alarm phrase handling', 'Frontend and Functions builds'], 17, 37)
box(498, 132, 414, 264)
text(522, 350, 'Needs live verification', 23, True, RED)
lines(522, 306, ['ElevenLabs credentials and voice', 'Firebase multi-user dispatch', 'Physical helmet run', 'Native mobile audio behaviour', 'Clinical and privacy review'], 17, 37)
c.showPage()

base(9, 'A focused route to real-world impact', 'The next milestone is a controlled pilot with verified care partners')
step(48, 219, 1, 'Secure', 'Per-incident access rules', RED)
step(351, 219, 2, 'Validate', 'Hardware and voice tests', BLUE)
step(654, 219, 3, 'Pilot', 'Hospital-led workflows', TEAL)
text(48, 154, 'Aarogya Raksha is an existing SIH project enhanced for Hack for Good.', 18, True)
text(48, 112, 'Repository: github.com/anushkayadav0901/HFG', 18, fill=TEAL)
text(48, 76, 'Current build is a prototype; no HFG deployment URL is claimed.', 15, fill=MUTED)
c.showPage()

c.save()
print(OUT)
