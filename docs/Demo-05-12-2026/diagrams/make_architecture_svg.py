"""Generates the UML 2 component diagram of the StudyLoft architecture at PA3 (tag PA3-submission).
Output: architecture_PA3.svg. Every component and dependency comes from the imports of the PA3 code."""

W, H = 1640, 1130
INK = "#1f2328"
MUTED = "#57606a"
FILL = "#ffffff"
TIER = {"client": "#eef4fb", "rt": "#f1f8f1", "app": "#fbf6ec", "data": "#f4f0fa"}
out = []
add = out.append


def esc(t):
    return t.replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;")


def text(x, y, s, size=13, weight="normal", anchor="middle", color=INK, italic=False):
    st = ' font-style="italic"' if italic else ""
    add(f'<text x="{x}" y="{y}" font-size="{size}" font-weight="{weight}" text-anchor="{anchor}" fill="{color}"{st}>{esc(s)}</text>')


def package(x, y, w, h, title, fill):
    # UML package: tab with the name, then the body
    tw = max(180, len(title) * 7.6 + 24)
    add(f'<path d="M{x},{y + 24} V{y} H{x + tw} V{y + 24}" fill="{fill}" stroke="{INK}" stroke-width="1.2"/>')
    add(f'<rect x="{x}" y="{y + 24}" width="{w}" height="{h - 24}" fill="{fill}" stroke="{INK}" stroke-width="1.2"/>')
    text(x + 12, y + 17, title, 13, "bold", "start")


def boundary(x, y, w, h, title, sub):
    add(f'<rect x="{x}" y="{y}" width="{w}" height="{h}" fill="none" stroke="{INK}" stroke-width="1.6" stroke-dasharray="8 5" rx="4"/>')
    text(x + 14, y + 22, title, 14, "bold", "start")
    text(x + 14, y + 40, sub, 12, "normal", "start", MUTED)


def comp_icon(x, y):
    # UML component icon: a small box with two tabs on its left side
    add(f'<rect x="{x}" y="{y}" width="16" height="20" fill="{FILL}" stroke="{INK}" stroke-width="1"/>')
    add(f'<rect x="{x - 5}" y="{y + 4}" width="10" height="4" fill="{FILL}" stroke="{INK}" stroke-width="1"/>')
    add(f'<rect x="{x - 5}" y="{y + 12}" width="10" height="4" fill="{FILL}" stroke="{INK}" stroke-width="1"/>')


def component(x, y, w, h, name, lines=(), stereo="component", pattern=None):
    add(f'<rect x="{x}" y="{y}" width="{w}" height="{h}" fill="{FILL}" stroke="{INK}" stroke-width="1.3"/>')
    comp_icon(x + w - 24, y + 8)
    cx = x + w / 2 - 8
    ty = y + 20
    text(cx, ty, f"«{stereo}»", 11, "normal", "middle", MUTED)
    text(cx, ty + 17, name, 14, "bold")
    for i, l in enumerate(lines):
        text(x + w / 2, ty + 36 + i * 16, l, 11.5, "normal", "middle", MUTED)
    if pattern:
        text(x + w / 2, y + h - 8, pattern, 11.5, "bold", "middle", "#0b5394", italic=True)


def lollipop_up(cx, top_y, label, label_side="right", stem=22):
    """Provided interface on the top edge of a component: stem up from top_y, ball at the end."""
    by = top_y - stem
    add(f'<line x1="{cx}" y1="{top_y}" x2="{cx}" y2="{by + 7}" stroke="{INK}" stroke-width="1.3"/>')
    add(f'<circle cx="{cx}" cy="{by}" r="7" fill="{FILL}" stroke="{INK}" stroke-width="1.3"/>')
    if label_side == "right":
        text(cx + 12, by + 4, label, 12, "normal", "start", INK, italic=True)
    else:
        text(cx - 12, by + 4, label, 12, "normal", "end", INK, italic=True)
    return (cx, by)


