# Ruby 2.6+ só com a biblioteca padrão (net/http e json). Rode com: ruby cep.rb
require "json"
require "net/http"
require "uri"

# Ambiente de desenvolvimento, com amostra de 1% dos dados.
# Em produção, use o ENDPOINT e o FID que chegam por e-mail.
ENDPOINT = ENV.fetch("FINDCEP_ENDPOINT", "https://example.api.findcep.com")
FID = ENV.fetch("FINDCEP_FID", "E1NHRO71JEONCF") # vai no header Referer

# Devolve o endereço do CEP, ou nil se ele não existir nem entre os removidos.
def buscar_cep(cep)
  digitos = cep.to_s.gsub(/\D/, "")
  raise ArgumentError, "CEP #{cep} precisa ter 8 dígitos" unless digitos.size == 8

  ["/v1/cep/#{digitos}.json", "/v1/cep/removido/#{digitos}.json"].each do |rota|
    uri = URI(ENDPOINT + rota)
    resposta = Net::HTTP.start(uri.host, uri.port, use_ssl: uri.scheme == "https",
                                                   open_timeout: 3, read_timeout: 10) do |http|
      http.get(uri.path, "Referer" => FID, "Accept" => "application/json")
    end

    case resposta
    when Net::HTTPNotFound then next # tenta a base de CEPs removidos
    when Net::HTTPUnauthorized then raise "401: confira o FID enviado no header Referer"
    when Net::HTTPSuccess
      endereco = JSON.parse(resposta.body)
      return endereco.merge("removido" => rota.include?("/removido/")) # campo do exemplo
    else raise "Erro HTTP #{resposta.code}"
    end
  end
  nil
end

%w[01234-000 11680-000 00000-000].each do |cep|
  endereco = buscar_cep(cep)
  puts endereco ? JSON.pretty_generate(endereco) : "#{cep}: não encontrado"
rescue StandardError => e
  puts "#{cep}: #{e.message}"
end
