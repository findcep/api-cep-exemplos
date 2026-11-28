# API Faixa de CEP (sob consulta)

Faixas de CEP por município, pelo CEP ou pelo código IBGE. Usos comuns: fallback para CEP antigo ou digitado errado (cidade, UF e código IBGE para a nota fiscal), tabela de frete, área de atendimento e roteirização, com exportação em CSV e JSON.

A API Faixa de CEP é **sob consulta**: fale com a FindCEP pela [página do produto](https://www.findcep.com/produtos/api-faixa-de-cep).

---

## Endpoints

```
GET {ENDPOINT}/v1/faixadecep/search/postal_code/{postal_code}
GET {ENDPOINT}/v1/faixadecep/search/ibge_code/{ibge_code}
Referer: {FID}
```

| Parâmetro | Onde | Descrição |
|---|---|---|
| `postal_code` | caminho | CEP com 8 dígitos, sem traço (`14700000`) |
| `ibge_code` | caminho | código IBGE do município, 7 dígitos (`3506102`) |

A especificação também lista as rotas de exportação (`/v1/faixadecep/export/csv/...` e `/v1/faixadecep/export/json/...`); algumas estão marcadas como não implementadas. Veja [`openapi/`](../openapi/).

| Status | Quando |
|---|---|
| `200` | faixas encontradas |
| `401` | `Referer` sem um FID ou site válido |
| `404` | sem faixas para o CEP ou código informado |

---

## Resposta

**O ambiente público de desenvolvimento não tem dados desta API.** As duas rotas respondem `404` para qualquer CEP ou código IBGE testado (`01234000`, `14700000`, `11680000`, `3506102`, `3550308`). Por isso esta pasta não traz exemplo de resposta: o formato do JSON está descrito na [documentação](https://www.findcep.com/docs) e chega junto com o ambiente contratado.

Os exemplos já tratam o `404` e imprimem `sem dados (404)` no ambiente de desenvolvimento. Com o seu ENDPOINT e o seu FID, eles imprimem o JSON devolvido.

---

## Arquivos

| Arquivo | Como rodar |
|---|---|
| `curl.sh` | `sh curl.sh` |
| `navegador.js` | no seu site cadastrado (sem `Referer` no código) |
| `nodejs.js` | `node nodejs.js` (Node 18+) |
| `python.py` | `pip install requests` e `python python.py` |
| `php.php` | `php php.php` |
| `FaixaDeCep.java` | `java FaixaDeCep.java` (Java 11+) |
| `Program.cs` | `dotnet new console`, cole no `Program.cs`, `dotnet run` |

Os exemplos de backend leem `FINDCEP_ENDPOINT` e `FINDCEP_FID` das variáveis de ambiente e, sem elas, usam o ambiente de desenvolvimento.
