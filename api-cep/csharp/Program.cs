// .NET 6+ com HttpClient e System.Text.Json: nenhum pacote extra.
// Crie com "dotnet new console" e cole no Program.cs.
using System.Net;
using System.Net.Http.Json;
using System.Text.Encodings.Web;
using System.Text.Json;
using System.Text.RegularExpressions;

// Ambiente de desenvolvimento, com amostra de 1% dos dados.
// Em produção, use o ENDPOINT e o FID que chegam por e-mail.
var endpoint = Environment.GetEnvironmentVariable("FINDCEP_ENDPOINT") ?? "https://example.api.findcep.com";
var fid = Environment.GetEnvironmentVariable("FINDCEP_FID") ?? "E1NHRO71JEONCF"; // vai no header Referer

// Um HttpClient só para a aplicação inteira: reaproveita as conexões.
using var http = new HttpClient { BaseAddress = new Uri(endpoint), Timeout = TimeSpan.FromSeconds(10) };
http.DefaultRequestHeaders.TryAddWithoutValidation("Referer", fid);
http.DefaultRequestHeaders.TryAddWithoutValidation("Accept", "application/json");

var opcoes = new JsonSerializerOptions { WriteIndented = true, Encoder = JavaScriptEncoder.UnsafeRelaxedJsonEscaping };

foreach (var cep in new[] { "01234-000", "11680-000", "00000-000" })
{
    try
    {
        var endereco = await BuscarCep(http, cep);
        Console.WriteLine(endereco is null ? $"{cep}: não encontrado" : JsonSerializer.Serialize(endereco, opcoes));
    }
    catch (Exception erro) when (erro is HttpRequestException or TaskCanceledException
                                     or ArgumentException or UnauthorizedAccessException)
    {
        Console.WriteLine($"{cep}: {erro.Message}");
    }
}

// Devolve o endereço do CEP, ou null se ele não existir nem entre os removidos.
static async Task<JsonElement?> BuscarCep(HttpClient http, string cep)
{
    var digitos = Regex.Replace(cep, @"\D", "");
    if (digitos.Length != 8) throw new ArgumentException($"CEP {cep} precisa ter 8 dígitos");

    foreach (var rota in new[] { $"/v1/cep/{digitos}.json", $"/v1/cep/removido/{digitos}.json" })
    {
        using var resposta = await http.GetAsync(rota);
        if (resposta.StatusCode == HttpStatusCode.NotFound) continue; // tenta a base de CEPs removidos
        if (resposta.StatusCode == HttpStatusCode.Unauthorized)
            throw new UnauthorizedAccessException("401: confira o FID enviado no header Referer");
        resposta.EnsureSuccessStatusCode(); // 5xx e outros erros inesperados

        return await resposta.Content.ReadFromJsonAsync<JsonElement>();
    }
    return null;
}