def socket_on(cx, cy, opening="down"):
    """Required interface: half circle around the ball, opening toward the requiring side."""
    r = 11
    if opening == "up":
        add(f'<path d="M{cx - r},{cy} A{r},{r} 0 0 0 {cx + r},{cy}" fill="none" stroke="{INK}" stroke-width="1.3"/>')
    else:
        add(f'<path d="M{cx - r},{cy} A{r},{r} 0 0 1 {cx + r},{cy}" fill="none" stroke="{INK}" stroke-width="1.3"/>')


def dep(points, label=None, lpos=None, anchor="start"):
    """UML dependency: dashed line with an open arrowhead at the last point."""
    d = "M" + " L".join(f"{x},{y}" for x, y in points)
    add(f'<path d="{d}" fill="none" stroke="{INK}" stroke-width="1.2" stroke-dasharray="6 4" marker-end="url(#open)"/>')
    if label:
        lx, ly = lpos
        text(lx, ly, label, 11.5, "normal", anchor, MUTED, italic=True)


def assembly(x1, y1, x2, y2):
    """Plain line from a requiring component to a socket (assembly connector)."""
    add(f'<line x1="{x1}" y1="{y1}" x2="{x2}" y2="{y2}" stroke="{INK}" stroke-width="1.3"/>')


add(f'<svg xmlns="http://www.w3.org/2000/svg" width="{W}" height="{H}" viewBox="0 0 {W} {H}" font-family="Helvetica, Arial, sans-serif">')
add('<defs><marker id="open" markerWidth="12" markerHeight="12" refX="10" refY="5" orient="auto" markerUnits="userSpaceOnUse">'
    f'<path d="M0,0 L10,5 L0,10" fill="none" stroke="{INK}" stroke-width="1.3"/></marker></defs>')
add(f'<rect width="{W}" height="{H}" fill="#ffffff"/>')
text(W / 2, 30, "StudyLoft – High-Level Architecture at PA3 (UML 2 component diagram)", 20, "bold")
text(W / 2, 52, "Code of tag PA3-submission (29/11/2026). Tiers as in Design Document, Section 1 (System Architecture).", 13, "normal", "middle", MUTED)

# ---------------- Client tier ----------------
package(30, 70, 1580, 200, "Client Tier – browser: React SPA (Vite build)", TIER["client"])
component(60, 120, 330, 130, "Pages and UI", ["LoginPage, LibraryPage, StorePage", "SeatGrid, ChatPanel, StudyTimerPanel, TopBar"])
component(470, 120, 250, 130, "api.ts", ["REST client (fetch /api)", "ApiError, typed JSON"])
component(800, 120, 250, 130, "AuthContext", ["login state, JWT token", "(kept in localStorage)"])
component(1130, 120, 300, 130, "SocketContext", ["socket.io-client", "io({ auth: { token } })"])
# client-internal dependencies (top lane)
dep([(225, 120), (225, 100), (595, 100), (595, 118)])
dep([(225, 100), (925, 100), (925, 118)])
dep([(225, 100), (1280, 100), (1280, 118)], "uses", (600, 95))
dep([(1130, 210), (1052, 210)], "token", (1091, 203), "middle")
dep([(800, 225), (722, 225)], "login, register", (761, 241), "middle")

# ---------------- Server boundary ----------------
boundary(30, 315, 1580, 660, "«subsystem» StudyLoft server – one Node.js process, port 3000 (index.ts, app.ts)", "")
text(1595, 333, "index.ts: reads .env, checks the database, starts the server · app.ts: REST API, Socket.io, /health, and the client build on one HTTP server", 11.5, "normal", "end", MUTED)

# Real-Time and REST interface row
package(50, 390, 690, 175, "Application & REST API Tier – interface", TIER["app"])
component(70, 440, 210, 110, "Static client", ["express.static", "client/dist, GET /"])
component(300, 440, 420, 110, "REST API (Express /api)", ["apiRouter, authRoutes, storeRoutes", "requireAuth (Bearer JWT), JSON errors"])
package(760, 390, 830, 175, "Real-Time / WebSocket Tier", TIER["rt"])
component(780, 440, 190, 110, "socketAuth", ["JWT check of every", "handshake"])
component(990, 440, 190, 110, "libraryHandlers", ["library:join/leave", "seat:take"])
component(1200, 440, 170, 110, "chatHandlers", ["chat:message (≤ 140 chars)", "chat:emoji"])
component(1390, 440, 180, 110, "timerHandlers", ["timer:start, pause, autoPause,", "resume, finish"])

