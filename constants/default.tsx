// Verificar existência de variável ENV e dá throw, se for o caso
export function validateEnv(env: string | undefined): string {
  if (!env) {
    throw new Error(`[Erro] Variável de ambiente "${env}" não definida!`);
  }
  return env;
}

export const appName = process.env.REACT_APP_NAME;
export const appPackageName = process.env.REACT_APP_PACKAGE_NAME;
export const appVersion = process.env.REACT_APP_VERSION;
export const accessTokenKeyName = 'access_token';
export const usuarioInfoKeyName = 'usuario_info';

export enum FuncionarioSexoEnum {
  NDA = 0,
  MASC = 'Masculino',
  FEM = 'Feminino',
  OUTRO = 'Outro',
}

export enum UsuarioAdministrativoPermissaoEnum {
  ADM = 'Administrador',
  REG = 'Registro Funcionários',
  VIS = 'Visualização',
}

export enum TipoSanguineoTipoEnum {
  NDA = '',
  A = 'A',
  B = 'B',
  AB = 'AB',
  O = 'O',
}

export enum TipoSanguineoFatorRhEnum {
  NDA = '',
  POS = 'Positivo',
  NEG = 'Negativo',
}

export class CirurgiaRegistrada {
  public id: number = 0;
  public nome: string = '';
  public razao: string = '';
  public dataOperacao: Date = new Date();
}

export class DoencaRegistrada {
  public id: number = 0;
  public nome: string = '';
  public cid: string = '';
  public dataConhecimento: Date = new Date();
}

export class AlergiaRegistrada {
  public id: number = 0;
  public nome: string = '';
  public alimentosRelacionados: string = '';
}

export class TipoSanguineo {
  public id: number = 0;
  public tipo: TipoSanguineoTipoEnum = TipoSanguineoTipoEnum.NDA;
  public fatorRh: TipoSanguineoFatorRhEnum = TipoSanguineoFatorRhEnum.NDA;
}

export class EventoProcAceite {
  public id: number = 0;
  public titulo: string = '';
  public data: Date = new Date();
  public descricao: string = '';
  public corpo: string = '';
  public criadoEm: Date = new Date();
  public atualizadoEm: Date = new Date();
}

export class ProcAceite {
  public id: number = 0;
  public dataFim: Date = new Date();
  public dataInicio: Date = new Date();
  public criadoEm: Date = new Date();
  public atualizadoEm: Date = new Date();
  public eventoProcAceite: EventoProcAceite = new EventoProcAceite();
}

export class CadastroClinico {
  public id: number = 0;
  public numeroEmergencia: string = '';
  public procAceite: ProcAceite = new ProcAceite();
  public cirurgiasRegistradas: CirurgiaRegistrada[] = [];
  public doencasRegistradas: DoencaRegistrada[] = []
  public alergiasRegistradas: AlergiaRegistrada[] = [];
  public tiposSanguineos: TipoSanguineo[] = [];
}

export class InfoFuncionario {
  public id: number = 0;
  public nome: string = '';
  public senha: string = '';
  public cpf: string = '';
  public ctps: string = '';
  public sexo: FuncionarioSexoEnum = FuncionarioSexoEnum.NDA;
  public cadastrosClinicos: CadastroClinico[] = [];
}

export class InfoUsuarioAdministrativo {
  public id: number = 0;
  public permissao: UsuarioAdministrativoPermissaoEnum = UsuarioAdministrativoPermissaoEnum.VIS;
  public nome: string = '';
  public senha: string = '';
  public nomeDeUsuario: string = '';
  public email: string = '';
  public criadoEm: Date = new Date();
  public atualizadoEm: Date = new Date();
}

export enum TipoUsuarioEnum {
  FUNCIONARIO,
  USUARIO_ADMINISTRATIVO,
};

export class UsuarioInfo {
  public tipoUsuario: TipoUsuarioEnum = TipoUsuarioEnum.FUNCIONARIO;
  public infoUsuarioAdministrativo: InfoUsuarioAdministrativo = new InfoUsuarioAdministrativo();
  public infoFuncionario: InfoFuncionario = new InfoFuncionario();
}
