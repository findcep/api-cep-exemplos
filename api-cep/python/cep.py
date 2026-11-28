"""Consulta de CEP na API FindCEP, com busca na base de CEPs removidos.

Requer Python 3.10+ e requests (pip install requests).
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


class CepInvalido(ValueError):
    """O CEP não tem 8 dígitos."""


class CepNaoEncontrado(LookupError):
    """O CEP não existe nem na base atual nem na de removidos."""


def normalizar_cep(cep: str) -> str:
    digitos = re.sub(r"\D", "", cep)
    if len(digitos) != 8:
        raise CepInvalido(f"CEP {cep!r} precisa ter 8 dígitos")
    return digitos


def buscar_cep(cep: str, session: requests.Session | None = None) -> dict:
    """Devolve o endereço do CEP. Se ele foi removido da base dos Correios,
    procura na base de CEPs removidos antes de desistir."""
    cep = normalizar_cep(cep)
    http = session or requests.Session()
    headers = {"Referer": FID, "Accept": "application/json"}

    rotas = [
        (f"/v1/cep/{cep}.json", False),
        (f"/v1/cep/removido/{cep}.json", True),  # CEPs que saíram da base oficial
    ]
    for caminho, removido in rotas:
        resposta = http.get(ENDPOINT + caminho, headers=headers, timeout=TIMEOUT)

        if resposta.status_code == 404:
            continue  # tenta a próxima base
        if resposta.status_code == 401:
            raise PermissionError("401: confira o FID enviado no header Referer")
        resposta.raise_for_status()  # 5xx e outros erros inesperados

        endereco = resposta.json()
        endereco["removido"] = removido  # campo do exemplo, não vem da API
        return endereco

    raise CepNaoEncontrado(cep)


if __name__ == "__main__":
    with requests.Session() as sessao:  # reaproveita a conexão TLS entre chamadas
        for cep in ("01234-000", "11680-000", "00000-000"):
            try:
                endereco = buscar_cep(cep, sessao)
                print(json.dumps(endereco, ensure_ascii=False, indent=2))
            except CepNaoEncontrado:
                print(f"{cep}: não encontrado")
            except (CepInvalido, PermissionError, requests.RequestException) as erro:
                print(f"{cep}: {erro}")