# provided interfaces of the server and the client's use of them
p_static = lollipop_up(175, 440, "GET / (HTML, JS)", "left", stem=66)
p_rest = lollipop_up(510, 440, "REST /api (HTTP, JSON)", "right", stem=66)
p_ws = lollipop_up(1110, 390, "WebSocket events (Socket.io)", "right", stem=20)
socket_on(*p_static, "up"); assembly(175, 250, 175, p_static[1] - 11)
socket_on(*p_rest, "up"); assembly(595, 250, 595, 296); assembly(595, 296, 510, 296); assembly(510, 296, 510, p_rest[1] - 11)
socket_on(*p_ws, "up"); assembly(1280, 250, 1280, 345); assembly(1280, 345, 1110, 345); assembly(1110, 345, 1110, p_ws[1] - 11)
text(1600, 290, "events in: library:*, seat:take, chat:*, timer:*", 11.5, "normal", "end", MUTED, True)
text(1600, 306, "events out (push): room:state, chat:new, timer:state, session:result", 11.5, "normal", "end", MUTED, True)

# Domain row
package(50, 650, 1540, 165, "Application & REST API Tier – domain (design patterns of the four use cases)", TIER["app"])
component(70, 695, 300, 105, "StoreService", ["ItemFactory, StoreItem,", "PurchaseCheck, Inventory"], pattern="Factory – UC3")
component(390, 695, 230, 105, "AuthService", ["TokenService (JWT),", "PasswordHasher (bcrypt)"])
component(900, 695, 260, 105, "LibraryRoom", ["RoomObserver, UserClient,", "RoomState (24 seats)"], pattern="Observer – UC1")
component(1180, 695, 190, 105, "StudyTimer", ["IdleState, RunningState,", "PausedState"], pattern="State – UC2")
component(1390, 695, 180, 105, "PointService", ["StandardPointStrategy,", "TierPolicy"], pattern="Strategy – UC4")

# interface row -> domain (one lane per dependency, no shared segments)
dep([(340, 550), (340, 693)], "listItems, buyItem", (348, 625), "start")
dep([(560, 550), (560, 693)], "register, login, verifyToken", (566, 625), "start")
dep([(875, 550), (875, 600), (600, 600), (600, 693)], "TokenService.verify (JWT)", (740, 594), "middle")
dep([(1085, 550), (1085, 693)], "joinRoom, leaveRoom, takeSeat", (1079, 640), "end")
dep([(1285, 550), (1285, 583), (1130, 583), (1130, 693)], "receiveMessage", (1207, 574), "middle")
dep([(1410, 550), (1410, 600), (1150, 600), (1150, 693)], "setStatus, releaseSeat", (1404, 595), "end")
dep([(1450, 550), (1450, 625), (1340, 625), (1340, 693)], "startTimer … finishTimer", (1444, 620), "end")
dep([(1540, 550), (1540, 693)], "awardPoints", (1534, 645), "end")

# Data access row
package(50, 838, 1540, 127, "Data Tier – access (repositories behind interfaces)", TIER["data"])
component(70, 902, 300, 60, "PgStoreRepository", [], stereo="component")
component(390, 902, 370, 60, "PgUserRepository", [], stereo="component")
component(1180, 902, 390, 60, "PgSessionRepository", [], stereo="component")
p_sr = lollipop_up(220, 902, "StoreRepository", "right", stem=26)
p_ur = lollipop_up(505, 902, "UserRepository", "right", stem=26)
p_ss = lollipop_up(1375, 902, "SessionRepository", "right", stem=26)
for p in (p_sr, p_ur, p_ss):
    socket_on(*p, "down")
# required interfaces: assembly lines from the services to the sockets
assembly(220, 800, 220, p_sr[1] - 11)
assembly(505, 800, 505, p_ur[1] - 11)
# timerHandlers needs UserRepository and SessionRepository: right edge, then a lane between the packages
add(f'<path d="M1570,500 H1597 V832 H505" fill="none" stroke="{INK}" stroke-width="1.3"/>')
assembly(1375, 832, 1375, p_ss[1] - 11)
add(f'<circle cx="1375" cy="832" r="3" fill="{INK}"/><circle cx="505" cy="832" r="3" fill="{INK}"/>')
text(1590, 826, "timerHandlers: findById, pointsEarnedToday, saveFinishedSession", 11.5, "normal", "end", MUTED, True)

