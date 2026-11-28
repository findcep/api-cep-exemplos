#!/bin/sh
# API Localidades: estados, cidades, bairros, distritos e código IBGE.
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

consultar "/v1/localidades/estados"                            # estados e regiões
consultar "/v1/localidades/estado/sp/cidades"                  # cidades da UF (hash_key e url_key)
consultar "/v1/localidades/estado/sp/cidade/bebedouro/bairros" # bairros pela UF e url_key da cidade
consultar "/v1/localidades/estado/sp/cidade/bebedouro/ibge"    # código IBGE pela UF e url_key
consultar "/v1/localidades/cidade/ce474f7c7f/bairros"          # bairros pelo hash_key da cidade
consultar "/v1/localidades/codigo/3506102/municipio"           # município pelo código IBGE
consultar "/v1/localidades/codigo/3506102/distritos"           # distritos pelo código IBGE
