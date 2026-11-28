// API GeoDistance em Java 11+ com java.net.http: nenhuma dependência.
// Rode com: java GeoDistance.java
// O exemplo imprime o JSON da resposta; para ler os campos, use a biblioteca
// de JSON do seu projeto (Jackson, Gson etc.).
import java.io.IOException;
import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.time.Duration;
import java.util.LinkedHashMap;
import java.util.Map;

public class GeoDistance {
    // Ambiente de desenvolvimento, com amostra de 1% dos dados.
    // Em produção, use o ENDPOINT e o FID que chegam por e-mail.
    static final String ENDPOINT = System.getenv().getOrDefault("FINDCEP_ENDPOINT", "https://example.api.findcep.com");
    static final String FID = System.getenv().getOrDefault("FINDCEP_FID", "E1NHRO71JEONCF"); // vai no header Referer

    static final HttpClient CLIENTE = HttpClient.newBuilder()
            .connectTimeout(Duration.ofSeconds(3))
            .build();

    /** Devolve o JSON da distância, ou null se um dos CEPs não existir. */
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
        String base = "/v1/geolocation/distance";
        Map<String, String> casos = new LinkedHashMap<>();
        casos.put("CEP até CEP", base + "/from/cep/01234000/to/cep/05632020");
        casos.put("CEP até coordenada", base + "/from/cep/01234000/to/latlon/-22.9068,-43.1729");
        casos.put("coordenada até coordenada", base + "/from/latlon/-23.5502909,-46.6341887/to/latlon/-22.9068,-43.1729");
        // /approximate/{percentual}: acrescenta 35% à distância para simular uma rota
        casos.put("CEP até CEP, +35% para simular rota", base + "/from/cep/01234000/to/cep/05632020/approximate/35");

        for (Map.Entry<String, String> caso : casos.entrySet()) {
            String json = consultar(caso.getValue());
            System.out.println(caso.getKey() + ": " + (json != null ? json : "CEP não encontrado"));
        }
    }
}
