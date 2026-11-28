# API CEP

Endereço completo a partir do CEP: logradouro, complemento, bairro, cidade, UF e código IBGE.

Os exemplos abaixo são os mesmos das páginas de [exemplos do site](https://www.findcep.com/exemplos), em 16 linguagens. Quando o CEP não está na base atual (resposta `404`), eles procuram na [base de CEPs removidos](../api-cep-removido/) antes de desistir.

Página do produto: [API CEP](https://www.findcep.com/produtos/api-cep).

---

## Endpoint

```
GET {ENDPOINT}/v1/cep/{cep}.json
Referer: {FID}
```

| Parâmetro | Onde | Descrição |
|---|---|---|
| `cep` | caminho | 8 dígitos, sem traço (`01234000`) |

| Status | Quando |
|---|---|
| `200` | CEP encontrado |
| `401` | `Referer` sem um FID ou site válido |
| `404` | CEP fora da base (ou fora da amostra do ambiente de desenvolvimento) |

---

## Resposta

Resposta real do ambiente de desenvolvimento para `01234000`:

```json
{
  "uf": "SP",
  "cidade": "São Paulo",
  "bairro": "Pacaembu",
  "logradouro": "Avenida Pacaembu",
  "cep": "01234000",
  "complemento": "- de 502 ao fim - lado par",
  "nome": "",
  "status": "completo",
  "tipo": "cep_logradouro",
  "codigo_ibge": "3550308"
}
```

`status` vem `incompleto` no CEP de cidade com CEP único, sem rua e bairro. O campo `removido`, que alguns exemplos imprimem, é acrescentado pelo próprio exemplo e não vem da API.

---

## Linguagens

| Linguagem | Arquivos | Dependências | Como rodar |
|---|---|---|---|
| JavaScript (navegador) | [`javascript/`](javascript/) `cep.js`, `formulario.html` | nenhuma | abra `formulario.html` no seu site cadastrado |
| Node.js | [`nodejs/`](nodejs/) `cep.js`, `cep-axios.js` | nenhuma no Node 18+ (axios: `npm install axios`) | `node cep.js` |
| Python | [`python/`](python/) `cep.py` | `pip install requests` | `python cep.py` |
| PHP | [`php/`](php/) `cep-guzzle.php`, `cep-curl.php`, `laravel-routes-api.php` | `composer require guzzlehttp/guzzle` (o cURL não precisa) | `php cep-curl.php` |
| Java | [`java/`](java/) `BuscaCep.java` | nenhuma no Java 11+ | `java BuscaCep.java` |
| C# | [`csharp/`](csharp/) `Program.cs` | nenhuma no .NET 6+ | `dotnet new console`, cole no `Program.cs`, `dotnet run` |
| VB.NET | [`vb/`](vb/) `Program.vb` | nenhuma no .NET 6+ | `dotnet new console -lang VB`, cole no `Program.vb`, `dotnet run` |
| Go | [`golang/`](golang/) `main.go` | só a biblioteca padrão | `go run main.go` |
| Ruby | [`ruby/`](ruby/) `cep.rb` | só a biblioteca padrão | `ruby cep.rb` |
| Dart | [`dart/`](dart/) `cep.dart` | `dart pub add http` | `dart run cep.dart` |
| Swift | [`swift/`](swift/) `cep.swift` | só Foundation | `swift cep.swift` |
| Objective-C | [`objective-c/`](objective-c/) `cep.m` | só Foundation | `clang -fobjc-arc -framework Foundation cep.m -o cep` |
| C com libcurl | [`c-libcurl/`](c-libcurl/) `cep.c` | libcurl (no Debian/Ubuntu: `apt install libcurl4-openssl-dev`) | `cc cep.c -lcurl -o cep` |
| OCaml | [`ocaml/`](ocaml/) `cep.ml` | `opam install cohttp-lwt-unix tls-lwt` | com dune: `(libraries cohttp-lwt-unix lwt.unix)` |
| jQuery | [`jquery/`](jquery/) `index.html` | jQuery 3 (CDN) | abra `index.html` no seu site cadastrado |
| AJAX | [`ajax/`](ajax/) `cep.js` | nenhuma | cole no console do navegador |

Os exemplos de backend leem `FINDCEP_ENDPOINT` e `FINDCEP_FID` das variáveis de ambiente e, sem elas, usam o ambiente de desenvolvimento. Os de navegador (JavaScript, jQuery e AJAX) não definem o `Referer`: o navegador envia o endereço do site, que precisa estar cadastrado na sua conta. Troque neles a constante `ENDPOINT` pelo seu.

No Go também há uma biblioteca da comunidade; veja [`golang/`](golang/).
