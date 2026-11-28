// API CEP Removido em C# (.NET 6+) com HttpClient: nenhum pacote extra.
// Crie com "dotnet new console" e cole no Program.cs.
using System.Net;
using System.Text.RegularExpressions;

// Ambiente de desenvolvimento, com amostra de 1% dos dados.
// Em produção, use o ENDPOINT e o FID que chegam por e-mail.
var endpoint = Environment.GetEnvironmentVariable("FINDCEP_ENDPOINT") ?? "https://example.api.findcep.com";
var fid = Environment.GetEnvironmentVariable("FINDCEP_FID") ?? "E1NHRO71JEONCF"; // vai no header Referer

// Um HttpClient só para a aplicação inteira: reaproveita as conexões.
using var http = new HttpClient { BaseAddress = new Uri(endpoint), Timeout = TimeSpan.FromSeconds(10) };
http.DefaultRequestHeaders.TryAddWithoutValidation("Referer", fid);
http.DefaultRequestHeaders.TryAddWithoutValidation("Accept", "application/json");

foreach (var cep in new[] { "11680-000", "01234-000" })
{
    var json = await BuscarCepRemovido(http, cep);
    Console.WriteLine(json ?? $"{cep}: não está na base de removidos");
}

// Devolve o JSON do CEP removido, ou null se ele não estiver na base de removidos.
static async Task<string?> BuscarCepRemovido(HttpClient http, string cep)
{
    var digitos = Regex.Replace(cep, @"\D", "");
    if (digitos.Length != 8) throw new ArgumentException($"CEP {cep} precisa ter 8 dígitos");

    using var resposta = await http.GetAsync($"/v1/cep/removido/{digitos}.json");
    if (resposta.StatusCode == HttpStatusCode.NotFound) return null;
    if (resposta.StatusCode == HttpStatusCode.Unauthorized)
        throw new UnauthorizedAccessException("401: confira o FID enviado no header Referer");
    resposta.EnsureSuccessStatusCode();
    return await resposta.Content.ReadAsStringAsync();
}
