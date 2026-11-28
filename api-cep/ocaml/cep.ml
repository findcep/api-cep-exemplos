(* OCaml com cohttp-lwt-unix.
   Instale: opam install cohttp-lwt-unix tls-lwt
   No dune: (libraries cohttp-lwt-unix lwt.unix) *)
open Lwt.Syntax

(* Ambiente de desenvolvimento, com amostra de 1% dos dados.
   Em produção, use o ENDPOINT e o FID que chegam por e-mail. *)
let getenv nome padrao = Option.value (Sys.getenv_opt nome) ~default:padrao
let endpoint = getenv "FINDCEP_ENDPOINT" "https://example.api.findcep.com"
let fid = getenv "FINDCEP_FID" "E1NHRO71JEONCF" (* vai no header Referer *)

let normalizar cep =
  let digitos =
    String.to_seq cep |> Seq.filter (fun c -> c >= '0' && c <= '9') |> String.of_seq
  in
  if String.length digitos <> 8 then invalid_arg ("CEP precisa ter 8 dígitos: " ^ cep);
  digitos

(* GET com timeout de 10 s; devolve o status HTTP e o corpo. *)
let consultar rota =
  let headers = Cohttp.Header.of_list [ ("Referer", fid); ("Accept", "application/json") ] in
  let requisicao =
    let* resp, corpo = Cohttp_lwt_unix.Client.get ~headers (Uri.of_string (endpoint ^ rota)) in
    let+ texto = Cohttp_lwt.Body.to_string corpo in
    (Cohttp.Code.code_of_status (Cohttp.Response.status resp), texto)
  in
  Lwt.pick [ requisicao; (let* () = Lwt_unix.sleep 10.0 in Lwt.fail_with "timeout") ]

(* Devolve o JSON do CEP, ou None se ele não existir nem entre os removidos. *)
let buscar_cep cep =
  let digitos = normalizar cep in
  let rec tentar = function
    | [] -> Lwt.return_none
    | rota :: resto -> (
        let* status, corpo = consultar rota in
        match status with
        | 200 -> Lwt.return_some corpo
        | 404 -> tentar resto (* tenta a base de CEPs removidos *)
        | 401 -> Lwt.fail_with "401: confira o FID enviado no header Referer"
        | n -> Lwt.fail_with (Printf.sprintf "Erro HTTP %d" n))
  in
  tentar [ "/v1/cep/" ^ digitos ^ ".json"; "/v1/cep/removido/" ^ digitos ^ ".json" ]

let () =
  Lwt_main.run
    (Lwt_list.iter_s
       (fun cep ->
         Lwt.catch
           (fun () ->
             let+ resultado = buscar_cep cep in
             print_endline (Option.value resultado ~default:(cep ^ ": não encontrado")))
           (fun erro -> Lwt.return (print_endline (cep ^ ": " ^ Printexc.to_string erro))))
       [ "01234-000"; "11680-000"; "00000-000" ])
