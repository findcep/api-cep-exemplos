// API Endereço em C# (.NET 6+) com HttpClient e System.Text.Json: nenhum pacote extra.
// Crie com "dotnet new console" e cole no Program.cs. Rode com: dotnet run ["termo de busca"]
using System.Net;
using System.Net.Http.Json;
using System.Text.Json;

// Ambiente de desenvolvimento, com amostra de 1% dos dados.
// Em produção, use o ENDPOINT e o FID que chegam por e-mail.
var endpoint = Environment.GetEnvironmentVariable("FINDCEP_ENDPOINT") ?? "https://example.api.findcep.com";
var fid = Environment.GetEnvironmentVariable("FINDCEP_FID") ?? "E1NHRO71JEONCF"; // vai no header Referer

using var http = new HttpClient { BaseAddress = new Uri(endpoint), Timeout = TimeSpan.FromSeconds(10) };
http.DefaultRequestHeaders.TryAddWithoutValidation("Referer", fid);
http.DefaultRequestHeaders.TryAddWithoutValidation("Accept", "application/json");

var termo = args.Length > 0 ? args[0] : "avenida pacaembu";
var pedido = new { id = "pesquisa_endereco", @params = new { from = 0, size = 5, query_string = termo } };

using var resposta = await http.PostAsJsonAsync("/v1/endereco/pesquisa", pedido);
if (resposta.StatusCode == HttpStatusCode.Unauthorized)
    throw new UnauthorizedAccessException("401: confira o FID enviado no header Referer");
resposta.EnsureSuccessStatusCode();

var hits = (await resposta.Content.ReadFromJsonAsync<JsonElement>()).GetProperty("hits");
var total = hits.GetProperty("total").GetProperty("value").GetInt32();
Console.WriteLine($"{termo}: {total} resultados");

// sem resultado, a API não manda hits.hits
if (hits.TryGetProperty("hits", out var lista))
{
    foreach (var hit in lista.EnumerateArray())
    {
        var e = hit.GetProperty("_source");
        Console.WriteLine($"{e.GetProperty("cep").GetString()}  {e.GetProperty("endereco").GetString()}");
    }
}
