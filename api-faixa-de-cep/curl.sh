#!/bin/sh
# API Faixa de CEP (sob consulta): faixas de CEP do município, pelo CEP ou pelo código IBGE.
# O ambiente público de desenvolvimento não tem dados desta API e responde 404.
# Rode com: sh curl.sh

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

consultar "/v1/faixadecep/search/postal_code/14700000" # faixas do município a que o CEP pertence
consultar "/v1/faixadecep/search/ibge_code/3506102"    # faixas pelo código IBGE do município
