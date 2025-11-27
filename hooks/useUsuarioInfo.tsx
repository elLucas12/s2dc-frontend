import { apiUrlFuncionarioInformacoes, apiUrlUsuarioAdministrativoInformacoes } from "@/constants/api_backend";
import { usuarioInfoTemplate } from "@/constants/default";
import { useState } from "react";
import useApi from "./useApi";
import useApiAuth, { TIPO_USUARIO } from "./useApiAuth";
import useApiPost from "./useApiPost";

export default function useUsuarioInfo() {
  const [usuarioInfoState, setUsuarioInfoState] = useState(usuarioInfoTemplate);
  const { autenticar, temToken, autenticacaoError, tokenData } = useApiAuth();
  const { executarRequisicao, data, loading, error } = useApi(tokenData);
  const { 
    executarRequisicao: executarRequisicaoPost, 
    loading: loadingPost, 
    error: errorPost, 
    data: dataPost,
  } = useApiPost(tokenData);

  const atualizaDados = async () => {
    const respData = await executarRequisicao(
      (usuarioInfoState.tipoUsuario === TIPO_USUARIO.FUNCIONARIO
        ? apiUrlFuncionarioInformacoes
        : apiUrlUsuarioAdministrativoInformacoes)
    );
    if (!respData || error) {
      return;
    }
    setUsuarioInfoState(respData);
  };

  /**
   * Consulta informações cadastrais do usuário (conforme tipo).
   * @returns Atualiza o state 'data' e retorna os dados.
   */
  const getUsuarioInfo = async () => {
    // Definindo valores locais
    const usuarioInfo = localStorage.getItem('usuario-info');
    if (usuarioInfo) {
      setUsuarioInfoState(JSON.parse(usuarioInfo));
      return usuarioInfo;
    }

    // Atualizando com dados remotos (com token existente)
    if (await temToken()) {
      await atualizaDados();
    }

    // TODO: Fazer autenticação com armazenamento de (ident, senha) localmente
  };

  const setUsuarioInfo = async (usuarioInfo: any) => {
    // realizando requisição POST ao endpoint de informações correto
    const respData = await executarRequisicaoPost(
      (usuarioInfoState.tipoUsuario === TIPO_USUARIO.FUNCIONARIO
        ? apiUrlFuncionarioInformacoes
        : apiUrlUsuarioAdministrativoInformacoes),
      usuarioInfo,
    );
    if (!respData || error) {
      return;
    }

    // Guardando no armazenamento local e state
    localStorage.setItem('usuario-info', JSON.stringify(usuarioInfo));
    setUsuarioInfoState(usuarioInfo);
  };

  return { getUsuarioInfo, setUsuarioInfo, loading, error, data };
}