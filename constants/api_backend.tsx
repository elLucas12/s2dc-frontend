
/** 
 * Armazena as constantes relacionadas à api REST
 * 
 * Utiliza-se '{0..n}' para definição das variáveis no template,
 * em que 0..n são os números de 0 até n dentre as variáveis passadas
 * logo após.
 * 
 * Portanto, formatUrlString("Eu {0} e {1}", "ando", "corro"), define
 * a string "Eu ando e corro".
 * 
 * @param args Variáveis a serem alocadas na string.
 * @param template String de template para alocação.
 * @returns String definida de acordo com template
 */
export function formatUrlString(template: string, ...args: any[]): string {
  return template.replace(/{(\d+)}/g, (match, index) => {
    if (typeof args[index] !== 'undefined') {
      return args[index];
    } else {
      return match;
    }
  });
}

/**
 * URL base de requisições da API REST
 */
export const apiBaseUrl = 'http://127.0.0.1:3001';

/**
 * Rota da API REST para login de funcionário 
 */
export const apiUrlLoginFuncionario = apiBaseUrl+'/autenticacao/funcionario/login';

/**
 * Rota da API REST para registro de funcionário.
 */
export const apiUrlRegistrarFuncionario = apiBaseUrl+'/autenticacao/funcionario/registrar';

/**
 * Rota da API REST para login de usuário administrativo 
 */
export const apiUrlLoginUsuarioAdministrativo = apiBaseUrl+'/autenticacao/usuarioAdministrativo/login';

/**
 * Rota da API REST para registro de usuário administrativo 
 */
export const apiUrlRegistrarUsuarioAdministrativo = apiBaseUrl+'/autenticacao/usuarioAdministrativo/registrar';

/**
 * Rota da API REST para próprio funcionário 
 */
export const apiUrlFuncionario = apiBaseUrl+'/funcionario';

/**
 * Rota da API REST para próprio usuário administrativo 
 */
export const apiUrlUsuarioAdministrativo = apiBaseUrl+'/usuarioAdministrativo';

/**
 * Template da rota da API REST para requisição usuário administrativo por ID.
 * @param id ID do usuário
 */
export const apiUrlTemplateUsuarioAdministrativoId = (id: number) => {
  return formatUrlString(apiUrlUsuarioAdministrativo+'/{0}', id);
}; 

/**
 * Template da rota da API REST para requisição usuário administrativo por ID.
 * @param id ID do usuário
 */
export const apiUrlTemplateFuncionarioId = (id: number) => {
  return formatUrlString(apiUrlFuncionario+'/{0}', id);
};

/**
 * Rota da API REST para Cirurgia 
 */
export const apiUrlCirurgia = apiBaseUrl+'/cirurgia';

/**
 * Template da rota da API REST para Cirurgia.
 * @param id ID da cirurgia
 */
export const apiUrlTemplateCirurgia = (id: number) => {
  return formatUrlString(apiUrlCirurgia+'/{0}', id);
};

/**
 * Rota da API REST para Doença 
 */
export const apiUrlDoenca = apiBaseUrl+'/doenca';

/**
 * Template da rota da API REST para Doença.
 * @param id ID da doença
 */
export const apiUrlTemplateDoenca = (id: number) => {
  return formatUrlString(apiUrlDoenca+'/{0}', id);
};

/**
 * Rota da API REST para Alergia 
 */
export const apiUrlAlergia = apiBaseUrl+'/alergia';

/**
 * Template da rota da API REST para Alergia.
 * @param id ID da alergia
 */
export const apiUrlTemplateAlergia = (id: number) => {
  return formatUrlString(apiUrlAlergia+'/{0}', id);
};

/**
 * Rota da API REST para Tipo Sanguineo 
 */
export const apiUrlTipoSanguineo = apiBaseUrl+'/tipoSanguineo';

/**
 * Template da rota da API REST para Tipo Sanguineo.
 * @param id ID do tipo sanguineo
 */
export const apiUrlTemplateTipoSanguineo = (id: number) => {
  return formatUrlString(apiUrlTipoSanguineo+'/{0}', id);
};

/**
 * Rota da API REST para Medicamento 
 */
export const apiUrlMedicamento = apiBaseUrl+'/medicamento';

/**
 * Template da rota da API REST para Medicamento.
 * @param id ID do medicamento
 */
export const apiUrlTemplateMedicamento = (id: number) => {
  return formatUrlString(apiUrlMedicamento+'/{0}', id);
};

/**
 * Template da rota da API REST para cancelamento de procAceite.
 * @param id ID do procAceite
 */
export const apiUrlTemplateCancelarProc = (id: number) => {
  return formatUrlString(apiBaseUrl+'/usuarioAdministrativo/procAceite/{0}/cancelar', id);
};

/**
 * Template da rota da API REST para aprovação de procAceite.
 * @param id ID do procAceite
 */
export const apiUrlTemplateAprovarProc = (id: number) => {
  return formatUrlString(apiBaseUrl+'/usuarioAdministrativo/procAceite/{0}/aprovar', id);
};

/**
 * Template da rota da API REST para consulta de informações públicas.
 * @param id ID do funcionário
 */
export const apiUrlTemplateLinkPublico = (id: number) => {
  return formatUrlString(apiUrlFuncionario+'/{0}/public', id);
};