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
  NDA = 'NDA',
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
  NDA = 'NDA',
  A = 'A',
  B = 'B',
  AB = 'AB',
  O = 'O',
}

export enum TipoSanguineoFatorRhEnum {
  NDA = 'NDA',
  POS = 'Positivo',
  NEG = 'Negativo',
}

export class CirurgiaRegistrada {
  public id: number = NaN;
  public nome: string = '';
  public razao: string = '';
  public dataOperacao: Date = new Date();
}

export class DoencaRegistrada {
  public id: number = NaN;
  public nome: string = '';
  public cid: string = '';
  public dataConhecimento: Date = new Date();
}

export class AlergiaRegistrada {
  public id: number = NaN;
  public nome: string = '';
  public alimentosRelacionados: string = '';
}

export class TipoSanguineo {
  public id: number = NaN;
  public tipo: TipoSanguineoTipoEnum = TipoSanguineoTipoEnum.NDA;
  public fatorRh: TipoSanguineoFatorRhEnum = TipoSanguineoFatorRhEnum.NDA;
}

export class EventoProcAceite {
  public id: number = NaN;
  public titulo: string = '';
  public data: Date = new Date();
  public descricao: string = '';
  public corpo: string = '';
  public criadoEm: Date = new Date();
  public atualizadoEm: Date = new Date();
}

export class ProcAceite {
  public id: number = NaN;
  public dataFim: Date = new Date();
  public dataInicio: Date = new Date();
  public criadoEm: Date = new Date();
  public atualizadoEm: Date = new Date();
  public eventoProcAceite: EventoProcAceite = new EventoProcAceite();
}

export class CadastroClinico {
  public id: number = NaN;
  public numeroEmergencia: string = '';
  public procAceite: ProcAceite = new ProcAceite();
  public cirurgiasRegistradas: CirurgiaRegistrada[] = [];
  public doencasRegistradas: DoencaRegistrada[] = []
  public alergiasRegistradas: AlergiaRegistrada[] = [];
  public tiposSanguineos: TipoSanguineo[] = [];
}

export interface InfoFuncionarioProps {
  id?: number;
  nome: string;
  senha: string;
  cpf: string;
  ctps: string;
  sexo: FuncionarioSexoEnum;
  cadastrosClinicos?: CadastroClinico[];
}

export class InfoFuncionario {
  public id: number = NaN;
  public nome: string = '';
  public senha: string = '';
  public cpf: string = '';
  public ctps: string = '';
  public sexo: FuncionarioSexoEnum = FuncionarioSexoEnum.NDA;
  public cadastrosClinicos: CadastroClinico[] = [];

  constructor(json?: Partial<InfoFuncionarioProps>) {
    if (json) {
      Object.assign(this, json);
    }
  }
}

export interface InfoUsuarioAdministrativoProps {
  id?: number;
  permissao?: UsuarioAdministrativoPermissaoEnum;
  nome: string;
  senha: string;
  nomeDeUsuario: string;
  email: string;
  criadoEm: Date;
  atualizadoEm: Date;
}

export class InfoUsuarioAdministrativo {
  public id: number = NaN;
  public permissao: UsuarioAdministrativoPermissaoEnum = UsuarioAdministrativoPermissaoEnum.VIS;
  public nome: string = '';
  public senha: string = '';
  public nomeDeUsuario: string = '';
  public email: string = '';
  public criadoEm: Date = new Date();
  public atualizadoEm: Date = new Date();

  constructor(json?: Partial<InfoUsuarioAdministrativoProps>) {
    if (json) {
      Object.assign(this, json);
    }
  }
}

export enum TipoUsuarioEnum {
  FUNCIONARIO,
  USUARIO_ADMINISTRATIVO,
}

export interface UsuarioInfoProps {
  tiposUsuario: TipoUsuarioEnum;
  infoFuncionario: InfoFuncionario;
  infoUsuarioAdministrativo: InfoUsuarioAdministrativo;
}

export class UsuarioInfo {
  public tipoUsuario: TipoUsuarioEnum = TipoUsuarioEnum.FUNCIONARIO;
  public infoUsuarioAdministrativo: InfoUsuarioAdministrativo = new InfoUsuarioAdministrativo();
  public infoFuncionario: InfoFuncionario = new InfoFuncionario();

  constructor(json?: Partial<UsuarioInfo>) {
    if (json) {
      Object.assign(this, json);
    }
  }
}
