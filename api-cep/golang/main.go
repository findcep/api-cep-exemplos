// Go 1.18+ só com a biblioteca padrão. Rode com: go run main.go
package main

import (
	"encoding/json"
	"fmt"
	"io"
	"net/http"
	"os"
	"regexp"
	"time"
)

// Ambiente de desenvolvimento, com amostra de 1% dos dados.
// Em produção, use o ENDPOINT e o FID que chegam por e-mail.
var (
	endpoint = getenv("FINDCEP_ENDPOINT", "https://example.api.findcep.com")
	fid      = getenv("FINDCEP_FID", "E1NHRO71JEONCF") // vai no header Referer

	cliente   = &http.Client{Timeout: 10 * time.Second}
	naoDigito = regexp.MustCompile(`\D`)
)

type Endereco struct {
	CEP         string `json:"cep"`
	Logradouro  string `json:"logradouro"`
	Complemento string `json:"complemento"`
	Bairro      string `json:"bairro"`
	Cidade      string `json:"cidade"`
	UF          string `json:"uf"`
	CodigoIBGE  string `json:"codigo_ibge"`
	Status      string `json:"status"`
	Tipo        string `json:"tipo"`
	Nome        string `json:"nome"`
	Removido    bool   `json:"removido"` // campo do exemplo, não vem da API
}

func getenv(nome, padrao string) string {
	if valor := os.Getenv(nome); valor != "" {
		return valor
	}
	return padrao
}

// consultar faz o GET e devolve o status HTTP e o corpo da resposta.
func consultar(rota string) (int, []byte, error) {
	req, err := http.NewRequest(http.MethodGet, endpoint+rota, nil)
	if err != nil {
		return 0, nil, err
	}
	req.Header.Set("Referer", fid)
	req.Header.Set("Accept", "application/json")

	resp, err := cliente.Do(req)
	if err != nil {
		return 0, nil, err
	}
	defer resp.Body.Close()

	corpo, err := io.ReadAll(resp.Body)
	return resp.StatusCode, corpo, err
}

// buscarCep devolve o endereço, ou nil se o CEP não existir nem entre os removidos.
func buscarCep(cep string) (*Endereco, error) {
	digitos := naoDigito.ReplaceAllString(cep, "")
	if len(digitos) != 8 {
		return nil, fmt.Errorf("CEP %q precisa ter 8 dígitos", cep)
	}

	for _, removido := range []bool{false, true} {
		rota := "/v1/cep/" + digitos + ".json"
		if removido {
			rota = "/v1/cep/removido/" + digitos + ".json"
		}

		status, corpo, err := consultar(rota)
		switch {
		case err != nil:
			return nil, err
		case status == http.StatusNotFound:
			continue // tenta a base de CEPs removidos
		case status == http.StatusUnauthorized:
			return nil, fmt.Errorf("401: confira o FID enviado no header Referer")
		case status != http.StatusOK:
			return nil, fmt.Errorf("erro HTTP %d", status)
		}

		var endereco Endereco
		if err := json.Unmarshal(corpo, &endereco); err != nil {
			return nil, err
		}
		endereco.Removido = removido
		return &endereco, nil
	}
	return nil, nil
}

func main() {
	for _, cep := range []string{"01234-000", "11680-000", "00000-000"} {
		endereco, err := buscarCep(cep)
		switch {
		case err != nil:
			fmt.Printf("%s: %v\n", cep, err)
		case endereco == nil:
			fmt.Printf("%s: não encontrado\n", cep)
		default:
			saida, _ := json.MarshalIndent(endereco, "", "  ")
			fmt.Println(string(saida))
		}
	}
}
