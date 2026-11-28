#!/bin/sh
# API CEP Removido: endereço de um CEP que saiu da base oficial dos Correios.
# Rode com: sh curl.sh [cep]

# Ambiente de desenvolvimento, com amostra de 1% dos dados.
# Em produção, use o ENDPOINT e o FID que chegam por e-mail.
ENDPOINT="${FINDCEP_ENDPOINT:-https://example.api.findcep.com}"
FID="${FINDCEP_FID:-E1NHRO71JEONCF}" # vai no header Referer

CEP="${1:-11680000}"

curl -sS --max-time 10 \
  -H "Referer: $FID" \
  -H "Accept: application/json" \
  -w '\nHTTP %{http_code}\n' \
  "$ENDPOINT/v1/cep/removido/$CEP.json"
