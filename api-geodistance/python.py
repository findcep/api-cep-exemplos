"""API GeoDistance: distância em linha reta (haversine) entre CEPs e coordenadas.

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

# Um ponto é um CEP ("01234-000") ou uma coordenada ((-22.9068, -43.1729)).
Ponto = str | tuple[float, float]


def trecho(ponto: Ponto) -> str:
    if isinstance(ponto, tuple):
        return f"latlon/{ponto[0]},{ponto[1]}"
    digitos = re.sub(r"\D", "", ponto)
    if len(digitos) != 8:
        raise ValueError(f"CEP {ponto!r} precisa ter 8 dígitos")
    return f"cep/{digitos}"


def distancia(origem: Ponto, destino: Ponto, acrescimo: float | None = None) -> dict | None:
    """Devolve a distância entre origem e destino, ou None se um dos CEPs não existir.

    Com `acrescimo` (percentual), a resposta traz também approximate_distance_to_route.
    """
    # A API tem cep→cep, cep→latlon e latlon→latlon. A distância é a mesma nos
    # dois sentidos, então coordenada→CEP vira CEP→coordenada.
    if isinstance(origem, tuple) and not isinstance(destino, tuple):
        origem, destino = destino, origem

    rota = f"/v1/geolocation/distance/from/{trecho(origem)}/to/{trecho(destino)}"
    if acrescimo is not None:
        rota += f"/approximate/{acrescimo}"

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
    rio = (-22.9068, -43.1729)
    casos = [
        ("CEP até CEP", "01234-000", "05632-020", None),
        ("CEP até coordenada", "01234-000", rio, None),
        ("coordenada até coordenada", (-23.5502909, -46.6341887), rio, None),
        ("CEP até CEP, +35% para simular rota", "01234-000", "05632-020", 35),
    ]
    for nome, origem, destino, acrescimo in casos:
        try:
            d = distancia(origem, destino, acrescimo)
            print(f"{nome}: {json.dumps(d) if d else 'CEP não encontrado'}")
        except (ValueError, PermissionError, requests.RequestException) as erro:
            print(f"{nome}: {erro}")
