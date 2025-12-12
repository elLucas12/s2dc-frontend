import { AlergiaRegistrada, CadastroClinico, CirurgiaRegistrada, DoencaRegistrada, FuncionarioSexoEnum, InfoFuncionario, MedicamentoRegistrado, TipoSanguineo, TipoSanguineoFatorRhEnum, TipoSanguineoTipoEnum, TipoUsuarioEnum, UsuarioInfo, accessTokenKeyName, usuarioInfoKeyName } from "@/constants/default";
import useApiRegister from "@/hooks/useApiRegister";
import useUsuarioInfo from "@/hooks/useUsuarioInfo";
import AddIcon from '@mui/icons-material/Add';
import EditIcon from "@mui/icons-material/Edit";
import FileCopyIcon from "@mui/icons-material/FileCopy";
import LogoutIcon from "@mui/icons-material/Logout";
import SaveIcon from '@mui/icons-material/Save';
import ShareIcon from '@mui/icons-material/Share';
import WebIcon from '@mui/icons-material/Web';
import {
  Box,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
  FormControl,
  InputLabel,
  MenuItem,
  Select,
  TextField,
  Typography,
} from "@mui/material";
import * as FileSystem from 'expo-file-system';
import { useRouter } from "expo-router";
import * as Sharing from 'expo-sharing';
import * as SplashScreen from "expo-splash-screen";
import { PDFDocument } from 'pdf-lib';
import React, { useCallback, useLayoutEffect, useRef, useState } from "react";
import { Alert, Dimensions, Platform, StyleSheet, View } from "react-native";
import QRCode from 'react-native-qrcode-svg';

SplashScreen.preventAutoHideAsync();

