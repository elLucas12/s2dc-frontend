// Verificar existência de variável ENV e dá throw, se for o caso
export function validateEnv(env: string | undefined): string {
  if (!env) {
    throw new Error(`[Erro] Variável de ambiente "${env}" não definida!`);
  }
  return env;
}

export enum FuncionarioSexoEnum {
  NULL = 0,
  MASC = 'Masculino',
  FEM = 'Feminino',
  OUTRO = 'Outro',
}

export enum UsuarioAdministrativoPermissaoEnum {
  ADM = 'Administrador',
  REG = 'Registro Funcionários',
  VIS = 'Visualização',
}

export const infoCadastroClinico = {
  id: 0,
  numeroEmergencia: '',
  criadoEm: new Date(),
  atualizadoEm: new Date(),
  funcionario: {
    id: 0,
    nome: '',
    cpf: '',
    ctps: '',
    sexo: FuncionarioSexoEnum.NULL,
  },
  procAceite: {},
  medicamentosRegistrados: [],
  cirurgiasRegistradas: [],
  doencasRegistradas: [],
  alergiasRegistradas: [],
  tiposSanguineos: [],
};

export const infoUsuarioAdministrativo = {
  id: 0,
  permissao: UsuarioAdministrativoPermissaoEnum.VIS,
  nome: '',
  senha: '',
  nomeDeUsuario: '',
  email: '',
  criadoEm: new Date(),
  atualizadoEm: new Date(),
};

export const usuarioInfoTemplate = {
  tipoUsuario: 0,
  infoCadastroClinico: infoCadastroClinico,
  infoUsuarioAdministrativo: infoUsuarioAdministrativo,
};

export const accessTokenKeyName = 'access_token';

export const appName = process.env.REACT_APP_NAME;
export const appPackageName = process.env.REACT_APP_PACKAGE_NAME;
export const appVersion = process.env.REACT_APP_VERSION;