# ---------------- Data tier: database ----------------
package(470, 1000, 700, 115, "Data Tier – database", TIER["data"])
cx, cy, rw = 860, 1060, 150
add(f'<path d="M{cx - rw},{cy - 18} A{rw},12 0 0 1 {cx + rw},{cy - 18} V{cy + 34} A{rw},12 0 0 1 {cx - rw},{cy + 34} Z" fill="{FILL}" stroke="{INK}" stroke-width="1.3"/>')
add(f'<path d="M{cx - rw},{cy - 18} A{rw},12 0 0 0 {cx + rw},{cy - 18}" fill="none" stroke="{INK}" stroke-width="1.3"/>')
text(cx, cy + 6, "«database» PostgreSQL", 13, "bold")
text(cx, cy + 24, "users, study_sessions, items, inventory", 11.5, "normal", "middle", MUTED)
# provided interface SQL on the left of the cylinder, required by the three repositories
bx, byy = cx - rw - 40, cy + 8
add(f'<line x1="{cx - rw}" y1="{byy}" x2="{bx + 7}" y2="{byy}" stroke="{INK}" stroke-width="1.3"/>')
add(f'<circle cx="{bx}" cy="{byy}" r="7" fill="{FILL}" stroke="{INK}" stroke-width="1.3"/>')
add(f'<path d="M{bx - 1},{byy - 11} A11,11 0 0 0 {bx - 1},{byy + 11}" fill="none" stroke="{INK}" stroke-width="1.3"/>')
text(bx + 4, byy - 18, "SQL (pg)", 12, "normal", "middle", INK, True)
for x in (220, 505, 1375):
    assembly(x, 962, x, 985)
add(f'<path d="M220,985 H1375" fill="none" stroke="{INK}" stroke-width="1.3"/>')
add(f'<path d="M600,985 V{byy} H{bx - 12}" fill="none" stroke="{INK}" stroke-width="1.3"/>')
add(f'<circle cx="505" cy="985" r="3" fill="{INK}"/><circle cx="600" cy="985" r="3" fill="{INK}"/>')

# legend
lx, ly = 1200, 1000
add(f'<rect x="{lx}" y="{ly}" width="400" height="115" fill="#fafbfc" stroke="{MUTED}" stroke-width="1"/>')
text(lx + 12, ly + 20, "Notation (UML 2)", 12.5, "bold", "start")
add(f'<line x1="{lx + 14}" y1="{ly + 40}" x2="{lx + 32}" y2="{ly + 40}" stroke="{INK}" stroke-width="1.3"/><circle cx="{lx + 39}" cy="{ly + 40}" r="7" fill="#fff" stroke="{INK}" stroke-width="1.3"/>')
text(lx + 60, ly + 44, "provided interface (ball)", 11.5, "normal", "start")
add(f'<path d="M{lx + 28},{ly + 66} A11,11 0 0 1 {lx + 50},{ly + 66}" fill="none" stroke="{INK}" stroke-width="1.3"/><line x1="{lx + 39}" y1="{ly + 55}" x2="{lx + 39}" y2="{ly + 47}" stroke="{INK}" stroke-width="1.3"/>')
text(lx + 60, ly + 66, "required interface (socket), joined by a line", 11.5, "normal", "start")
add(f'<path d="M{lx + 14},{ly + 82} H{lx + 48}" fill="none" stroke="{INK}" stroke-width="1.2" stroke-dasharray="6 4" marker-end="url(#open)"/>')
text(lx + 60, ly + 86, "dependency: calls an operation", 11.5, "normal", "start")
text(lx + 12, ly + 106, "Blue italic: design pattern and use case of the component", 11.5, "normal", "start", "#0b5394", True)
add("</svg>")
open(__import__("os").path.join(__import__("os").path.dirname(__file__), "architecture_PA3.svg"), "w").write("\n".join(out))
print("ok")
