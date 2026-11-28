// API Faixa de CEP (sob consulta) em Java 11+ com java.net.http: nenhuma dependência.
// O ambiente público de desenvolvimento não tem dados desta API e responde 404.
// Rode com: java FaixaDeCep.java
import java.io.IOException;
import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.time.Duration;

public class FaixaDeCep {
    // Em produção, use o ENDPOINT e o FID que chegam por e-mail.
    static final String ENDPOINT = System.getenv().getOrDefault("FINDCEP_ENDPOINT", "https://example.api.findcep.com");
    static final String FID = System.getenv().getOrDefault("FINDCEP_FID", "E1NHRO71JEONCF"); // vai no header Referer

    static final HttpClient CLIENTE = HttpClient.newBuilder()
            .connectTimeout(Duration.ofSeconds(3))
            .build();

    /** Devolve o JSON das faixas, ou null no 404. */
    static String consultar(String rota) throws IOException, InterruptedException {
        HttpRequest requisicao = HttpRequest.newBuilder(URI.create(ENDPOINT + rota))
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
        String[] rotas = {
            "/v1/faixadecep/search/postal_code/14700000", // pelo CEP
            "/v1/faixadecep/search/ibge_code/3506102",    // pelo código IBGE
        };
        for (String rota : rotas) {
            String json = consultar(rota);
            System.out.println(rota + ": " + (json != null ? json : "sem dados (404)"));
        }
    }
}
