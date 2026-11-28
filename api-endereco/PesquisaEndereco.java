// API Endereço em Java 11+ com java.net.http: nenhuma dependência.
// Rode com: java PesquisaEndereco.java ["termo de busca"]
// O exemplo imprime o JSON da resposta; para ler os campos, use a biblioteca
// de JSON do seu projeto (Jackson, Gson etc.).
import java.io.IOException;
import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.time.Duration;

public class PesquisaEndereco {
    // Ambiente de desenvolvimento, com amostra de 1% dos dados.
    // Em produção, use o ENDPOINT e o FID que chegam por e-mail.
    static final String ENDPOINT = System.getenv().getOrDefault("FINDCEP_ENDPOINT", "https://example.api.findcep.com");
    static final String FID = System.getenv().getOrDefault("FINDCEP_FID", "E1NHRO71JEONCF"); // vai no header Referer

    static final HttpClient CLIENTE = HttpClient.newBuilder()
            .connectTimeout(Duration.ofSeconds(3))
            .build();

    static String pesquisarEndereco(String termo, int from, int size) throws IOException, InterruptedException {
        String termoJson = termo.replace("\\", "\\\\").replace("\"", "\\\"");
        String corpo = "{\"id\": \"pesquisa_endereco\", \"params\": {\"from\": " + from
                + ", \"size\": " + size + ", \"query_string\": \"" + termoJson + "\"}}";

        HttpRequest requisicao = HttpRequest.newBuilder(URI.create(ENDPOINT + "/v1/endereco/pesquisa"))
                .header("Referer", FID)
                .header("Accept", "application/json")
                .header("Content-Type", "application/json")
                .timeout(Duration.ofSeconds(10))
                .POST(HttpRequest.BodyPublishers.ofString(corpo))
                .build();
        HttpResponse<String> resposta = CLIENTE.send(requisicao, HttpResponse.BodyHandlers.ofString());

        int status = resposta.statusCode();
        if (status == 401) throw new SecurityException("401: confira o FID enviado no header Referer");
        if (status != 200) throw new IOException("Erro HTTP " + status);
        return resposta.body();
    }

    public static void main(String[] args) throws Exception {
        String termo = args.length > 0 ? args[0] : "avenida pacaembu";
        System.out.println(pesquisarEndereco(termo, 0, 5));
    }
}
