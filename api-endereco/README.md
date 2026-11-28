# API Endereço

Encontra o CEP pelo nome da rua, do bairro ou da cidade (busca reversa). Aceita acentuação e tolera erros de digitação nos nomes.

Página do produto: [API Endereço](https://www.findcep.com/produtos/api-endereco).

---

## Endpoint

```
POST {ENDPOINT}/v1/endereco/pesquisa
Referer: {FID}
Content-Type: application/json
```

Corpo da requisição:

```json
{
  "id": "pesquisa_endereco",
  "params": {
    "from": 0,
    "size": 10,
    "query_string": "avenida pacaembu"
  }
}
```

| Campo | Descrição |
|---|---|
| `id` | modelo da busca; use `pesquisa_endereco` |
| `params.query_string` | termo da busca: rua, bairro, cidade, ou tudo junto |
| `params.from` | deslocamento, para paginar (começa em `0`) |
| `params.size` | quantos resultados devolver |

A especificação também traz buscas filtradas por UF, cidade e código IBGE (`/v1/endereco/template/...`) e a versão `/v2/endereco/...`; veja [`openapi/`](../openapi/).

| Status | Quando |
|---|---|
| `200` | busca feita, com ou sem resultados |
| `401` | `Referer` sem um FID ou site válido |

---

## Resposta

Resposta real do ambiente de desenvolvimento para `avenida pacaembu`, com `size: 2`:

```json
{
  "hits": {
    "total": { "value": 274, "relation": "eq" },
    "max_score": 38.714867,
    "hits": [
      {
        "_id": "17860050",
        "_score": 38.714867,
        "_source": {
          "uf": "SP",
          "cidade": "Pacaembu",
          "bairro": "Esplanada",
          "logradouro": "Avenida Pacaembu",
          "cep": "17860050",
          "complemento": "",
          "nome": "",
          "status": "completo",
          "tipo": "cep_logradouro",
          "codigo_ibge": "3534906",
          "type": "endereco",
          "endereco": "Avenida Pacaembu, Esplanada - Pacaembu/SP - 17860050"
        }
      },
      {
        "_id": "17860047",
        "_score": 33.418095,
        "_source": {
          "uf": "SP",
          "cidade": "Pacaembu",
          "bairro": "Esplanada",
          "logradouro": "Avenida Bauru",
          "cep": "17860047",
          "complemento": "",
          "nome": "",
          "status": "completo",
          "tipo": "cep_logradouro",
          "codigo_ibge": "3534906",
          "type": "endereco",
          "endereco": "Avenida Bauru, Esplanada - Pacaembu/SP - 17860047"
        }
      }
    ]
  }
}
```

Sem resultados, a resposta é `200` e **não traz** a lista `hits.hits`:

```json
{"hits": {"total": {"value": 0, "relation": "eq"}, "max_score": null}}
```

Os exemplos tratam esse caso.

A busca considera todos os campos do endereço, inclusive o nome da cidade. Em `avenida pacaembu`, a avenida da cidade de Pacaembu (SP) vem antes da avenida de São Paulo; com `avenida pacaembu são paulo`, a primeira resposta é `01234000`. No ambiente de desenvolvimento a busca roda sobre a amostra de 1%.

---

## Arquivos

| Arquivo | Como rodar |
|---|---|
| `curl.sh` | `sh curl.sh "avenida pacaembu"` |
| `navegador.js` | no seu site cadastrado (sem `Referer` no código) |
| `nodejs.js` | `node nodejs.js "avenida pacaembu"` (Node 18+) |
| `python.py` | `pip install requests` e `python python.py "avenida pacaembu"` |
| `php.php` | `php php.php "avenida pacaembu"` |
| `PesquisaEndereco.java` | `java PesquisaEndereco.java "avenida pacaembu"` (Java 11+) |
| `Program.cs` | `dotnet new console`, cole no `Program.cs`, `dotnet run -- "avenida pacaembu"` |

Os exemplos de backend leem `FINDCEP_ENDPOINT` e `FINDCEP_FID` das variáveis de ambiente e, sem elas, usam o ambiente de desenvolvimento.
