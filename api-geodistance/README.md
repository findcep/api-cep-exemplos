# API GeoDistance

Distância em linha reta (fórmula de haversine) entre dois CEPs, entre um CEP e uma coordenada, ou entre duas coordenadas. Com `/approximate/{percentual}`, a resposta traz também uma distância acrescida desse percentual, para estimar uma rota.

Página do produto: [API GeoDistance](https://www.findcep.com/produtos/api-geodistance).

---

## Endpoints

```
GET {ENDPOINT}/v1/geolocation/distance/from/cep/{cep_from}/to/cep/{cep_to}
GET {ENDPOINT}/v1/geolocation/distance/from/cep/{cep_from}/to/latlon/{latlon_to}
GET {ENDPOINT}/v1/geolocation/distance/from/latlon/{latlon_from}/to/latlon/{latlon_to}
Referer: {FID}
```

Cada uma delas aceita o sufixo `/approximate/{approximate}`.

| Parâmetro | Onde | Descrição |
|---|---|---|
| `cep_from`, `cep_to` | caminho | CEP com 8 dígitos, sem traço |
| `latlon_from`, `latlon_to` | caminho | `latitude,longitude` com ponto decimal (`-22.9068,-43.1729`) |
| `approximate` | caminho | percentual de acréscimo para simular a rota (`35`) |

Não há rota de coordenada para CEP. Como a distância é a mesma nos dois sentidos, os exemplos em Node.js, Python e navegador invertem a ordem nesse caso.

| Status | Quando |
|---|---|
| `200` | distância calculada |
| `401` | `Referer` sem um FID ou site válido |
| `404` | um dos CEPs está fora da base (ou fora da amostra do ambiente de desenvolvimento) |

---

## Respostas

Respostas reais do ambiente de desenvolvimento.

`/from/cep/01234000/to/cep/05632020`:

```json
{"distance": 10.4414, "formula": "haversine", "unit": "km", "distance_in_meters": 10441}
```

`/from/cep/01234000/to/latlon/-22.9068,-43.1729`:

```json
{"distance": 363.3465, "formula": "haversine", "unit": "km", "distance_in_meters": 363346}
```

`/from/latlon/-23.5502909,-46.6341887/to/latlon/-22.9068,-43.1729`:

```json
{"distance": 360.8375, "formula": "haversine", "unit": "km", "distance_in_meters": 360838}
```

`/from/cep/01234000/to/cep/05632020/approximate/35`:

```json
{"distance": 10.4414, "approximate_distance_to_route": 14.09589, "formula": "haversine", "unit": "km", "distance_in_meters": 10441}
```

`approximate_distance_to_route` é a distância em linha reta com o acréscimo informado (aqui, 35%). Não é um cálculo de rota pelas ruas.

---

## Arquivos

| Arquivo | Como rodar |
|---|---|
| `curl.sh` | `sh curl.sh` (as quatro chamadas acima) |
| `navegador.js` | no seu site cadastrado (sem `Referer` no código) |
| `nodejs.js` | `node nodejs.js` (Node 18+) |
| `python.py` | `pip install requests` e `python python.py` |
| `php.php` | `php php.php` |
| `GeoDistance.java` | `java GeoDistance.java` (Java 11+) |
| `Program.cs` | `dotnet new console`, cole no `Program.cs`, `dotnet run` |

Os exemplos de backend leem `FINDCEP_ENDPOINT` e `FINDCEP_FID` das variáveis de ambiente e, sem elas, usam o ambiente de desenvolvimento.
