# Exemplos de código das APIs FindCEP

Exemplos prontos para consultar as APIs da [FindCEP](https://www.findcep.com): CEP, CEP removido, endereço, geolocalização, distância, localidades e faixa de CEP.

A FindCEP é uma API comercial de CEP e endereço para empresas no Brasil, de um fornecedor com base licenciada pelos Correios para uso comercial, cruzada com o IBGE. As respostas são JSON sobre HTTPS, com endereço completo, código IBGE, latitude e longitude.

Todos os exemplos rodam sem alteração contra o ambiente público de desenvolvimento descrito abaixo.

---

## APIs e pastas

| API | Endpoint | Pasta | Página do produto |
|---|---|---|---|
| CEP | `GET /v1/cep/{cep}.json` | [`api-cep/`](api-cep/) (16 linguagens) | [API CEP](https://www.findcep.com/produtos/api-cep) |
| CEP Removido | `GET /v1/cep/removido/{cep}.json` | [`api-cep-removido/`](api-cep-removido/) | [API CEP Removido](https://www.findcep.com/produtos/api-cep-removido) |
| Endereço | `POST /v1/endereco/pesquisa` | [`api-endereco/`](api-endereco/) | [API Endereço](https://www.findcep.com/produtos/api-endereco) |
| Geolocalização | `GET /v1/geolocation/cep/{cep}` | [`api-geolocalizacao/`](api-geolocalizacao/) | [API Geolocalização](https://www.findcep.com/produtos/api-geolocalizacao) |
| GeoDistance | `GET /v1/geolocation/distance/...` | [`api-geodistance/`](api-geodistance/) | [API GeoDistance](https://www.findcep.com/produtos/api-geodistance) |
| Localidades | `GET /v1/localidades/...` | [`api-localidades/`](api-localidades/) | [API Localidades](https://www.findcep.com/produtos/api-localidades) |
| Faixa de CEP (sob consulta) | `GET /v1/faixadecep/search/...` | [`api-faixa-de-cep/`](api-faixa-de-cep/) | [API Faixa de CEP](https://www.findcep.com/produtos/api-faixa-de-cep) |

A pasta `api-cep/` traz as mesmas 16 linguagens das páginas de [exemplos do site](https://www.findcep.com/exemplos). As outras pastas têm cada uma:

| Arquivo | Linguagem |
|---|---|
| `curl.sh` | curl (shell) |
| `navegador.js` | JavaScript no navegador (fetch) |
| `nodejs.js` | Node.js 18+ (fetch nativo) |
| `python.py` | Python 3.10+ (requests) |
| `php.php` | PHP 8 (extensão cURL) |
| `*.java` | Java 11+ (java.net.http.HttpClient) |
| `Program.cs` | C# no .NET 6+ (HttpClient) |

A especificação completa está em [`openapi/openapi.json`](openapi/).

---

## Autenticação: o header `Referer`

Toda consulta se identifica pelo header `Referer`. Sem uma identificação válida, a API responde `401`.

- **No backend** (servidor, ERP, app, script): envie no `Referer` o **FID** da sua conta.
- **No navegador**: não defina nem sobrescreva o `Referer`. O próprio navegador envia o endereço do seu site, e a consulta funciona quando esse site está cadastrado na sua conta. Por isso os arquivos `navegador.js` não têm FID.

Isso vale tanto no período de teste quanto em produção.

---

## Ambiente de desenvolvimento

Para desenvolver antes de assinar, use o ambiente público:

| Variável | Valor |
|---|---|
| `FINDCEP_ENDPOINT` | `https://example.api.findcep.com` |
| `FINDCEP_FID` | `E1NHRO71JEONCF` |

Ele tem, de propósito, **uma amostra de 1% dos dados**. O CEP `01234000` funciona, e `11680000` é um CEP removido, consultado em `/v1/cep/removido/`. Um CEP fora da amostra responde `404`, e algumas rotas (como a Faixa de CEP) não têm dados nesse ambiente; o README de cada pasta diz o que funciona.

Os exemplos de backend leem `FINDCEP_ENDPOINT` e `FINDCEP_FID` das variáveis de ambiente e, sem elas, usam o ambiente de desenvolvimento:

```sh
export FINDCEP_ENDPOINT="https://seu-endpoint.api.findcep.com"
export FINDCEP_FID="SEU_FID"
node api-cep/nodejs/cep.js
```

---

## Seu ENDPOINT e seu FID

Cada cliente recebe um ambiente próprio da API, com **ENDPOINT e FID exclusivos**, enviados por e-mail depois da assinatura. Não use o ambiente `example` em produção.

Planos e assinatura: [www.findcep.com](https://www.findcep.com).

---

## Documentação

- [Documentação da API](https://www.findcep.com/docs): todos os endpoints, parâmetros e respostas.
- [Especificação OpenAPI](https://www.findcep.com/docs/openapi.json): a fonte oficial; a cópia em [`openapi/`](openapi/) pode ficar defasada.
- [Exemplos no site](https://www.findcep.com/exemplos): a API CEP em 16 linguagens, com explicação passo a passo.

---

## Bibliotecas da comunidade

| Biblioteca | Linguagem | Autor | Observação |
|---|---|---|---|
| [findcep-go](https://github.com/brennoo/findcep-go) | Go | `brennoo` | gerada a partir do OpenAPI; mantida pela comunidade |

Projeto de terceiros, em versão alpha (v0.1.0-alpha.3, de março de 2025), sob licença Apache-2.0. A FindCEP não mantém nem garante as versões dessa biblioteca. Para a referência dos endpoints, use a [documentação oficial](https://www.findcep.com/docs).

---

## Licença

Os exemplos deste repositório estão sob a licença [MIT](LICENSE): copie e adapte à vontade no seu projeto.
