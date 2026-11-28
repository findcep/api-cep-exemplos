// API Geolocalização em Java 11+ com java.net.http: nenhuma dependência.
// Rode com: java Geolocalizacao.java
// O exemplo imprime o JSON da resposta; para ler os campos, use a biblioteca
// de JSON do seu projeto (Jackson, Gson etc.).
import java.io.IOException;
import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.time.Duration;

public class Geolocalizacao {
    // Ambiente de desenvolvimento, com amostra de 1% dos dados.
    // Em produção, use o ENDPOINT e o FID que chegam por e-mail.
    static final String ENDPOINT = System.getenv().getOrDefault("FINDCEP_ENDPOINT", "https://example.api.findcep.com");
    static final String FID = System.getenv().getOrDefault("FINDCEP_FID", "E1NHRO71JEONCF"); // vai no header Referer

    static final HttpClient CLIENTE = HttpClient.newBuilder()
            .connectTimeout(Duration.ofSeconds(3))
            .build();

    /** Devolve o JSON com a latitude e a longitude do CEP, ou null se ele não existir. */
    static String geolocalizarCep(String cep) throws IOException, InterruptedException {
        String digitos = cep.replaceAll("\\D", "");
        if (digitos.length() != 8) {
            throw new IllegalArgumentException("CEP " + cep + " precisa ter 8 dígitos");
        }

        HttpRequest requisicao = HttpRequest.newBuilder(URI.create(ENDPOINT + "/v1/geolocation/cep/" + digitos))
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
        return resposta.body(); // "status": false quando o CEP não tem coordenadas
    }

    public static void main(String[] args) throws Exception {
        for (String cep : new String[] {"01234-000", "00000-000"}) {
            String json = geolocalizarCep(cep);
            System.out.println(json != null ? json : cep + ": não encontrado");
        }
    }
}
