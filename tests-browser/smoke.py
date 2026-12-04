"""Teste de fumaça da Véspera Skin Lab (Playwright Python, API síncrona).

Uso:   python -P tests-browser/smoke.py
Servidor: usa SMOKE_URL se definida; senão serve dist/ com `python -m http.server`
em uma porta livre, iniciado e encerrado pelo próprio teste.
"""
import os
import socket
import subprocess
import sys
import time
import urllib.request
from pathlib import Path
from urllib.parse import urlparse

from playwright.sync_api import sync_playwright

RAIZ = Path(__file__).resolve().parent.parent
falhas = []


def check(nome, ok, detalhe=""):
    print(("PASS " if ok else "FAIL ") + nome + (f" -> {detalhe}" if detalhe and not ok else ""))
    if not ok:
        falhas.append(nome)


def no_ar(url):
    try:
        with urllib.request.urlopen(url, timeout=2) as r:
            return r.status == 200
    except Exception:
        return False


def porta_livre():
    with socket.socket() as s:
        s.bind(("127.0.0.1", 0))
        return s.getsockname()[1]


def iniciar_servidor():
    url = os.environ.get("SMOKE_URL")
    if url:
        return url.rstrip("/") + "/", None
    dist = RAIZ / "dist"
    if not (dist / "index.html").exists():
        sys.exit("dist/index.html não encontrado.")
    porta = porta_livre()
    proc = subprocess.Popen([sys.executable, "-m", "http.server", str(porta), "--bind", "127.0.0.1", "-d", str(dist)],
                            stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    url = f"http://127.0.0.1:{porta}/"
    for _ in range(100):
        if no_ar(url):
            return url, proc
        time.sleep(0.1)
    proc.kill()
    sys.exit("O servidor local não respondeu.")


def rodar_cenario(browser, base, nome, **opcoes):
    origem = urlparse(base).netloc
    context = browser.new_context(**opcoes)
    page = context.new_page()
    erros = []
    requisicoes = []
    page.on("pageerror", lambda e: erros.append("pageerror: " + str(e)))
    page.on("console", lambda m: erros.append("console: " + m.text) if m.type == "error" else None)

    resp = page.goto(base, wait_until="load")
    check(f"[{nome}] status 200", resp is not None and resp.status == 200, getattr(resp, "status", None))
    page.wait_for_function("() => document.documentElement.classList.contains('js-ready')")
    check(f"[{nome}] título presente", bool(page.title().strip()), repr(page.title()))
    check(f"[{nome}] exatamente um H1", page.locator("h1").count() == 1, page.locator("h1").count())
    links = page.eval_on_selector_all("a[href*='wa.me'], a[href*='whatsapp.com']", "els => els.map(e => e.href)")
    ruins = [h for h in links if not (h.startswith("https://wa.me/") or h.startswith("https://api.whatsapp.com"))]
    check(f"[{nome}] links do WhatsApp (se houver) são válidos", not ruins, ruins[:2])

    page.on("request", lambda r: requisicoes.append((r.method, r.url)))

    # Catálogo: trocar de categoria.
    aba = page.locator("[data-treatment=body]")
    aba.scroll_into_view_if_needed()
    aba.click()
    page.wait_for_function("() => document.querySelector('#catalog-title').textContent === 'Uma pausa para o corpo.'")
    check(f"[{nome}] catálogo troca de categoria",
          aba.get_attribute("aria-pressed") == "true"
          and page.locator("[data-treatment=face]").get_attribute("aria-pressed") == "false"
          and page.locator("#catalog-items li").count() == 3)

    # Agenda simulada: concluir com dados fictícios.
    page.locator("#catalog-book").click()
    dialogo = page.locator("dialog.booking[open]")
    dialogo.wait_for(state="visible")
    check(f"[{nome}] agenda abre com a categoria escolhida", dialogo.locator("#service").input_value() == "Corporal")
    dialogo.locator("label:has(input[value='14h30']) span").click()
    dialogo.locator("#booking-confirm").click()
    page.wait_for_function("() => !document.querySelector('#booking-success').hidden")
    detalhe = dialogo.locator("#success-details").inner_text()
    check(f"[{nome}] agenda conclui a simulação", detalhe.strip() == "Corporal às 14h30.", detalhe)

    fora = [(m, u) for m, u in requisicoes
            if not u.startswith(("data:", "blob:")) and urlparse(u).netloc != origem]
    metodos = [(m, u) for m, u in requisicoes if m != "GET"]
    check(f"[{nome}] nenhuma requisição sai da origem durante a simulação", not fora, fora[:3])
    check(f"[{nome}] nenhuma requisição não-GET durante a simulação", not metodos, metodos[:3])

    check(f"[{nome}] sem erros de console/pageerror", not erros, erros[:3])
    context.close()


def main():
    base, proc = iniciar_servidor()
    try:
        with sync_playwright() as p:
            browser = p.chromium.launch()
            rodar_cenario(browser, base, "desktop 1440x900", viewport={"width": 1440, "height": 900})
            rodar_cenario(browser, base, "celular 390x844 toque", viewport={"width": 390, "height": 844},
                          has_touch=True, is_mobile=True)
            rodar_cenario(browser, base, "movimento reduzido", viewport={"width": 1440, "height": 900},
                          reduced_motion="reduce")
            browser.close()
    finally:
        if proc:
            proc.terminate()
    print("\n" + ("FALHOU: " + ", ".join(falhas) if falhas else "Tudo certo."))
    sys.exit(1 if falhas else 0)


if __name__ == "__main__":
    main()