export default function MinhasInformacoesList() {
  const { getUsuarioInfo, setUsuarioInfo, loading, error, usuarioInfoState } = useUsuarioInfo();
  const [formData, setFormData] = useState(new UsuarioInfo());
  const { registrar, registrarError, loading: loadingRegistrar }=  useApiRegister();
  const router = useRouter();
  const qrCodeRef = useRef(null);
  const [pdfUri, setPdfUri] = useState('');
  const [qrCodeVal, setQrCodeVal] = useState('http://127.0.0.1:8081/funcionario');
  const [carregado, setCarregado] = useState(false);
  const [linkPublicoAtivo, setLinkPublicoAtivo] = useState(false);
  const [dialog, setDialog] = useState({
    visivel: false,
    titulo: '',
    corpo: '',
  });
  const [temCampo, setTemCampo] = useState({
    cadastroClinico: false,
    cirurgiasRegistradas: false,
    doencasRegistradas: false,
    alergiasRegistradas: false,
    tipoSanguineo: false,
    medicamentosRegistrados: false,
  })
  const [reloadKey, setReloadKey] = useState(0);

  // Definindo valor inciais para furmulário
  // getUsuarioInfo é chamado por useEffect dentro do hook (carregando o state)
  useLayoutEffect(() => {
    const init = async () => {
      try {
        const usuarioInfo: UsuarioInfo | undefined = await getUsuarioInfo();
        if (usuarioInfo) {
          // verificando se há cadastro clínico e seus campos
          let temCampoAux = {
            cadastroClinico: false,
            cirurgiasRegistradas: false,
            doencasRegistradas: false,
            alergiasRegistradas: false,
            tipoSanguineo: false,
            medicamentosRegistrados: false,
          };
          const cadastroClinico = usuarioInfo.infoFuncionario.cadastrosClinicos[usuarioInfo.infoFuncionario.cadastrosClinicos.length-1];
          if (cadastroClinico) {
            temCampoAux.cadastroClinico = true;
            temCampoAux.cirurgiasRegistradas = (cadastroClinico.cirurgiasRegistradas.length > 0);
            temCampoAux.doencasRegistradas = (cadastroClinico.doencasRegistradas.length > 0);
            temCampoAux.alergiasRegistradas = (cadastroClinico.alergiasRegistradas.length > 0);
            temCampoAux.medicamentosRegistrados = (cadastroClinico.medicamentosRegistrados.length > 0);
            temCampoAux.tipoSanguineo = (cadastroClinico.tipoSanguineo !== undefined);
          } else {
            temCampoAux.cadastroClinico = false;
          }
          setTemCampo(temCampoAux);

          // armazenando informações atualizadas e/ou locais
          setFormData(usuarioInfo);
          setQrCodeVal(`${qrCodeVal}/${(
            usuarioInfo.tipoUsuario === TipoUsuarioEnum.USUARIO_ADMINISTRATIVO
            ? usuarioInfo.infoUsuarioAdministrativo.id
            : usuarioInfo.infoFuncionario.id
          )}`);
        }
      } catch (error) {
        console.warn(error);
      } finally {
        setCarregado(true);
      }
    };
    if (!carregado) {
      init();
    }
  }, []);

  const gerarSalvarPdf = async () => {
    if (!qrCodeRef.current) {
      Alert.alert('Erro', 'Referência de QR Code não encontrada!');
      return;
    }

    // SVG => Base64
    qrCodeRef.current.toDataURL(async (base64: any) => {
      try {
        const pdfDoc = await PDFDocument.create();
        const page = pdfDoc.addPage([600, 800]);

        const qrImage = await pdfDoc.embedPng(base64);
        const qrDimensions = qrImage.scale(0.5);

        page.drawText(`Funcionário ID ${formData.infoFuncionario.id}`, {
          x: 50,
          y: 750, 
          size: 18,
        });
        page.drawImage(qrImage, {
          x: page.getWidth() / 2 - qrDimensions.width / 2,
          y: 600,
          width: qrDimensions.width,
          height: qrDimensions.height,
        });
        const pdfBytes = await pdfDoc.save();
        const newPdfUri = FileSystem.Paths.cache + 'qrcode_doc.pdf';
        new FileSystem.File(newPdfUri).write(pdfBytes, {
          encoding: 'base64',
        });
        setPdfUri(newPdfUri);
        Alert.alert('Sucesso', 'Arquivo PDF gerado com sucesso!');
      } catch (error: any) {
        Alert.alert('Erro', 'Falha ao criar PDF ' + error.message);
      }
    });
  }

  const compartilharPdf = async () => {
    if (pdfUri && (await Sharing.isAvailableAsync())) {
      await Sharing.shareAsync(pdfUri);
    }
  }

  const forcarReload = () => {
    setReloadKey(prev => prev + 1);
  }

  const onToggleLinkPublico = () => {
    let formDataAux = formData;
    if (!temCampo.cadastroClinico) {
      console.warn('não existe cadastro clínico');
      setDialog({
        visivel: true,
        titulo: 'Cadastro',
        corpo: 'O cadastro não foi preenchido',
      });
      return;
    }
    formDataAux.infoFuncionario.cadastrosClinicos[0].linkPublicoAtivo = !linkPublicoAtivo;
    setFormData(formDataAux);
    lidarSubmissao();
    setLinkPublicoAtivo(!linkPublicoAtivo);
    forcarReload();
    if (linkPublicoAtivo) {
      Alert.alert('Link Público Ativo', `Acesse-o em "/funcionario/${formData.infoFuncionario.id}"`);
    }
  }

  const validaDataTextual = (dataTextual: string): Date => {
    const split = dataTextual.split('-');
    if (split.length !== 3) {
      return new Date();
    }
    if (split[2].length !== 2 || split[1].length !== 2 || split[0].length !== 4) {
      return new Date();
    }
    const splitInt = split.map((val: string) => (parseInt(val)));
    const retDate = new Date(splitInt[0], splitInt[1]-1, splitInt[2]);
    return retDate;
  }

  const valueCampoData = (data: any): string => {
    const dataTextual = new Date(data).toLocaleDateString();
    const split = dataTextual.split('/');
    return `${split[2]}-${split[1]}-${split[0]}`;
  }

  const onLayoutRootView = useCallback(async () => {
    if (carregado) {
      await SplashScreen.hideAsync();
    }
  }, [carregado]);

  const lidarSubmissao = async () => {
    const resp = await setUsuarioInfo(formData, true);
    if (!resp) {
      setDialog({
        visivel: true,
        titulo: 'Falha ao atualizar dados!',
        corpo: 'A atualização de dados remotos retornou erro.'
      });
      return;
    }
    setDialog({
      visivel: true,
      titulo: 'Dados Atualizados com Sucesso!',
      corpo: 'Operação de atualização de dados remotos foi realizada com sucesso.'
    });
    forcarReload();
  };

  const onLogout = async () => {
    localStorage.removeItem(accessTokenKeyName);
    localStorage.removeItem(usuarioInfoKeyName);
    router.push({
      pathname: '/',
    });
  }

  const onAdicionarInformacoesClinicas = async () => {
    let formDataAux = formData;
    formDataAux.infoFuncionario.cadastrosClinicos.push(new CadastroClinico());
    setFormData(formDataAux);
    if (!temCampo.cadastroClinico) {
      setTemCampo({...temCampo, cadastroClinico: true});
    }
    forcarReload();
  }

  const onAdicionarCirurgia = async () => {
    let formDataAux = formData;
    formDataAux.infoFuncionario.cadastrosClinicos[0].cirurgiasRegistradas.push(new CirurgiaRegistrada());
    setFormData(formDataAux);
    if (!temCampo.cirurgiasRegistradas) {
      setTemCampo({...temCampo, cirurgiasRegistradas: true});
    }
    forcarReload();
  }

  const onAdicionarDoenca = async () => {
    let formDataAux = formData;
    formDataAux.infoFuncionario.cadastrosClinicos[0].doencasRegistradas.push(new DoencaRegistrada());
    setFormData(formDataAux);
    if (!temCampo.doencasRegistradas) {
      setTemCampo({...temCampo, doencasRegistradas: true});
    }
    forcarReload();
  }

  const onAdicionarAlergia = async () => {
    let formDataAux = formData;
    formDataAux.infoFuncionario.cadastrosClinicos[0].alergiasRegistradas.push(new AlergiaRegistrada());
    setFormData(formDataAux);
    if (!temCampo.alergiasRegistradas) {
      setTemCampo({...temCampo, alergiasRegistradas: true});
    }
    forcarReload();
  }

  const onAdicionarTipoSanguineo = async () => {
    let formDataAux = formData;
    formDataAux.infoFuncionario.cadastrosClinicos[0].tipoSanguineo = new TipoSanguineo();
    setFormData(formDataAux);
    if (!temCampo.tipoSanguineo) {
      setTemCampo({...temCampo, tipoSanguineo: true});
    }
    forcarReload();
  }
  
  const onAdicionarMedicamento = async () => {
    let formDataAux = formData;
    formDataAux.infoFuncionario.cadastrosClinicos[0].medicamentosRegistrados.push(new MedicamentoRegistrado());
    setFormData(formDataAux);
    if (!temCampo.medicamentosRegistrados) {
      setTemCampo({...temCampo, medicamentosRegistrados: true});
    }
    forcarReload();
  }

  const onAdicionarFuncionario = async () => {
    setDialog({
      visivel: true,
      titulo: '',
      corpo: '',
    });
  }

  if (
    formData.tipoUsuario === TipoUsuarioEnum.USUARIO_ADMINISTRATIVO 
    && usuarioInfoState.tipoUsuario === TipoUsuarioEnum.USUARIO_ADMINISTRATIVO
  ) {
    return (
      <View onLayout={onLayoutRootView}>
        <Box 
          component="form" 
          sx={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
          }}
          onSubmit={(e) => {
            e.preventDefault();
            // lidarSubmissao();
          }}
        >
          <Box sx={styles.container} component="div">
            <Typography variant="h4" sx={styles.title}>
              Informações de Cadastro
            </Typography>
            <Typography variant="body1" component="div" sx={styles.titleCaption}>
              Estas são suas informações cadastrais como <b></b> dentro do sistema!
            </Typography>
            <Typography variant="body1" component="div" sx={styles.titleCaption}>
              Escrevas novas informações no formulário abaixo para atualiza-las.
            </Typography>
          </Box>
          <Box 
            sx={styles.containerInput} 
            component="div"
            key={formData.infoUsuarioAdministrativo.id}
          >
            <TextField
              autoFocus={false}
              required={true}
              variant="filled"
              margin="normal"
              type="text"
              fullWidth={true}
              placeholder="Nome"
              label="Nome"
              disabled={true}
              id="nome"
              name="nome"
              value={formData.infoUsuarioAdministrativo.nome}
              autoCapitalize="none"
            />
            <TextField
              autoFocus={false}
              required={true}
              variant="filled"
              margin="normal"
              type="text"
              fullWidth={true}
              placeholder="Nome de Usuário"
              label="Nome de Usuário"
              disabled={true}
              id="nomeDeUsuario"
              name="nomeDeUsuario"
              value={formData.infoUsuarioAdministrativo.nomeDeUsuario}
              autoCapitalize="none"
            />
            <TextField
              autoFocus={false}
              required={true}
              variant="filled"
              margin="normal"
              type="email"
              fullWidth={true}
              placeholder="Endereço de E-mail"
              label="Endereço de E-mail"
              disabled={true}
              id="email"
              name="email"
              value={formData.infoUsuarioAdministrativo.email}
              autoCapitalize="none"
            />
          </Box>
          <Box component="div" sx={styles.container}>
            <Box component="div" sx={{
              paddingTop: 4, 
              display: 'flex',
              flexDirection: 'column',
              margin: 'auto', 
              alignItems: 'center'
            }}>
              <Button 
                sx={styles.button} 
                variant="outlined" 
                // disabled={loading} 
                disabled={true}
                loading={loading}
                type="submit"
                startIcon={<FileCopyIcon />}
              >{loading ? "Consultando dados..." : "Atualizar" }</Button>
            </Box>
          </Box>
          <Box component="div" sx={{
            paddingTop: 10, 
            display: 'flex',
            flexDirection: 'row',
            margin: 'auto', 
            alignItems: 'center',
            paddingBottom: 10,
          }}>
            <Button 
              sx={styles.button} 
              variant="text" 
              type="button"
              color="error"
              startIcon={<LogoutIcon />}
              onClick={onLogout}
              onTouchStart={onLogout}
            >
              Sair da Conta (logout)
            </Button>
            <Button 
              sx={styles.button} 
              variant="contained" 
              type="button"
              startIcon={<AddIcon />}
              onClick={onAdicionarFuncionario}
              onTouchStart={onAdicionarFuncionario}
            >
              Adicionar Funcionário
            </Button>
          </Box>
          {error && <Typography sx={styles.error}>{error}</Typography>}
        </Box>
        <Dialog
          open={dialog.visivel}
          onClose={() => setDialog({...dialog, visivel: false})}
        >
          <DialogTitle>Adicionar Novo Funcionário</DialogTitle>
          <DialogContent>
            <DialogContentText>
              Preencha os seguintes campos para adicionar um novo funcionário.
            </DialogContentText>
            <Box
              component="form"
              sx={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                margin: 'auto'
              }}
              onSubmit={async (e) => {
                e.preventDefault();
                
                // objeto json do formulário
                const formJson: { [key: string]: any } = {};
                (new FormData(e.currentTarget)).forEach((val, key) => {
                  formJson[key] = val;
                });

                // cria objeto de funcionário para submissão
                let newFuncionario = new InfoFuncionario();
                newFuncionario.nome = formJson['nome'];
                newFuncionario.cpf = formJson['cpf'];
                newFuncionario.ctps = formJson['ctps'];
                newFuncionario.sexo = formJson['sexo'];
                newFuncionario.senha = formJson['senha'];

                // realiza submissão dos dados do novo funcionário
                const resp = await registrar({
                  tipoUsuario: TipoUsuarioEnum.FUNCIONARIO,
                  infoUsuarioTipado: newFuncionario,
                });
                if (!resp) {
                  alert('Falha ao registrar! Consulte o admin');
                  return;
                }
                alert('Registrado com sucesso!');
              }}
            >
              <TextField
                autoFocus={false}
                required={true}
                variant="standard"
                margin="normal"
                type="text"
                fullWidth={true}
                placeholder="Nome Funcionário"
                label="Nome Funcionário"
                id="nome"
                name="nome"
                autoCapitalize="none"
              />
              <TextField
                autoFocus={false}
                required={true}
                variant="standard"
                margin="normal"
                type="text"
                fullWidth={true}
                placeholder="CPF Funcionário"
                label="CPF Funcionário"
                id="cpf"
                name="cpf"
                autoCapitalize="none"
              />
              <TextField
                autoFocus={false}
                required={true}
                variant="standard"
                margin="normal"
                type="text"
                fullWidth={true}
                placeholder="CTPS Funcionário"
                label="CTPS Funcionário"
                id="ctps"
                name="ctps"
                autoCapitalize="none"
              />
              <FormControl fullWidth sx={{
                marginTop: 2,
              }}>
                <InputLabel id="sexo-label">Sexo</InputLabel>
                <Select
                  labelId="sexo"
                  id="sexo-select"
                  name="sexo"
                  label="Sexo"
                >
                  <MenuItem value={FuncionarioSexoEnum.NDA}>Não Marcado</MenuItem>
                  <MenuItem value={FuncionarioSexoEnum.MASC}>Masculino</MenuItem>
                  <MenuItem value={FuncionarioSexoEnum.FEM}>Feminino</MenuItem>
                  <MenuItem value={FuncionarioSexoEnum.OUTRO}>Outros</MenuItem>
                </Select>
              </FormControl>
              <TextField
                autoFocus={false}
                required={true}
                variant="standard"
                margin="normal"
                type="password"
                fullWidth={true}
                placeholder="Senha Funcionário"
                label="Senha Funcionário"
                id="senha"
                name="senha"
                autoCapitalize="none"
              />
              <Button
                type="submit"
                variant="contained"
                loading={loadingRegistrar}
                disabled={loadingRegistrar}
              >
                {loadingRegistrar ? 'Registrando...' : 'Registrar'}
              </Button>
            </Box>
          </DialogContent>
          <DialogActions>
            <Button 
              onClick={() => setDialog({...dialog, visivel: false})}
              onTouchStart={() => setDialog({...dialog, visivel: false})}
              disabled={loadingRegistrar ? true : false}
            >
              Cancelar
            </Button>
          </DialogActions>
        </Dialog>
      </View>
    );
  }
  return (
    <View onLayout={onLayoutRootView} key={reloadKey}>
      <Box 
        sx={{
          display: 'flex',
          flexDirection: 'column',
          margin: 'auto',
          alignContent: 'center',
        }} 
        component="form"
        onSubmit={(e) => {
          e.preventDefault();

          // const formJson: { [key: string]: any } = {};
          // (new FormData(e.currentTarget)).forEach((val, key) => {
          //   formJson[key] = val;
          // });
          
          lidarSubmissao();
        }}
      >
        <Box sx={styles.container} component="div">
          <Typography variant="h4" sx={styles.title}>
            Informações de Cadastro
          </Typography>
          <Typography variant="body1" component="div" sx={styles.titleCaption}>
            Estas são suas informações cadastrais como <b>
            {usuarioInfoState.tipoUsuario === TipoUsuarioEnum.FUNCIONARIO 
              ? 'funcionário' 
              : 'usuário administrativo'
            }
            </b> dentro do sistema!
          </Typography>
          <Typography variant="body1" component="div" sx={styles.titleCaption}>
            Escrevas novas informações no formulário abaixo para atualiza-las.
          </Typography>
        </Box>

        {/* 'Funcionario' */}
        <Box 
          sx={styles.containerInput} 
          component="div"
          key={formData.infoFuncionario.id}
        >
          <TextField
            autoFocus={false}
            required={true}
            variant="filled"
            margin="normal"
            type="text"
            fullWidth={true}
            placeholder="Nome"
            label="Nome"
            id="nome"
            name="nome"
            value={formData.infoFuncionario.nome}
            onChange={(e) => {
              e.preventDefault();
              const target = e.target as HTMLInputElement;
              let infoFuncionario = {
                ...formData.infoFuncionario,
                [target.name]: target.value
              };
              setFormData({...formData, infoFuncionario});
            }}
            autoCapitalize="none"
          />
          <TextField
            autoFocus={false}
            required={true}
            disabled={true}
            variant="filled"
            margin="normal"
            type="password"
            fullWidth={true}
            placeholder="Senha"
            label="Senha (não alteravel)"
            id="senha"
            name="senha"
            onChange={(e) => {
              e.preventDefault();
              const target = e.target as HTMLInputElement;
              let infoFuncionario = {
                ...formData.infoFuncionario,
                [target.name]: target.value
              };
              setFormData({...formData, infoFuncionario});
            }}
            value={formData.infoFuncionario.senha}
            autoCapitalize="none"
          />
          <TextField
            autoFocus={false}
            required={true}
            variant="filled"
            margin="normal"
            type="text"
            fullWidth={true}
            placeholder="Número de CPF"
            label="CPF"
            id="cpf"
            name="cpf"
            onChange={(e) => {
              e.preventDefault();
              const target = e.target as HTMLInputElement;
              let infoFuncionario = {
                ...formData.infoFuncionario,
                [target.name]: target.value
              };
              setFormData({...formData, infoFuncionario});
            }}
            value={formData.infoFuncionario.cpf}
            autoCapitalize="none"
          />
          <TextField
            autoFocus={false}
            required={true}
            variant="filled"
            margin="normal"
            type="text"
            fullWidth={true}
            placeholder="Número de CTPS"
            label="CTPS"
            id="ctps"
            name="ctps"
            onChange={(e) => {
              e.preventDefault();
              const target = e.target as HTMLInputElement;
              let infoFuncionario = {
                ...formData.infoFuncionario,
                [target.name]: target.value
              };
              setFormData({...formData, infoFuncionario});
            }}
            value={formData.infoFuncionario.ctps}
            autoCapitalize="none"
          />
          <FormControl fullWidth sx={{
            marginTop: 2,
          }}>
            <InputLabel id="sexo-label">Sexo</InputLabel>
            <Select
              labelId="sexo"
              id="sexo-select"
              name="sexo"
              value={formData.infoFuncionario.sexo}
              label="Sexo"
              onChange={(e) => {
                e.preventDefault();
                const target = e.target;
                let infoFuncionario = {
                  ...formData.infoFuncionario,
                  [target.name]: target.value
                };
                
                setFormData({...formData, infoFuncionario});
                console.log(formData);
              }}
            >
              <MenuItem value={FuncionarioSexoEnum.NDA}>Não Marcado</MenuItem>
              <MenuItem value={FuncionarioSexoEnum.MASC}>Masculino</MenuItem>
              <MenuItem value={FuncionarioSexoEnum.FEM}>Feminino</MenuItem>
              <MenuItem value={FuncionarioSexoEnum.OUTRO}>Outros</MenuItem>
            </Select>
          </FormControl>
        </Box>

        {!temCampo.cadastroClinico 
          ? <Button 
              type="button"
              variant="contained"
              sx={styles.button}
              onClick={onAdicionarInformacoesClinicas}
              onTouchStart={onAdicionarInformacoesClinicas}
              startIcon={<EditIcon />}
            >
              Adicionar Cadastro Clínico
            </Button>
          : <Box sx={styles.container} component="div">
              <Typography variant="h6">Cadastro Clínico:</Typography>
              {formData.infoFuncionario.cadastrosClinicos && formData.infoFuncionario.cadastrosClinicos.map((cadastroClinico: CadastroClinico, indiceCadastroClinico: number) => {
                return (
                  <Box sx={styles.container} key={indiceCadastroClinico + 1}>
                    <TextField
                      autoFocus={false}
                      required={true}
                      variant="filled"
                      margin="normal"
                      type="tel"
                      fullWidth={true}
                      placeholder="Número de Emergência"
                      label="Número de Emergência"
                      id="numeroEmergencia"
                      name="numeroEmergencia"
                      onChange={(e) => {
                        e.preventDefault();
                        const target = e.target as HTMLInputElement;
                        let infoFuncionario = formData.infoFuncionario;
                        infoFuncionario.cadastrosClinicos[0].numeroEmergencia = target.value;
                        setFormData({...formData, infoFuncionario});
                      }}
                      value={cadastroClinico.numeroEmergencia}
                      autoCapitalize="none"
                    />

                    {!temCampo.tipoSanguineo
                      ? <Button 
                          type="button"
                          variant="contained"
                          sx={styles.button}
                          onClick={onAdicionarTipoSanguineo}
                          onTouchStart={onAdicionarTipoSanguineo}
                          startIcon={<EditIcon />}
                        >Adicionar Tipo Sanguineo</Button>
                      : <Box component="div" sx={styles.container}>
                        <Box 
                          component="div" 
                          sx={styles.container}
                        >
                          <Typography variant="body1">Tipo Sanguineo:</Typography>
                          <FormControl fullWidth sx={{
                            marginTop: 2,
                          }}>
                            <InputLabel id="tipo-sanguineo-label">Tipo</InputLabel>
                            <Select
                              labelId="tipo-sanguineo-label"
                              id="tipo-sanguineo-select"
                              name="tipo"
                              value={cadastroClinico.tipoSanguineo.tipo}
                              label="Tipo"
                              onChange={(e) => {
                                e.preventDefault();
                                const target = e.target;
                                let infoFuncionario = formData.infoFuncionario;
                                infoFuncionario.cadastrosClinicos[indiceCadastroClinico].tipoSanguineo.tipo = target.value;
                                setFormData({...formData, infoFuncionario});
                              }}
                            >
                              <MenuItem value={TipoSanguineoTipoEnum.NDA}>Não Marcado</MenuItem>
                              <MenuItem value={TipoSanguineoTipoEnum.A}>A</MenuItem>
                              <MenuItem value={TipoSanguineoTipoEnum.B}>B</MenuItem>
                              <MenuItem value={TipoSanguineoTipoEnum.AB}>AB</MenuItem>
                              <MenuItem value={TipoSanguineoTipoEnum.O}>O</MenuItem>
                            </Select>
                          </FormControl>

                          <FormControl fullWidth sx={{
                            marginTop: 2,
                          }}>
                            <InputLabel id="fatorRh-label">Fator RH</InputLabel>
                            <Select
                              labelId="fatorRh-label"
                              id="fatorRh-select"
                              name="fatorRh"
                              value={cadastroClinico.tipoSanguineo.fatorRh
                                ? cadastroClinico.tipoSanguineo.fatorRh
                                : TipoSanguineoFatorRhEnum.NDA}
                              label="Fator RH"
                              onChange={(e) => {
                                e.preventDefault();
                                const target = e.target;
                                let infoFuncionario = formData.infoFuncionario;
                                infoFuncionario.cadastrosClinicos[indiceCadastroClinico].tipoSanguineo.fatorRh = target.value;
                                setFormData({...formData, infoFuncionario});
                              }}
                            >
                              <MenuItem value={TipoSanguineoFatorRhEnum.NDA}>Não Marcado</MenuItem>
                              <MenuItem value={TipoSanguineoFatorRhEnum.NEG}>Negativo</MenuItem>
                              <MenuItem value={TipoSanguineoFatorRhEnum.POS}>Positivo</MenuItem>
                            </Select>
                          </FormControl>
                        </Box>
                      </Box>
                    }
                    
                    <Box sx={styles.container} component="div">
                      {temCampo.cirurgiasRegistradas && cadastroClinico.cirurgiasRegistradas.map((cirurgiaRegistrada: CirurgiaRegistrada, indiceCirurgiaRegistrada: number) => {
                          return (
                            <Box key={indiceCirurgiaRegistrada + 1} component="div" sx={styles.container}>
                              <Typography variant="body1">Cirurgia {indiceCirurgiaRegistrada + 1}</Typography>
                              <TextField
                                autoFocus={false}
                                required={true}
                                variant="filled"
                                margin="normal"
                                type="text"
                                fullWidth={true}
                                placeholder="Nome Cirurgia"
                                label="Nome Cirurgia"
                                value={cirurgiaRegistrada.nome}
                                id="nomeCirurgia"
                                name="nome"
                                onChange={(e) => {
                                  e.preventDefault();
                                  const target = e.target as HTMLInputElement;
                                  let infoFuncionario = formData.infoFuncionario;
                                  const cirurgiaRegistradaIndex = infoFuncionario.cadastrosClinicos[0].cirurgiasRegistradas.indexOf(cirurgiaRegistrada);
                                  infoFuncionario.cadastrosClinicos[0].cirurgiasRegistradas[cirurgiaRegistradaIndex].nome = target.value;
                                  setFormData({...formData, infoFuncionario});
                                }}
                                autoCapitalize="none"
                              />
                              <TextField
                                autoFocus={false}
                                required={true}
                                variant="filled"
                                margin="normal"
                                type="text"
                                fullWidth={true}
                                placeholder="Razão Cirurgia"
                                label="Razão Cirurgia"
                                value={cirurgiaRegistrada.razao}
                                id="razaoCirurgia"
                                name="razao"
                                onChange={(e) => {
                                  e.preventDefault();
                                  const target = e.target as HTMLInputElement;
                                  let infoFuncionario = formData.infoFuncionario;
                                  const cirurgiaRegistradaIndex = infoFuncionario.cadastrosClinicos[0].cirurgiasRegistradas.indexOf(cirurgiaRegistrada);
                                  infoFuncionario.cadastrosClinicos[0].cirurgiasRegistradas[cirurgiaRegistradaIndex].razao = target.value;
                                  setFormData({...formData, infoFuncionario});
                                }}
                                autoCapitalize="none"
                              />
                              <TextField
                                autoFocus={false}
                                required={true}
                                variant="filled"
                                margin="normal"
                                type="date"
                                fullWidth={true}
                                placeholder="Data Operação"
                                helperText="Data Operação"
                                id="dataOperacaoCirurgia"
                                value={valueCampoData(cirurgiaRegistrada.dataOperacao)}
                                name="dataOperacao"
                                onChange={(e) => {
                                  e.preventDefault();
                                  const target = e.target as HTMLInputElement;
                                  let infoFuncionario = formData.infoFuncionario;
                                  const cirurgiaRegistradaIndex = infoFuncionario.cadastrosClinicos[0].cirurgiasRegistradas.indexOf(cirurgiaRegistrada);
                                  infoFuncionario.cadastrosClinicos[0].cirurgiasRegistradas[cirurgiaRegistradaIndex].dataOperacao = validaDataTextual(target.value);
                                  setFormData({...formData, infoFuncionario});
                                }}
                                autoCapitalize="none"
                              />
                            </Box>
                          );
                        })
                      }
                      <Button 
                        type="button"
                        variant="contained"
                        sx={styles.button}
                        onClick={onAdicionarCirurgia}
                        onTouchStart={onAdicionarCirurgia}
                        startIcon={<EditIcon />}
                      >Adicionar Cirurgias</Button>
                    </Box>
                    
                    <Box component="div" sx={styles.container}>
                      {temCampo.doencasRegistradas && cadastroClinico.doencasRegistradas.map((doencaRegistrada: DoencaRegistrada, indiceDoencaRegistrada: number) => {
                          return (
                            <Box key={indiceDoencaRegistrada + 1} component="div" sx={styles.container}>
                              <Typography variant="body1">Doença {indiceDoencaRegistrada + 1}</Typography>
                              <TextField
                                autoFocus={false}
                                required={true}
                                variant="filled"
                                margin="normal"
                                type="text"
                                fullWidth={true}
                                placeholder="Nome Doença"
                                label="Nome Doença"
                                value={doencaRegistrada.nome}
                                id="nomeDoenca"
                                name="razao"
                                onChange={(e) => {
                                  e.preventDefault();
                                  const target = e.target as HTMLInputElement;
                                  let infoFuncionario = formData.infoFuncionario;
                                  const doencaRegistradaIndex = infoFuncionario.cadastrosClinicos[0].doencasRegistradas.indexOf(doencaRegistrada);
                                  infoFuncionario.cadastrosClinicos[0].doencasRegistradas[doencaRegistradaIndex].nome = target.value;
                                  setFormData({...formData, infoFuncionario});
                                }}
                                autoCapitalize="none"
                              />
                              <TextField
                                autoFocus={false}
                                required={true}
                                variant="filled"
                                margin="normal"
                                type="text"
                                fullWidth={true}
                                placeholder="CID"
                                label="Código CID"
                                value={doencaRegistrada.cid}
                                id="cidDoenca"
                                name="cid"
                                onChange={(e) => {
                                  e.preventDefault();
                                  const target = e.target as HTMLInputElement;
                                  let infoFuncionario = formData.infoFuncionario;
                                  const doencaRegistradaIndex = infoFuncionario.cadastrosClinicos[0].doencasRegistradas.indexOf(doencaRegistrada);
                                  infoFuncionario.cadastrosClinicos[0].doencasRegistradas[doencaRegistradaIndex].cid = target.value;
                                  setFormData({...formData, infoFuncionario});
                                }}
                                autoCapitalize="none"
                              />
                              <TextField
                                autoFocus={false}
                                required={true}
                                variant="filled"
                                margin="normal"
                                type="date"
                                fullWidth={true}
                                placeholder="Data Conhecimento"
                                helperText="Data Conhecimento"
                                id="dataConhecimentoDoenca"
                                name="dataConhecimento"
                                value={valueCampoData(doencaRegistrada.dataConhecimento)}
                                onChange={(e) => {
                                  e.preventDefault();
                                  const target = e.target as HTMLInputElement;
                                  let infoFuncionario = formData.infoFuncionario;
                                  const doencaRegistradaIndex = infoFuncionario.cadastrosClinicos[0].doencasRegistradas.indexOf(doencaRegistrada);
                                  infoFuncionario.cadastrosClinicos[0].doencasRegistradas[doencaRegistradaIndex].dataConhecimento = validaDataTextual(target.value);
                                  setFormData({...formData, infoFuncionario});
                                }}
                                autoCapitalize="none"
                              />
                            </Box>
                          );
                        })
                      }
                      <Button 
                        type="button"
                        variant="contained"
                        sx={styles.button}
                        onClick={onAdicionarDoenca}
                        onTouchStart={onAdicionarDoenca}
                        startIcon={<EditIcon />}
                      >Adicionar Doença</Button>
                    </Box>
                    <Box component="div" sx={styles.container}>
                      {temCampo.alergiasRegistradas && cadastroClinico.alergiasRegistradas.map((alergiaRegistrada: AlergiaRegistrada, indiceAlergiaRegistrada: number) => {
                          return (
                            <Box key={indiceAlergiaRegistrada + 1} component="div" sx={styles.container}>
                              <Typography variant="body1">Alergia {indiceAlergiaRegistrada + 1}</Typography>
                              <TextField
                                autoFocus={false}
                                required={true}
                                variant="filled"
                                margin="normal"
                                type="text"
                                fullWidth={true}
                                placeholder="Nome Alergia"
                                label="Nome Alergia"
                                value={alergiaRegistrada.nome}
                                id="nomeAlergia"
                                name="nome"
                                onChange={(e) => {
                                  e.preventDefault();
                                  const target = e.target as HTMLInputElement;
                                  let infoFuncionario = formData.infoFuncionario;
                                  const alergiaRegistradaIndex = infoFuncionario.cadastrosClinicos[0].alergiasRegistradas.indexOf(alergiaRegistrada);
                                  infoFuncionario.cadastrosClinicos[0].alergiasRegistradas[alergiaRegistradaIndex].nome = target.value;
                                  setFormData({...formData, infoFuncionario});
                                }}
                                autoCapitalize="none"
                              />
                              <TextField
                                autoFocus={false}
                                required={true}
                                variant="filled"
                                margin="normal"
                                type="text"
                                fullWidth={true}
                                placeholder="Alimentos Relacionados"
                                label="Alimentos Relacionados (sep. ',')"
                                value={alergiaRegistrada.alimentosRelacionados}
                                id="alimentosRelacionadosAlergia"
                                name="alimentosRelacionados"
                                onChange={(e) => {
                                  e.preventDefault();
                                  const target = e.target as HTMLInputElement;
                                  let infoFuncionario = formData.infoFuncionario;
                                  const alergiaRegistradaIndex = infoFuncionario.cadastrosClinicos[0].alergiasRegistradas.indexOf(alergiaRegistrada);
                                  infoFuncionario.cadastrosClinicos[0].alergiasRegistradas[alergiaRegistradaIndex].alimentosRelacionados = target.value;
                                  setFormData({...formData, infoFuncionario});
                                }}
                                autoCapitalize="none"
                              />
                            </Box>
                          );
                        })
                      }
                      <Button 
                        type="button"
                        variant="contained"
                        sx={styles.button}
                        onClick={onAdicionarAlergia}
                        onTouchStart={onAdicionarAlergia}
                        startIcon={<EditIcon />}
                      >Adicionar Alergia</Button>
                    </Box>

                    <Box component="div" sx={styles.container}>
                      {temCampo.medicamentosRegistrados && cadastroClinico.medicamentosRegistrados.map((medicamentoRegistrado: MedicamentoRegistrado, indiceMedicamentoRegistrado: number) => {
                          return (
                            <Box key={indiceMedicamentoRegistrado + 1} component="div" sx={styles.container}>
                              <Typography variant="body1">Medicamento {indiceMedicamentoRegistrado + 1}</Typography>
                              <TextField
                                autoFocus={false}
                                required={true}
                                variant="filled"
                                margin="normal"
                                type="text"
                                fullWidth={true}
                                placeholder="Nome Medicamento"
                                label="Nome Medicamentop"
                                value={medicamentoRegistrado.nome}
                                id="nomeMedicamento"
                                name="nome"
                                onChange={(e) => {
                                  e.preventDefault();
                                  const target = e.target as HTMLInputElement;
                                  let infoFuncionario = formData.infoFuncionario;
                                  const medicamentoRegistradoIndex = infoFuncionario.cadastrosClinicos[0].medicamentosRegistrados.indexOf(medicamentoRegistrado);
                                  infoFuncionario.cadastrosClinicos[0].medicamentosRegistrados[medicamentoRegistradoIndex].nome = target.value;
                                  setFormData({...formData, infoFuncionario});
                                }}
                                autoCapitalize="none"
                              />
                              <TextField
                                autoFocus={false}
                                required={true}
                                variant="filled"
                                margin="normal"
                                type="number"
                                fullWidth={true}
                                placeholder="Dosagem em Miligramas"
                                label="Dosagem em Miligramas"
                                value={medicamentoRegistrado.dosagemMg}
                                id="dosagemMgMedicamentoRegistrado"
                                name="dosagemMg"
                                onChange={(e) => {
                                  e.preventDefault();
                                  const target = e.target as HTMLInputElement;
                                  let infoFuncionario = formData.infoFuncionario;
                                  const medicamentoRegistradoIndex = infoFuncionario.cadastrosClinicos[0].medicamentosRegistrados.indexOf(medicamentoRegistrado);
                                  infoFuncionario.cadastrosClinicos[0].medicamentosRegistrados[medicamentoRegistradoIndex].dosagemMg = parseInt(target.value);
                                  setFormData({...formData, infoFuncionario});
                                }}
                                autoCapitalize="none"
                              />
                            </Box>
                          );
                        })
                      }
                      <Button 
                        type="button"
                        variant="contained"
                        sx={styles.button}
                        onClick={onAdicionarMedicamento}
                        onTouchStart={onAdicionarMedicamento}
                        startIcon={<EditIcon />}
                      >Adicionar Medicamento</Button>
                    </Box>
                  </Box>
                );
              })}
          </Box>
        }
      
        <Box component="div" sx={styles.container}>
          <Box component="div" sx={{
            paddingTop: 4, 
            display: 'flex',
            flexDirection: 'column',
            margin: 'auto', 
            alignItems: 'center'
          }}>
            <Button 
              sx={styles.button} 
              variant="outlined" 
              disabled={loading} 
              loading={loading}
              type="submit"
              startIcon={<FileCopyIcon />}
            >{loading ? "Consultando dados..." : "Atualizar" }</Button>
          </Box>
        </Box>
        <Box component="div" sx={{
          paddingTop: 10, 
          display: 'flex',
          flexDirection: 'row',
          margin: 'auto', 
          alignItems: 'center',
          paddingBottom: 10
        }}>
          <Button 
            variant="contained" 
            type="button"
            color={linkPublicoAtivo ? 'error' : 'success'}
            startIcon={<WebIcon />}
            onClick={onToggleLinkPublico}
            onTouchStart={onToggleLinkPublico}
          >
            { linkPublicoAtivo ? 'Desativar Link Público' : 'Ativar Link Público' }
          </Button>
          <Typography variant="button" color='info'>
            Chave Alfanumérica: {formData.infoFuncionario.chaveAlfanumerica}
          </Typography>
          {(Platform.OS === 'android' || Platform.OS === 'ios') && <>
            <Button 
              sx={styles.button} 
              variant="contained" 
              type="button"
              startIcon={<SaveIcon />}
              onClick={gerarSalvarPdf}
              onTouchStart={gerarSalvarPdf}
            >
              Gerar QR Code
            </Button>
            <Button 
              sx={styles.button} 
              variant="contained" 
              type="button"
              startIcon={<ShareIcon />}
              onClick={compartilharPdf}
              onTouchStart={compartilharPdf}
            >
              Compartilhar QR Code
            </Button>
          </>}
        </Box>
        <Box component="div" sx={{
          paddingTop: 10, 
          display: 'flex',
          flexDirection: 'row',
          margin: 'auto', 
          alignItems: 'center',
          paddingBottom: 10
        }}>
          <Button 
            sx={styles.button} 
            variant="text" 
            type="button"
            color='error'
            startIcon={<LogoutIcon />}
            onClick={onLogout}
            onTouchStart={onLogout}
          >
            Sair da Conta (logout)
          </Button>
        </Box>
        {error && <Typography sx={styles.error}>{error}</Typography>}
        <Box component="div" sx={{margin: 'auto', padding: 0}}>
          {/* {usuarioInfoState && <Typography variant='caption'>Resposta: {JSON.stringify(usuarioInfoState)}</Typography>} */}
          {/* {formData && <Typography variant='caption'><b>FormData: {JSON.stringify(formData)}</b></Typography>} */}
        </Box>
      </Box>

      <View style={{ position: 'absolute', opacity: 0 }}>
        <QRCode 
          value={qrCodeVal}
          size={200}
          getRef={(ref) => (qrCodeRef.current = ref)}
        />
      </View>

      <Dialog
        open={dialog.visivel}
        onClose={() => setDialog({...dialog, visivel: false})}
      >
        <DialogTitle>{dialog.titulo}</DialogTitle>
        <DialogContent>
          <DialogContentText>
            {dialog.corpo}
          </DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button 
            onClick={() => setDialog({...dialog, visivel: false})}
            onTouchStart={() => setDialog({...dialog, visivel: false})}
          >
            Entendido
          </Button>
        </DialogActions>
      </Dialog>
    </View>
  );
}

const styles = StyleSheet.create({
  ...Platform.select({
    web: {
      container: {
        margin: 'auto',
        resizeMode: 'resize',
        minWidth: 600,
        marginBottom: 3,
      },
      containerInput: {
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingBottom: 2,
        margin: 'auto',
        resizeMode: 'resize',
        minWidth: 600,
      },
    },
    default: {
      container: {
        margin: 'auto',
        resizeMode: 'resize',
        marginBottom: 3,
      },
      containerInput: {
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingBottom: 2,
        margin: 'auto',
        minWidth: Dimensions.get('window').width - 10,
        resizeMode: 'stretch',
      },
    },
  }),
  switch: {
    marginLeft: 10,
  },
  title: {
    marginTop: 5,
    marginBottom: 3,
    textAlign: 'center',
  },
  titleCaption: {
    textAlign: 'center',
  },
  error: {
    padding: 25, 
    textAlign: 'center', 
    color: 'red',
  },
  button: {
    margin: 'auto',
    marginBottom: 2,
  },
});