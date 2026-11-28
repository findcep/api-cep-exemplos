# API Localidades

Estados, cidades, bairros, distritos e código IBGE. Serve para montar seletores de UF e cidade, validar a cidade de um cadastro e obter o código IBGE para a nota fiscal.

Página do produto: [API Localidades](https://www.findcep.com/produtos/api-localidades).

---

## Endpoints

```
GET {ENDPOINT}/v1/localidades/...
Referer: {FID}
```

| Rota | Devolve |
|---|---|
| `/v1/localidades/estados` | estados, com sigla, nome e região |
| `/v1/localidades/estado/{uf}/cidades` | cidades da UF, com `nome`, `url_key` e `hash_key` |
| `/v1/localidades/estado/{uf}/cidade/{cidade_key}/bairros` | bairros da cidade |
| `/v1/localidades/estado/{uf}/cidade/{cidade_key}/ibge` | código IBGE da cidade |
| `/v1/localidades/cidade/{cidade_hash}/bairros` | bairros, pelo `hash_key` da cidade |
| `/v1/localidades/cidade/{cidade_hash}/ibge` | código IBGE, pelo `hash_key` da cidade |
| `/v1/localidades/codigo/{codigo_ibge}/municipio` | nome e UF do município |
| `/v1/localidades/codigo/{codigo_ibge}/distritos` | distritos do município |
| `/v1/localidades/paises` | países |
| `/v1/localidades/distritos` | todos os distritos |

| Parâmetro | Descrição |
|---|---|
| `uf` | sigla com 2 letras (`sp`) |
| `cidade_key` | a `url_key` da cidade: nome em minúsculas, com acentos e hífens (`bebedouro`, `álvaro-de-carvalho`) |
| `cidade_hash` | o `hash_key` da cidade (`ce474f7c7f`) |
| `codigo_ibge` | código IBGE do município, 7 dígitos (`3506102`) |

Pegue a `url_key` e o `hash_key` da lista de cidades da UF.

| Status | Quando |
|---|---|
| `200` | encontrado |
| `401` | `Referer` sem um FID ou site válido |
| `404` | não encontrado (ou fora da amostra do ambiente de desenvolvimento) |

---

## Respostas

Respostas reais do ambiente de desenvolvimento.

`/estados` (27 itens; os dois primeiros):

```json
[
  {"sigla": "RO", "nome": "Rondônia", "regiao": {"sigla": "N", "nome": "Norte"}},
  {"sigla": "AC", "nome": "Acre", "regiao": {"sigla": "N", "nome": "Norte"}}
]
```

`/estado/sp/cidades` (o primeiro item):

```json
[{"hash_key": "00bd6c004d", "url_key": "aguaí", "nome": "Aguaí"}]
```

`/estado/sp/cidade/bebedouro/ibge` (e `/cidade/ce474f7c7f/ibge`):

```json
{"codigo_ibge": "3506102", "cidade": "Bebedouro", "uf": "SP", "hash_key": "ce474f7c7f", "url_key": "bebedouro", "extras": []}
```

`/estado/sp/cidade/bebedouro/bairros` (a lista tem 94 bairros; aqui, os cinco primeiros):

```json
{"bairros": ["Andes", "Bem Viver Bebedouro", "Botafogo", "Centro", "Chácaras Parati"], "cidade": "Bebedouro", "uf": "SP", "hash_key": "ce474f7c7f", "url_key": "bebedouro", "extras": []}
```

`/codigo/3506102/municipio`:

```json
{"nome": "Bebedouro", "uf": "SP", "codigo_ibge": "3506102", "formatado": "Bebedouro/SP"}
```

`/codigo/3506102/distritos`:

```json
[
  {"nome": "Bebedouro", "codigo_distrito": "350610205"},
  {"nome": "Botafogo", "codigo_distrito": "350610210"},
  {"nome": "Turvínia", "codigo_distrito": "350610215"}
]
```

---

## O que o ambiente de desenvolvimento não tem

- `/v1/localidades/paises` e `/v1/localidades/distritos` respondem `404` nesse ambiente. Por isso não há exemplo de resposta delas aqui.
- As rotas por código IBGE e por cidade respondem só para os municípios da amostra: `3506102` (Bebedouro/SP) funciona, `3550308` (São Paulo) responde `404`.
- A lista de cidades da UF é a da amostra (206 cidades em SP).

---

## Arquivos

| Arquivo | Como rodar |
|---|---|
| `curl.sh` | `sh curl.sh` (sete chamadas) |
| `navegador.js` | no seu site cadastrado (sem `Referer` no código); traz um seletor de UF e cidade |
| `nodejs.js` | `node nodejs.js` (Node 18+) |
| `python.py` | `pip install requests` e `python python.py` |
| `php.php` | `php php.php` |
| `Localidades.java` | `java Localidades.java` (Java 11+) |
| `Program.cs` | `dotnet new console`, cole no `Program.cs`, `dotnet run` |

Os exemplos de backend leem `FINDCEP_ENDPOINT` e `FINDCEP_FID` das variáveis de ambiente e, sem elas, usam o ambiente de desenvolvimento.
