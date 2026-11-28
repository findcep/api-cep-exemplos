#!/bin/sh
# API GeoDistance: distância em linha reta (haversine) entre CEPs e coordenadas.
# Rode com: sh curl.sh

# Ambiente de desenvolvimento, com amostra de 1% dos dados.
# Em produção, use o ENDPOINT e o FID que chegam por e-mail.
ENDPOINT="${FINDCEP_ENDPOINT:-https://example.api.findcep.com}"
FID="${FINDCEP_FID:-E1NHRO71JEONCF}" # vai no header Referer

consultar() {
  echo "GET $1"
  curl -sS --max-time 10 \
    -H "Referer: $FID" \
    -H "Accept: application/json" \
    -w '\nHTTP %{http_code}\n\n' \
    "$ENDPOINT$1"
}

# CEP até CEP
consultar "/v1/geolocation/distance/from/cep/01234000/to/cep/05632020"

# CEP até coordenada (latitude,longitude)
consultar "/v1/geolocation/distance/from/cep/01234000/to/latlon/-22.9068,-43.1729"

# Coordenada até coordenada
consultar "/v1/geolocation/distance/from/latlon/-23.5502909,-46.6341887/to/latlon/-22.9068,-43.1729"

# Com /approximate/{percentual}: acrescenta 35% à distância para simular uma rota
consultar "/v1/geolocation/distance/from/cep/01234000/to/cep/05632020/approximate/35"
