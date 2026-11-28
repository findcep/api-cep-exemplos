# API CEP em Go

[`main.go`](main.go) usa só a biblioteca padrão (`net/http` e `encoding/json`), com timeout, tratamento de `401` e `404` e busca na base de CEPs removidos. Requer Go 1.18+.

```sh
go run main.go
```

Ele lê `FINDCEP_ENDPOINT` e `FINDCEP_FID` das variáveis de ambiente e, sem elas, usa o ambiente de desenvolvimento.

---

## Alternativa: biblioteca da comunidade

Se preferir um cliente pronto, existe a [findcep-go](https://github.com/brennoo/findcep-go), de `brennoo`, gerada a partir do OpenAPI da FindCEP e mantida pela comunidade.

É um projeto de terceiros, em versão alpha (v0.1.0-alpha.3, de março de 2025), sob licença Apache-2.0. A FindCEP não mantém nem garante as versões dessa biblioteca, e o README dela pode apontar para endereços de documentação diferentes. A referência oficial dos endpoints é a [documentação da FindCEP](https://www.findcep.com/docs).
