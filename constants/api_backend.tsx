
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
 * Rota da API REST para login de funcionário 
 */
export const apiUrlRegistrarUsuarioAdministrativo = apiBaseUrl+'/autenticacao/usuarioAdministrativo/registrar';

/**
 * Rota da API REST para informações de cadastro de funcionário
 */
export const apiUrlFuncionarioInformacoes = apiBaseUrl+'/funcionario/minhas-informacoes';

/**
 * Rota da API REST para informações de cadastro de usuário administrativo
 */
export const apiUrlUsuarioAdministrativoInformacoes = apiBaseUrl+'/usuarioAdministrativo/minhas-informacoes';

/**
 * Template da rota da API REST para requisição usuário administrativo por ID.
 * @param id ID do usuário
 */
export const apiUrlTemplateUsuarioAdministrativoId = (id: string) => {
  return formatUrlString(apiBaseUrl+'/usuarioAdministrativo/{0}', id);
};

/**
 * Template da rota da API REST para requisição usuário administrativo por ID.
 * @param id ID do usuário
 */
export const apiUrlTemplateFuncionarioId = (id: string) => {
  return formatUrlString(apiBaseUrl+'/funcionario/{0}', id);
};
