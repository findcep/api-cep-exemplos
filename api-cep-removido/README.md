# API CEP Removido

Reconhece o CEP que saiu da base oficial dos Correios e devolve o endereço correspondente. Útil para cadastros antigos: o CEP de uma cidade que passou a ter CEP por rua, uma rua renomeada, um CEP alterado.

Página do produto: [API CEP Removido](https://www.findcep.com/produtos/api-cep-removido). Para o fluxo completo (base atual e depois a de removidos), veja os exemplos de [`api-cep/`](../api-cep/).

---

## Endpoint

```
GET {ENDPOINT}/v1/cep/removido/{cep}.json
Referer: {FID}
```

| Parâmetro | Onde | Descrição |
|---|---|---|
| `cep` | caminho | 8 dígitos, sem traço (`11680000`) |

| Status | Quando |
|---|---|
| `200` | o CEP está na base de removidos |
| `401` | `Referer` sem um FID ou site válido |
| `404` | o CEP não está entre os removidos (um CEP ativo, como `01234000`, também responde `404` aqui) |

---

## Resposta

Resposta real do ambiente de desenvolvimento para `11680000`:

```json
{
  "uf": "SP",
  "cidade": "Ubatuba",
  "bairro": "",
  "logradouro": "",
  "cep": "11680000",
  "complemento": "",
  "nome": "",
  "status": "incompleto",
  "tipo": "cep_localidade",
  "codigo_ibge": "3555406"
}
```

---

## Arquivos

| Arquivo | Como rodar |
|---|---|
| `curl.sh` | `sh curl.sh 11680000` |
| `navegador.js` | no seu site cadastrado (sem `Referer` no código) |
| `nodejs.js` | `node nodejs.js` (Node 18+) |
| `python.py` | `pip install requests` e `python python.py` |
| `php.php` | `php php.php` |
| `CepRemovido.java` | `java CepRemovido.java` (Java 11+) |
| `Program.cs` | `dotnet new console`, cole no `Program.cs`, `dotnet run` |

Os exemplos de backend leem `FINDCEP_ENDPOINT` e `FINDCEP_FID` das variáveis de ambiente e, sem elas, usam o ambiente de desenvolvimento.
