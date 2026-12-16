#!/usr/bin/env python3
"""Local server for gear-tool.html:
- Dynamically parses game.js so new bows, equipment, materials, and collectibles always appear.
- Auto-loads models/gear-png.js on startup.
- Saves edits directly back to models/gear-png.js with one click (no manual download/move).
"""
import http.server
import json
import re
import socket
import threading
import webbrowser
from pathlib import Path

ROOT = Path(__file__).resolve().parent
GEAR_PNG_PATH = ROOT / "models" / "gear-png.js"
GAME_JS_PATH = ROOT / "game.js"


def extract_catalog():
    names = {"chest": [], "boots": [], "glove": [], "helm": [], "neck": [], "w": []}
    bows = []
    icons = []
    seen_icons = set()
    item_meta = {}

    def add_unique(lst, val):
        if val and val not in lst:
            lst.append(val)

    def add_icon(val, meta=None):
        if not val:
            return
        if val not in seen_icons:
            seen_icons.add(val)
            icons.append(val)
        if meta:
            item_meta[val] = {**item_meta.get(val, {}), **meta}

    if not GAME_JS_PATH.exists():
        return {"names": names, "bows": bows, "icons": icons, "itemMeta": item_meta}

    src = GAME_JS_PATH.read_text(encoding="utf-8", errors="replace")

    # 1. SKIN_BOW_DEFS
    m_skin = re.search(r"const SKIN_BOW_DEFS=Object\.freeze\(\{(.*?)\n\}\);", src, re.S)
    if m_skin:
        for block in re.finditer(r"(\w+):\{([^}]+)\}", m_skin.group(1)):
            skey, body = block.group(1), block.group(2)
            m_nm = re.search(r"name:'([^']+)'", body)
            if m_nm:
                nm = m_nm.group(1)
                xb = "crossbow:true" in body or "弩" in nm
                add_unique(bows, nm)
                add_unique(names["w"], nm)
                add_icon(nm, {"s": "w", "nm": nm, "skinBow": skey, "crossbow": xb, "q": 5})

    # 2. Named bows & equipment via setItemDisplayName
    for nm in re.findall(r"setItemDisplayName\([^,]+,'([^']+)'\)", src):
        if len(nm) > 16 or any(ch in nm for ch in ("（", "。", "，", "：", "！")):
            continue
        if any(k in nm for k in ("弓", "弩")):
            add_unique(bows, nm)
            add_unique(names["w"], nm)
            add_icon(nm, {"s": "w", "nm": nm, "crossbow": "弩" in nm, "q": 3})
        else:
            add_icon(nm)

    # 3. Direct nm:'...' items (strictly short item names, no descriptions)
    bad_exact = {"衣服", "頭盔", "手套", "鞋子", "項鍊", "武器", "戒指", "耳環", "衝刺狂", "智慧箭", "時間之王", "蟲洞", "巨化"}
    for nm in re.findall(r"nm:'([^']+)'", src):
        if not nm or nm in bad_exact or len(nm) > 14:
            continue
        if any(ch in nm for ch in ("（", "）", "。", "，", "：", "！", "・", "\n")):
            continue
        add_icon(nm)
        if nm.endswith(("弓", "弩")):
            add_unique(bows, nm)
            add_unique(names["w"], nm)
            add_icon(nm, {"s": "w", "nm": nm, "crossbow": "弩" in nm, "q": 2})
        elif any(nm.endswith(sfx) for sfx in ("盔", "帽", "冠", "面具", "兜帽", "頭帶", "髮箍", "之角", "之冕")):
            add_unique(names["helm"], nm)
            add_icon(nm, {"s": "helm", "nm": nm, "q": 2})
        elif any(nm.endswith(sfx) for sfx in ("靴", "鞋", "履", "腳套")):
            add_unique(names["boots"], nm)
            add_icon(nm, {"s": "boots", "nm": nm, "q": 2})
        elif any(nm.endswith(sfx) for sfx in ("手", "護腕", "袖套", "巨掌")):
            add_unique(names["glove"], nm)
            add_icon(nm, {"s": "glove", "nm": nm, "q": 2})
        elif any(nm.endswith(sfx) for sfx in ("項鍊", "圍巾", "墜飾", "吊墜", "鎖鏈", "領巾", "領結", "勳章", "聽診器", "玉佩", "項圈", "護符")):
            add_unique(names["neck"], nm)
            add_icon(nm, {"s": "neck", "nm": nm, "q": 2})
        elif any(nm.endswith(sfx) for sfx in ("甲", "鎧", "衣", "袍", "服", "裝")):
            add_unique(names["chest"], nm)
            add_icon(nm, {"s": "chest", "nm": nm, "q": 2})

    # 4. POT_META
    m_pot = re.search(r"const POT_META=\{([^;]+)\};", src)
    if m_pot:
        for m in re.finditer(r"(\w+):\{name:'([^']+)'\}", m_pot.group(1)):
            pid, nm = m.group(1), m.group(2)
            add_icon(nm, {"s": "tool", "pot": pid, "nm": nm, "q": 1})

    # 5. MATS
    m_mat = re.search(r"const MATS=\[(.*?)\];", src, re.S)
    if m_mat:
        for m in re.finditer(r"id:'([^']+)',n:'([^']+)'", m_mat.group(1)):
            mid, nm = m.group(1), m.group(2)
            add_icon(nm, {"s": "tool", "mat": mid, "nm": nm, "q": 1})

    # 6. Collectibles
    for m in re.finditer(r"(\w+):Object\.freeze\(\{name:'([^']+)',display:Object\.freeze\(\{category:'collectible'", src):
        cid, nm = m.group(1), m.group(2)
        add_icon(nm, {"s": "tool", "pot": "collectible", "cid": cid, "nm": nm, "q": 3})

    # 7. Pets (PET_DEFS)
    pets = []
    m_pet = re.search(r"const PET_DEFS=Object\.freeze\(\{(.*?)\n\}\);", src, re.S)
    if m_pet:
        for m in re.finditer(r"id:'([^']+)',name:'([^']+)'", m_pet.group(1)):
            pid, nm = m.group(1), m.group(2)
            pets.append(nm)
            add_icon(nm, {"s": "pet", "petId": pid, "nm": nm, "q": 5})

    return {"names": names, "bows": bows, "icons": icons, "itemMeta": item_meta, "pets": pets}


