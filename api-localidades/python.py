"""API Localidades: estados, cidades, bairros, distritos e código IBGE.

Requer Python 3.10+ e requests (pip install requests). Rode com: python python.py
"""
import json
import os

import requests

# Ambiente de desenvolvimento, com amostra de 1% dos dados.
# Em produção, use o ENDPOINT e o FID que chegam por e-mail.
ENDPOINT = os.getenv("FINDCEP_ENDPOINT", "https://example.api.findcep.com")
FID = os.getenv("FINDCEP_FID", "E1NHRO71JEONCF")  # vai no header Referer

TIMEOUT = (3, 10)  # segundos: conexão, leitura


def localidades(caminho: str, session: requests.Session) -> dict | list | None:
    """GET em /v1/localidades/...; devolve o JSON, ou None no 404."""
    resposta = session.get(
        f"{ENDPOINT}/v1/localidades{caminho}",
        headers={"Referer": FID, "Accept": "application/json"},
        timeout=TIMEOUT,
    )
    if resposta.status_code == 404:
        return None
    if resposta.status_code == 401:
        raise PermissionError("401: confira o FID enviado no header Referer")
    resposta.raise_for_status()
    return resposta.json()


def mostrar(rotulo: str, dado) -> None:
    print(f"{rotulo}: {json.dumps(dado, ensure_ascii=False)}")


if __name__ == "__main__":
    with requests.Session() as sessao:  # reaproveita a conexão TLS entre chamadas
        estados = localidades("/estados", sessao)
        mostrar(f"{len(estados)} estados; o primeiro", estados[0])

        cidades = localidades("/estado/sp/cidades", sessao)
        mostrar(f"SP: {len(cidades)} cidades na amostra; a primeira", cidades[0])

        # A cidade pode ser indicada pela url_key (UF + nome normalizado) ou pelo hash_key.
        bebedouro = localidades("/estado/sp/cidade/bebedouro/ibge", sessao)
        mostrar("código IBGE", bebedouro)

        bairros = localidades(f"/cidade/{bebedouro['hash_key']}/bairros", sessao)["bairros"]
        print(f"{len(bairros)} bairros; os primeiros: {', '.join(bairros[:5])}")

        mostrar("município", localidades(f"/codigo/{bebedouro['codigo_ibge']}/municipio", sessao))
        mostrar("distritos", localidades(f"/codigo/{bebedouro['codigo_ibge']}/distritos", sessao))
