"""API Faixa de CEP (sob consulta): faixas de CEP do município, pelo CEP ou pelo código IBGE.

O ambiente público de desenvolvimento não tem dados desta API e responde 404.
Requer Python 3.10+ e requests (pip install requests). Rode com: python python.py
"""
import json
import os
import re

import requests

# Em produção, use o ENDPOINT e o FID que chegam por e-mail.
ENDPOINT = os.getenv("FINDCEP_ENDPOINT", "https://example.api.findcep.com")
FID = os.getenv("FINDCEP_FID", "E1NHRO71JEONCF")  # vai no header Referer

TIMEOUT = (3, 10)  # segundos: conexão, leitura


def faixa_de_cep(cep: str | None = None, codigo_ibge: str | None = None):
    """Busca as faixas pelo CEP ou pelo código IBGE; devolve None no 404."""
    if cep:
        digitos = re.sub(r"\D", "", cep)
        rota = f"/v1/faixadecep/search/postal_code/{digitos}"
    else:
        rota = f"/v1/faixadecep/search/ibge_code/{codigo_ibge}"

    resposta = requests.get(
        ENDPOINT + rota,
        headers={"Referer": FID, "Accept": "application/json"},
        timeout=TIMEOUT,
    )
    if resposta.status_code == 404:
        return None
    if resposta.status_code == 401:
        raise PermissionError("401: confira o FID enviado no header Referer")
    resposta.raise_for_status()
    return resposta.json()


if __name__ == "__main__":
    for busca in ({"cep": "14700-000"}, {"codigo_ibge": "3506102"}):
        try:
            faixas = faixa_de_cep(**busca)
            print(f"{busca}: {json.dumps(faixas, ensure_ascii=False, indent=2) if faixas else 'sem dados (404)'}")
        except (PermissionError, requests.RequestException) as erro:
            print(f"{busca}: {erro}")
