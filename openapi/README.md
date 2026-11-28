# Especificação OpenAPI

[`openapi.json`](openapi.json) é uma cópia da especificação OpenAPI 3 das APIs FindCEP (versão 1.8.3), para consulta e para importar no Postman, no Insomnia ou num gerador de cliente.

**A fonte oficial é https://www.findcep.com/docs/openapi.json.** Esta cópia pode ficar defasada; em caso de diferença, vale a do site. A documentação navegável está em https://www.findcep.com/docs.

O servidor descrito na especificação é um modelo (`{CLIENT_ID}-{CLIENT_URL_HASH}.api.findcep.com`): cada cliente recebe o próprio ENDPOINT e o próprio FID depois da assinatura. Para desenvolver, use o ambiente público `https://example.api.findcep.com` com o FID `E1NHRO71JEONCF`.

Diferença em relação ao arquivo do site: o FID de exemplo da especificação foi trocado pelo FID do ambiente público (`E1NHRO71JEONCF`), para que este repositório só traga esse FID. O resto é igual.
