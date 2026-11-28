// API Localidades em Java 11+ com java.net.http: nenhuma dependência.
// Rode com: java Localidades.java
// O exemplo imprime o JSON da resposta; para ler os campos, use a biblioteca
// de JSON do seu projeto (Jackson, Gson etc.).
import java.io.IOException;
import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.time.Duration;

public class Localidades {
    // Ambiente de desenvolvimento, com amostra de 1% dos dados.
    // Em produção, use o ENDPOINT e o FID que chegam por e-mail.
    static final String ENDPOINT = System.getenv().getOrDefault("FINDCEP_ENDPOINT", "https://example.api.findcep.com");
    static final String FID = System.getenv().getOrDefault("FINDCEP_FID", "E1NHRO71JEONCF"); // vai no header Referer

    static final HttpClient CLIENTE = HttpClient.newBuilder()
            .connectTimeout(Duration.ofSeconds(3))
            .build();

    /** GET em /v1/localidades/...; devolve o JSON, ou null no 404. */
    static String localidades(String caminho) throws IOException, InterruptedException {
        HttpRequest requisicao = HttpRequest.newBuilder(URI.create(ENDPOINT + "/v1/localidades" + caminho))
                .header("Referer", FID)
                .header("Accept", "application/json")
                .timeout(Duration.ofSeconds(10))
                .GET()
                .build();
        HttpResponse<String> resposta = CLIENTE.send(requisicao, HttpResponse.BodyHandlers.ofString());

        int status = resposta.statusCode();
        if (status == 404) return null;
        if (status == 401) throw new SecurityException("401: confira o FID enviado no header Referer");
        if (status != 200) throw new IOException("Erro HTTP " + status);
        return resposta.body();
    }

    public static void main(String[] args) throws Exception {
        String[] caminhos = {
            "/estado/sp/cidade/bebedouro/ibge", // código IBGE pela UF e url_key da cidade
            "/codigo/3506102/municipio",        // município pelo código IBGE
            "/codigo/3506102/distritos",        // distritos pelo código IBGE
        };
        for (String caminho : caminhos) {
            System.out.println(caminho + ": " + localidades(caminho));
        }
    }
}
