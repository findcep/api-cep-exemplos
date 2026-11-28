#!/bin/sh
# API Endereço: encontra o CEP pelo nome da rua, bairro ou cidade.
# Rode com: sh curl.sh ["termo de busca"]

# Ambiente de desenvolvimento, com amostra de 1% dos dados.
# Em produção, use o ENDPOINT e o FID que chegam por e-mail.
ENDPOINT="${FINDCEP_ENDPOINT:-https://example.api.findcep.com}"
FID="${FINDCEP_FID:-E1NHRO71JEONCF}" # vai no header Referer

TERMO="${1:-avenida pacaembu}"

curl -sS --max-time 10 \
  -X POST \
  -H "Referer: $FID" \
  -H "Accept: application/json" \
  -H "Content-Type: application/json" \
  -d "{\"id\": \"pesquisa_endereco\", \"params\": {\"from\": 0, \"size\": 5, \"query_string\": \"$TERMO\"}}" \
  -w '\nHTTP %{http_code}\n' \
  "$ENDPOINT/v1/endereco/pesquisa"
