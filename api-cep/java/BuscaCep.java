// Java 11+ com java.net.http: nenhuma dependência. Rode com: java BuscaCep.java
import java.io.IOException;
import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.time.Duration;

public class BuscaCep {
    // Ambiente de desenvolvimento, com amostra de 1% dos dados.
    // Em produção, use o ENDPOINT e o FID que chegam por e-mail.
    static final String ENDPOINT = System.getenv().getOrDefault("FINDCEP_ENDPOINT", "https://example.api.findcep.com");
    static final String FID = System.getenv().getOrDefault("FINDCEP_FID", "E1NHRO71JEONCF"); // vai no header Referer

    // Um HttpClient só para a aplicação inteira: reaproveita as conexões.
    static final HttpClient CLIENTE = HttpClient.newBuilder()
            .connectTimeout(Duration.ofSeconds(3))
            .build();

    /** Devolve o JSON do CEP, ou null se ele não existir nem entre os removidos. */
    static String buscarCep(String cep) throws IOException, InterruptedException {
        String digitos = cep.replaceAll("\\D", "");
        if (digitos.length() != 8) {
            throw new IllegalArgumentException("CEP " + cep + " precisa ter 8 dígitos");
        }

        String[] rotas = {"/v1/cep/" + digitos + ".json", "/v1/cep/removido/" + digitos + ".json"};
        for (String rota : rotas) {
            HttpRequest requisicao = HttpRequest.newBuilder(URI.create(ENDPOINT + rota))
                    .header("Referer", FID)
                    .header("Accept", "application/json")
                    .timeout(Duration.ofSeconds(10))
                    .GET()
                    .build();
            HttpResponse<String> resposta = CLIENTE.send(requisicao, HttpResponse.BodyHandlers.ofString());

            int status = resposta.statusCode();
            if (status == 404) continue; // tenta a base de CEPs removidos
            if (status == 401) throw new SecurityException("401: confira o FID enviado no header Referer");
            if (status != 200) throw new IOException("Erro HTTP " + status);
            return resposta.body();
        }
        return null;
    }

    public static void main(String[] args) throws InterruptedException {
        for (String cep : new String[] {"01234-000", "11680-000", "00000-000"}) {
            try {
                String json = buscarCep(cep);
                System.out.println(json != null ? json : cep + ": não encontrado");
            } catch (IOException | IllegalArgumentException | SecurityException erro) {
                System.out.println(cep + ": " + erro.getMessage());
            }
        }
    }
}
