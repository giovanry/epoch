from __future__ import annotations

import threading


def start_tray_icon(pairing_token: str) -> None:
    """Launch an optional system tray icon with Copy Pairing Token when pystray is installed."""
    try:
        import pystray  # type: ignore
        from PIL import Image, ImageDraw  # type: ignore
    except ImportError:
        return

    def _copy_token(_icon, _item) -> None:
        try:
            import tkinter as tk

            root = tk.Tk()
            root.withdraw()
            root.clipboard_clear()
            root.clipboard_append(pairing_token)
            root.update()
            root.destroy()
        except Exception:
            pass

    img = Image.new("RGB", (64, 64), color=(192, 81, 47))
    draw = ImageDraw.Draw(img)
    draw.rectangle([16, 16, 48, 48], fill=(250, 247, 242))

    menu = pystray.Menu(
        pystray.MenuItem(f"Copy Pairing Token ({pairing_token[:8]}...)", _copy_token),
        pystray.MenuItem("Quit", lambda icon, _item: icon.stop()),
    )
    icon = pystray.Icon("epoch-companion", img, "Epoch Companion Engine", menu)
    threading.Thread(target=icon.run, daemon=True).start()
