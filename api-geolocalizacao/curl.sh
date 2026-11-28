#!/bin/sh
# API Geolocalização: latitude e longitude do CEP.
# Rode com: sh curl.sh [cep]

# Ambiente de desenvolvimento, com amostra de 1% dos dados.
# Em produção, use o ENDPOINT e o FID que chegam por e-mail.
ENDPOINT="${FINDCEP_ENDPOINT:-https://example.api.findcep.com}"
FID="${FINDCEP_FID:-E1NHRO71JEONCF}" # vai no header Referer

CEP="${1:-01234000}"

curl -sS --max-time 10 \
  -H "Referer: $FID" \
  -H "Accept: application/json" \
  -w '\nHTTP %{http_code}\n' \
  "$ENDPOINT/v1/geolocation/cep/$CEP"
