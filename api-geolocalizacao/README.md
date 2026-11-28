# API Geolocalização

Latitude e longitude do CEP.

Página do produto: [API Geolocalização](https://www.findcep.com/produtos/api-geolocalizacao). Para a distância entre CEPs e coordenadas, veja [`api-geodistance/`](../api-geodistance/).

---

## Endpoint

```
GET {ENDPOINT}/v1/geolocation/cep/{cep}
Referer: {FID}
```

| Parâmetro | Onde | Descrição |
|---|---|---|
| `cep` | caminho | 8 dígitos, sem traço (`01234000`) |

| Status | Quando |
|---|---|
| `200` | CEP encontrado; `status` diz se há coordenadas |
| `401` | `Referer` sem um FID ou site válido |
| `404` | CEP fora da base (ou fora da amostra do ambiente de desenvolvimento) |

---

## Resposta

Resposta real do ambiente de desenvolvimento para `01234000`:

```json
{
  "postal_code": "01234000",
  "location": { "lat": -23.5313256, "lon": -46.6610186 },
  "status": true
}
```

`status` é `true` quando há coordenadas para o CEP. Os exemplos devolvem vazio quando ele vem `false`. No ambiente de desenvolvimento, o CEP removido `11680000` também tem coordenadas.

---

## Arquivos

| Arquivo | Como rodar |
|---|---|
| `curl.sh` | `sh curl.sh 01234000` |
| `navegador.js` | no seu site cadastrado (sem `Referer` no código) |
| `nodejs.js` | `node nodejs.js` (Node 18+) |
| `python.py` | `pip install requests` e `python python.py` |
| `php.php` | `php php.php` |
| `Geolocalizacao.java` | `java Geolocalizacao.java` (Java 11+) |
| `Program.cs` | `dotnet new console`, cole no `Program.cs`, `dotnet run` |

Os exemplos de backend leem `FINDCEP_ENDPOINT` e `FINDCEP_FID` das variáveis de ambiente e, sem elas, usam o ambiente de desenvolvimento.