class Handler(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=str(ROOT), **kwargs)

    def end_headers(self):
        self.send_header("Cache-Control", "no-store")
        super().end_headers()

    def _send_json(self, code, obj):
        body = json.dumps(obj, ensure_ascii=False).encode("utf-8")
        self.send_response(code)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def do_GET(self):
        path = self.path.split("?", 1)[0]
        if path == "/api/catalog":
            try:
                self._send_json(200, extract_catalog())
            except Exception as e:
                self._send_json(500, {"error": str(e)})
            return
        if path == "/api/gear-png":
            try:
                if GEAR_PNG_PATH.exists():
                    raw = GEAR_PNG_PATH.read_text(encoding="utf-8")
                    idx = raw.find("=")
                    payload = raw[idx + 1 :].strip().rstrip(";") if idx >= 0 else "{}"
                    data = json.loads(payload)
                else:
                    data = {}
                self._send_json(200, {"ok": True, "data": data})
            except Exception as e:
                self._send_json(500, {"ok": False, "error": str(e)})
            return
        super().do_GET()

    def do_POST(self):
        path = self.path.split("?", 1)[0]
        if path == "/api/save-gear-png":
            try:
                length = int(self.headers.get("Content-Length", "0"))
                raw = self.rfile.read(length).decode("utf-8")
                body = json.loads(raw)
                packed = body.get("data")
                if not isinstance(packed, dict):
                    self._send_json(400, {"ok": False, "error": "Invalid data payload"})
                    return
                js_text = "window.GEAR_PNG=" + json.dumps(packed, ensure_ascii=False, separators=(",", ":")) + ";\n"
                GEAR_PNG_PATH.parent.mkdir(parents=True, exist_ok=True)
                tmp = GEAR_PNG_PATH.with_suffix(".js.tmp")
                tmp.write_text(js_text, encoding="utf-8")
                tmp.replace(GEAR_PNG_PATH)
                self._send_json(200, {"ok": True, "path": str(GEAR_PNG_PATH.relative_to(ROOT)), "bytes": len(js_text.encode("utf-8"))})
            except Exception as e:
                self._send_json(500, {"ok": False, "error": str(e)})
            return
        self._send_json(404, {"error": "Not found"})

    def log_message(self, fmt, *args):
        pass


def pick_port(preferred=8765):
    for p in range(preferred, preferred + 20):
        with socket.socket(socket.AF_INET, socket.SOCK_STREAM) as s:
            if s.connect_ex(("127.0.0.1", p)) != 0:
                return p
    return 0


def main():
    port = pick_port(8765)
    server = http.server.ThreadingHTTPServer(("127.0.0.1", port), Handler)
    actual_port = server.server_address[1]
    url = f"http://127.0.0.1:{actual_port}/gear-tool.html"
    print(f"裝備部件調整台伺服器已啟動：{url}")
    print(f"資料目錄：{ROOT}")
    print("關閉此視窗即可停止伺服器。")
    threading.Timer(0.4, lambda: webbrowser.open(url)).start()
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        pass
    finally:
        server.server_close()


if __name__ == "__main__":
    main()
