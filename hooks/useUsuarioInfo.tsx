import { apiUrlAlergia, apiUrlCirurgia, apiUrlDoenca, apiUrlFuncionario, apiUrlMedicamento, apiUrlUsuarioAdministrativo } from "@/constants/api_backend";
import { CadastroClinico, TipoUsuarioEnum, UsuarioInfo, accessTokenKeyName, usuarioInfoKeyName } from "@/constants/default";
import { useRouter } from "expo-router";
import { useEffect, useState } from "react";
import useApi from "./useApi";
import useApiAuth from "./useApiAuth";
import useApiPost from "./useApiPost";
import useApiPut from "./useApiPut";

class ValoresLocaisInexistentes extends Error {
  constructor(opcoes?: ErrorOptions) {
    super('Valores locais inexistentes!', opcoes);
    this.name = this.constructor.name;
  }
}

export default function useUsuarioInfo() {
  const [usuarioInfoState, setUsuarioInfoState] = useState(new UsuarioInfo());
  const { autenticar, temToken, autenticacaoError, tokenData } = useApiAuth();
  const [isInit, setIsInit] = useState(true);
  const router = useRouter();
  const { executarRequisicao, data, loading, error } = useApi();
  const { 
    executarRequisicao: executarRequisicaoPost, 
    loading: loadingPost, 
    error: errorPost, 
    data: dataPost,
  } = useApiPost();
  const { 
    executarRequisicao: executarRequisicaoPut, 
    loading: loadingPut,
    error: errorPut, 
    data: dataPut,
  } = useApiPut();

  // Definindo valores locais
  useEffect(() => {
    const init = async () => {
      try {
        const usuarioInfo = localStorage.getItem(usuarioInfoKeyName);
        if (usuarioInfo) {
          const usuarioInfoObj: UsuarioInfo = JSON.parse(usuarioInfo);
          setUsuarioInfoState(usuarioInfoObj);
        } else {
          await resetarRedirecionar();
        }
      } catch (error) {
        console.warn(error);
      } finally {
        setIsInit(false);
      }
    };
    if (isInit) init();
  }, []);

  /**
   * Redireciona para a página de login e apaga dados do localStorage.
   */
  const resetarRedirecionar = async () => {
    localStorage.removeItem(accessTokenKeyName);
    localStorage.removeItem(usuarioInfoKeyName);
    router.push({
      pathname: '/',
    });
  }

  /**
   * Consulta informações cadastrais do usuário (conforme tipo).
   * @returns Atualiza o state 'data' e retorna os dados.
   */
  const getUsuarioInfo = async () => {
    try {
      const usuarioInfo = localStorage.getItem(usuarioInfoKeyName);
      if (usuarioInfo) {
        const usuarioInfoObj = JSON.parse(usuarioInfo);
        setUsuarioInfoState(usuarioInfoObj);
      } else {
        await resetarRedirecionar();
      }
    } catch (error) {
      console.warn(error);
    } finally {
      setIsInit(false);
    }

    const lsUsuarioInfo = localStorage.getItem(usuarioInfoKeyName);

    // Atualizando com dados remotos (com token existente)
    if (await temToken() && lsUsuarioInfo) {
      const usuarioInfo = JSON.parse(lsUsuarioInfo);
      
      const respData = await executarRequisicao(
        (usuarioInfo.tipoUsuario === TipoUsuarioEnum.FUNCIONARIO
          ? apiUrlFuncionario
          : apiUrlUsuarioAdministrativo)
      );

      /*
       * Verifica existência de erros e valores resultantes de requisição, além de
       * verificar se existem valores locais de usuário.
       * -> avança caso não existam ou ocorram erros.
      */
      if (!respData || error) {
        // if (!(usuarioInfoState.infoFuncionario.id === 0 && usuarioInfoState.infoUsuarioAdministrativo.id === 0)) {
        //   resetarRedirecionar();
        // }
        return;
      }
      
      if (usuarioInfo.tipoUsuario === TipoUsuarioEnum.FUNCIONARIO) {
        usuarioInfo.infoFuncionario = respData;
      } else {
        usuarioInfo.infoUsuarioAdministrativo = respData;
      }
      setUsuarioInfoState(usuarioInfo);
      return usuarioInfo;
    }

    // TODO: Fazer autenticação com armazenamento de (ident, senha) localmente
    // Redireciona para página de login e apaga dados do localStorage
    await resetarRedirecionar();
  };

  const criarInstancias = async (cad: CadastroClinico): Promise<CadastroClinico | undefined> => {
    let idxs: number[] = [];

    // Alergias
    cad.alergiasRegistradas.forEach((val, idx) => {
      if (!val.id) {
        idxs.push(idx);
      }
    });
    for (let i = 0; i < idxs.length; i++) {
      const resp = await executarRequisicaoPost(
        apiUrlAlergia,
        cad.alergiasRegistradas[idxs[i]]
      );
      if (!resp) return;
      cad.alergiasRegistradas[idxs[i]] = resp;
    }
    idxs = [];
    
    // Doenças
    cad.doencasRegistradas.forEach((val, idx) => {
      if (!val.id) {
        idxs.push(idx);
      }
    });
    for (let i = 0; i < idxs.length; i++) {
      const resp = await executarRequisicaoPost(
        apiUrlDoenca,
        cad.doencasRegistradas[idxs[i]]
      );
      if (!resp) return;
      cad.doencasRegistradas[idxs[i]] = resp;
    }
    idxs = [];

    // Cirurgias
    cad.cirurgiasRegistradas.forEach((val, idx) => {
      if (!val.id) {
        idxs.push(idx);
      }
    });
    for (let i = 0; i < idxs.length; i++) {
      const resp = await executarRequisicaoPost(
        apiUrlCirurgia,
        cad.cirurgiasRegistradas[idxs[i]]
      );
      if (!resp) return;
      cad.cirurgiasRegistradas[idxs[i]] = resp;
    }
    idxs = [];

    // Medicamentos
    cad.medicamentosRegistrados.forEach((val, idx) => {
      if (!val.id) {
        idxs.push(idx);
      }
    });
    for (let i = 0; i < idxs.length; i++) {
      const resp = await executarRequisicaoPost(
        apiUrlMedicamento,
        cad.medicamentosRegistrados[idxs[i]]
      );
      if (!resp) return;
      cad.medicamentosRegistrados[idxs[i]] = resp;
    }

    return cad;
  }

  const setUsuarioInfo = async (usuarioInfo: UsuarioInfo, isAtualizacao?: boolean) => {
    // realizando requisição POST ao endpoint de informações correto
    let respDataObj;
    if (isAtualizacao) {
      if (usuarioInfoState.tipoUsuario === TipoUsuarioEnum.FUNCIONARIO) {
        let cad: CadastroClinico | undefined = usuarioInfo.infoFuncionario.cadastrosClinicos[usuarioInfo.infoFuncionario.cadastrosClinicos.length - 1];
        if (cad) {
          cad = await criarInstancias(cad);
          if (!cad) throw new Error(`Não foi possível criar instâncias de cadastro clínico`);
          usuarioInfo.infoFuncionario.cadastrosClinicos[usuarioInfo.infoFuncionario.cadastrosClinicos.length-1] = cad;
        }

        respDataObj = await executarRequisicaoPut(
          apiUrlFuncionario,
          usuarioInfo.infoFuncionario,
        );
        // console.log(usuarioInfo.infoFuncionario);
        // console.log(respDataObj);
      } else {
        respDataObj = await executarRequisicaoPut(
          apiUrlUsuarioAdministrativo,
          usuarioInfo.infoUsuarioAdministrativo,
        );
      }
    } else {
      if (usuarioInfoState.tipoUsuario === TipoUsuarioEnum.FUNCIONARIO) {
        respDataObj = await executarRequisicaoPost(
          apiUrlFuncionario,
          usuarioInfo.infoFuncionario,
        );
      } else {
        respDataObj = await executarRequisicaoPost(
          apiUrlUsuarioAdministrativo,
          usuarioInfo.infoUsuarioAdministrativo,
        );
      }
    }

    if (!respDataObj || error) {
      console.error("[ERRO setUsuarioInfo]", respDataObj, error);
      return;
    }

    // Guardando no armazenamento local e state
    let usuarioInfoObj: UsuarioInfo = usuarioInfoState;
    if (usuarioInfoState.tipoUsuario === TipoUsuarioEnum.FUNCIONARIO) {
      usuarioInfoObj.infoFuncionario = respDataObj;
    } else {
      usuarioInfoObj.infoUsuarioAdministrativo = respDataObj;
    }

    localStorage.setItem(usuarioInfoKeyName, JSON.stringify(usuarioInfoObj));
    setUsuarioInfoState(usuarioInfoObj);
    return usuarioInfoObj;
  };

  return { getUsuarioInfo, setUsuarioInfo, loading, error, usuarioInfoState };
}