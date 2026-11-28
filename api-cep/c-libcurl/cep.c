/* C com libcurl. Compile: cc cep.c -lcurl -o cep */
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <curl/curl.h>

/* Ambiente de desenvolvimento, com amostra de 1% dos dados.
   Em produção, use o ENDPOINT e o FID que chegam por e-mail. */
#define ENDPOINT_PADRAO "https://example.api.findcep.com"
#define FID_PADRAO "E1NHRO71JEONCF" /* vai no header Referer */

struct buffer {
    char *dados;
    size_t tamanho;
};

/* Acumula o corpo da resposta em memória. */
static size_t acumular(char *pedaco, size_t size, size_t nmemb, void *userdata) {
    struct buffer *buf = userdata;
    size_t n = size * nmemb;
    char *novo = realloc(buf->dados, buf->tamanho + n + 1);
    if (!novo) return 0; /* sem memória: aborta a transferência */
    buf->dados = novo;
    memcpy(buf->dados + buf->tamanho, pedaco, n);
    buf->tamanho += n;
    buf->dados[buf->tamanho] = '\0';
    return n;
}

/* Faz o GET e devolve o status HTTP, ou -1 em erro de rede. */
static long consultar(CURL *curl, const char *url, struct buffer *buf) {
    buf->tamanho = 0;
    if (buf->dados) buf->dados[0] = '\0';
    curl_easy_setopt(curl, CURLOPT_URL, url);

    CURLcode res = curl_easy_perform(curl);
    if (res != CURLE_OK) {
        fprintf(stderr, "Erro de rede: %s\n", curl_easy_strerror(res));
        return -1;
    }
    long status = 0;
    curl_easy_getinfo(curl, CURLINFO_RESPONSE_CODE, &status);
    return status;
}

int main(void) {
    const char *endpoint = getenv("FINDCEP_ENDPOINT") ? getenv("FINDCEP_ENDPOINT") : ENDPOINT_PADRAO;
    const char *fid = getenv("FINDCEP_FID") ? getenv("FINDCEP_FID") : FID_PADRAO;
    const char *ceps[] = {"01234000", "11680000", "00000000"};

    curl_global_init(CURL_GLOBAL_DEFAULT);
    CURL *curl = curl_easy_init();
    if (!curl) return 1;

    char referer[128];
    snprintf(referer, sizeof referer, "Referer: %s", fid);
    struct curl_slist *headers = curl_slist_append(NULL, referer);
    headers = curl_slist_append(headers, "Accept: application/json");

    struct buffer buf = {NULL, 0};
    curl_easy_setopt(curl, CURLOPT_HTTPHEADER, headers);
    curl_easy_setopt(curl, CURLOPT_WRITEFUNCTION, acumular);
    curl_easy_setopt(curl, CURLOPT_WRITEDATA, &buf);
    curl_easy_setopt(curl, CURLOPT_CONNECTTIMEOUT, 3L);
    curl_easy_setopt(curl, CURLOPT_TIMEOUT, 10L);

    for (size_t i = 0; i < sizeof ceps / sizeof ceps[0]; i++) {
        const char *rotas[] = {"/v1/cep/%s.json", "/v1/cep/removido/%s.json"};
        long status = 404;

        for (size_t r = 0; r < 2 && status == 404; r++) { /* 404: tenta a base de CEPs removidos */
            char caminho[64], url[256];
            snprintf(caminho, sizeof caminho, rotas[r], ceps[i]);
            snprintf(url, sizeof url, "%s%s", endpoint, caminho);
            status = consultar(curl, url, &buf);
        }

        if (status == 200) printf("%s\n", buf.dados);
        else if (status == 404) printf("%s: não encontrado\n", ceps[i]);
        else if (status == 401) printf("%s: 401, confira o FID enviado no header Referer\n", ceps[i]);
        else if (status > 0) printf("%s: erro HTTP %ld\n", ceps[i], status);
    }

    free(buf.dados);
    curl_slist_free_all(headers);
    curl_easy_cleanup(curl);
    curl_global_cleanup();
    return 0;
}
