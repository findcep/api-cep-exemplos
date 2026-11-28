"""API CEP Removido: endereço de um CEP que saiu da base oficial dos Correios.

Requer Python 3.10+ e requests (pip install requests). Rode com: python python.py
"""
import json
import os
import re

import requests

# Ambiente de desenvolvimento, com amostra de 1% dos dados.
# Em produção, use o ENDPOINT e o FID que chegam por e-mail.
ENDPOINT = os.getenv("FINDCEP_ENDPOINT", "https://example.api.findcep.com")
FID = os.getenv("FINDCEP_FID", "E1NHRO71JEONCF")  # vai no header Referer

TIMEOUT = (3, 10)  # segundos: conexão, leitura


def buscar_cep_removido(cep: str) -> dict | None:
    """Devolve o endereço do CEP removido, ou None se ele não estiver na base de removidos."""
    digitos = re.sub(r"\D", "", cep)
    if len(digitos) != 8:
        raise ValueError(f"CEP {cep!r} precisa ter 8 dígitos")

    resposta = requests.get(
        f"{ENDPOINT}/v1/cep/removido/{digitos}.json",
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
    # 11680-000 é um CEP removido; 01234-000 ainda existe, então não está entre os removidos.
    for cep in ("11680-000", "01234-000"):
        try:
            endereco = buscar_cep_removido(cep)
            if endereco is None:
                print(f"{cep}: não está na base de removidos")
            else:
                print(json.dumps(endereco, ensure_ascii=False, indent=2))
        except (ValueError, PermissionError, requests.RequestException) as erro:
            print(f"{cep}: {erro}")
