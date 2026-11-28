"""API Geolocalização: latitude e longitude do CEP.

Requer Python 3.10+ e requests (pip install requests). Rode com: python python.py
"""
import os
import re

import requests

# Ambiente de desenvolvimento, com amostra de 1% dos dados.
# Em produção, use o ENDPOINT e o FID que chegam por e-mail.
ENDPOINT = os.getenv("FINDCEP_ENDPOINT", "https://example.api.findcep.com")
FID = os.getenv("FINDCEP_FID", "E1NHRO71JEONCF")  # vai no header Referer

TIMEOUT = (3, 10)  # segundos: conexão, leitura


def geolocalizar_cep(cep: str) -> dict | None:
    """Devolve {"lat": ..., "lon": ...}, ou None se o CEP não existir ou não tiver coordenadas."""
    digitos = re.sub(r"\D", "", cep)
    if len(digitos) != 8:
        raise ValueError(f"CEP {cep!r} precisa ter 8 dígitos")

    resposta = requests.get(
        f"{ENDPOINT}/v1/geolocation/cep/{digitos}",
        headers={"Referer": FID, "Accept": "application/json"},
        timeout=TIMEOUT,
    )
    if resposta.status_code == 404:
        return None
    if resposta.status_code == 401:
        raise PermissionError("401: confira o FID enviado no header Referer")
    resposta.raise_for_status()

    geo = resposta.json()
    return geo["location"] if geo.get("status") else None  # status false: CEP sem coordenadas


if __name__ == "__main__":
    for cep in ("01234-000", "00000-000"):
        try:
            local = geolocalizar_cep(cep)
            print(f"{cep}: {local['lat']}, {local['lon']}" if local else f"{cep}: não encontrado")
        except (ValueError, PermissionError, requests.RequestException) as erro:
            print(f"{cep}: {erro}")
