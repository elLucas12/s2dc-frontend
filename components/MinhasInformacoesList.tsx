import { AlergiaRegistrada, CadastroClinico, CirurgiaRegistrada, DoencaRegistrada, FuncionarioSexoEnum, TipoSanguineo, TipoSanguineoFatorRhEnum, TipoSanguineoTipoEnum, TipoUsuarioEnum, UsuarioInfo, accessTokenKeyName, usuarioInfoKeyName } from "@/constants/default";
import useUsuarioInfo from "@/hooks/useUsuarioInfo";
import EditIcon from "@mui/icons-material/Edit";
import FileCopyIcon from "@mui/icons-material/FileCopy";
import LogoutIcon from "@mui/icons-material/Logout";
import PlusOneIcon from "@mui/icons-material/PlusOne";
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
import { useRouter } from "expo-router";
import React, { useLayoutEffect, useState } from "react";
import { Dimensions, Platform, StyleSheet, View } from "react-native";

export default function MinhasInformacoesList() {
  const { getUsuarioInfo, setUsuarioInfo, loading, error, usuarioInfoState } = useUsuarioInfo();
  const [formData, setFormData] = useState(new UsuarioInfo());
  const router = useRouter();
  const [atualizado, setAtualizado] = useState(false);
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
    tiposSanguineos: false,
  })

  // Definindo valor inciais para furmulário
  // getUsuarioInfo é chamado por useEffect dentro do hook (carregando o state)
  useLayoutEffect(() => {
    const init = async () => {
      const usuarioInfo: UsuarioInfo | undefined = await getUsuarioInfo();
      if (usuarioInfo) {
        // verificando se há cadastro clínico e seus campos
        let temCampoAux = {
          cadastroClinico: false,
          cirurgiasRegistradas: false,
          doencasRegistradas: false,
          alergiasRegistradas: false,
          tiposSanguineos: false,
        };
        if (usuarioInfo.infoFuncionario.cadastrosClinicos[0]) {
          temCampoAux.cadastroClinico = (usuarioInfo.infoFuncionario.cadastrosClinicos.length > 0);
          temCampoAux.cirurgiasRegistradas = (usuarioInfo.infoFuncionario.cadastrosClinicos[0].cirurgiasRegistradas.length > 0);
          temCampoAux.doencasRegistradas = (usuarioInfo.infoFuncionario.cadastrosClinicos[0].doencasRegistradas.length > 0);
          temCampoAux.alergiasRegistradas = (usuarioInfo.infoFuncionario.cadastrosClinicos[0].alergiasRegistradas.length > 0);
          temCampoAux.tiposSanguineos = (usuarioInfo.infoFuncionario.cadastrosClinicos[0].tiposSanguineos.length > 0);
          setTemCampo(temCampoAux);
        }

        // armazenando informações atualizadas e/ou locais
        setFormData(usuarioInfo);
        setAtualizado(true);
      }
    };
    if (!atualizado) {
      init();
    }
  }, [setFormData, getUsuarioInfo, loading, setTemCampo, temCampo]);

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
  }

  const onAdicionarCirurgia = async () => {
    let formDataAux = formData;
    formDataAux.infoFuncionario.cadastrosClinicos[0].cirurgiasRegistradas.push(new CirurgiaRegistrada());
    setFormData(formDataAux);
    if (!temCampo.cirurgiasRegistradas) {
      setTemCampo({...temCampo, cirurgiasRegistradas: true});
    }
  }

  const onAdicionarDoenca = async () => {
    let formDataAux = formData;
    formDataAux.infoFuncionario.cadastrosClinicos[0].doencasRegistradas.push(new DoencaRegistrada());
    setFormData(formDataAux);
    if (!temCampo.doencasRegistradas) {
      setTemCampo({...temCampo, doencasRegistradas: true});
    }
  }

  const onAdicionarAlergia = async () => {
    let formDataAux = formData;
    formDataAux.infoFuncionario.cadastrosClinicos[0].alergiasRegistradas.push(new AlergiaRegistrada());
    setFormData(formDataAux);
    if (!temCampo.alergiasRegistradas) {
      setTemCampo({...temCampo, alergiasRegistradas: true});
    }
  }

  const onAdicionarTipoSanguineo = async () => {
    let formDataAux = formData;
    formDataAux.infoFuncionario.cadastrosClinicos[0].tiposSanguineos.push(new TipoSanguineo());
    setFormData(formDataAux);
    if (!temCampo.tiposSanguineos) {
      setTemCampo({...temCampo, tiposSanguineos: true});
    }
  }

  return (
    <View>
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
        <Box sx={styles.containerInput} component="div">
          <TextField
            autoFocus={false}
            required={true}
            variant="filled"
            margin="normal"
            type="hidden"
            fullWidth={true}
            id="id"
            name="id"
            value={formData.infoFuncionario.id}
            autoCapitalize="none"
          />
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
                  <Box sx={styles.container} key={cadastroClinico.id} id={cadastroClinico.id.toString()}>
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
                    
                    <Box sx={styles.container} component="div">
                      {!temCampo.cirurgiasRegistradas
                        ? <Button 
                            type="button"
                            variant="contained"
                            sx={styles.button}
                            onClick={onAdicionarCirurgia}
                            onTouchStart={onAdicionarCirurgia}
                            startIcon={<EditIcon />}
                          >Adicionar Cirurgias</Button>
                        : formData.infoFuncionario.cadastrosClinicos[indiceCadastroClinico].cirurgiasRegistradas
                        && cadastroClinico.cirurgiasRegistradas.map((cirurgiaRegistrada: CirurgiaRegistrada, indiceCirurgiaRegistrada: number) => {
                          return (
                            <Box key={indiceCirurgiaRegistrada + 1} component="div" sx={styles.container} id={cirurgiaRegistrada.id.toString()}>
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
                      {temCampo.cirurgiasRegistradas
                        && <Button 
                          type="button"
                          variant="contained"
                          sx={styles.button}
                          onClick={onAdicionarCirurgia}
                          onTouchStart={onAdicionarCirurgia}
                          startIcon={<PlusOneIcon />}
                        >
                          Cirurgia
                        </Button>
                      }
                    </Box>
                    
                    <Box component="div" sx={styles.container}>
                      {!temCampo.doencasRegistradas
                        ? <Button 
                            type="button"
                            variant="contained"
                            sx={styles.button}
                            onClick={onAdicionarDoenca}
                            onTouchStart={onAdicionarDoenca}
                            startIcon={<EditIcon />}
                          >Adicionar Doença</Button>
                        : formData.infoFuncionario.cadastrosClinicos[indiceCadastroClinico].doencasRegistradas
                        && cadastroClinico.doencasRegistradas.map((doencaRegistrada: DoencaRegistrada, indiceDoencaRegistrada: number) => {
                          return (
                            <Box key={indiceDoencaRegistrada + 1} component="div" sx={styles.container} id={doencaRegistrada.id.toString()}>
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
                      {temCampo.doencasRegistradas
                      ? <Button 
                        type="button"
                        variant="contained"
                        sx={styles.button}
                        onClick={onAdicionarDoenca}
                        onTouchStart={onAdicionarDoenca}
                        startIcon={<PlusOneIcon />}
                      >Doença</Button>
                      : undefined}
                    </Box>
                    <Box component="div" sx={styles.container}>
                      {!temCampo.alergiasRegistradas
                        ? <Button 
                            type="button"
                            variant="contained"
                            sx={styles.button}
                            onClick={onAdicionarAlergia}
                            onTouchStart={onAdicionarAlergia}
                            startIcon={<EditIcon />}
                          >Adicionar Alergia</Button>
                        : formData.infoFuncionario.cadastrosClinicos[indiceCadastroClinico].alergiasRegistradas
                        && cadastroClinico.alergiasRegistradas.map((alergiaRegistrada: AlergiaRegistrada, indiceAlergiaRegistrada: number) => {
                          return (
                            <Box key={indiceAlergiaRegistrada + 1} component="div" sx={styles.container} id={alergiaRegistrada.id.toString()}>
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
                      {temCampo.alergiasRegistradas
                      ? <Button 
                        type="button"
                        variant="contained"
                        sx={styles.button}
                        onClick={onAdicionarAlergia}
                        onTouchStart={onAdicionarAlergia}
                        startIcon={<PlusOneIcon />}
                      >Alergia</Button>
                      : undefined}
                    </Box>

                    <Box component="div" sx={styles.container}>
                      {!temCampo.tiposSanguineos
                        ? <Button 
                            type="button"
                            variant="contained"
                            sx={styles.button}
                            onClick={onAdicionarTipoSanguineo}
                            onTouchStart={onAdicionarTipoSanguineo}
                            startIcon={<EditIcon />}
                          >Adicionar Tipo Sanguineo</Button>
                        : formData.infoFuncionario.cadastrosClinicos[indiceCadastroClinico].tiposSanguineos
                        && cadastroClinico.tiposSanguineos.map((tipoSanguineo: TipoSanguineo, indiceTipoSanguineo: number) => {
                          return (
                            <Box key={indiceTipoSanguineo + 1} component="div" sx={styles.container} id={tipoSanguineo.id.toString()}>
                              <Typography variant="body1">Tipo Sanguineo:</Typography>
                              <FormControl fullWidth sx={{
                                marginTop: 2,
                              }}>
                                <InputLabel id="tipo-sanguineo-label">Tipo</InputLabel>
                                <Select
                                  labelId="tipo-sanguineo-label"
                                  id="tipo-sanguineo-select"
                                  name="tipo"
                                  value={tipoSanguineo.tipo}
                                  label="Tipo"
                                  onChange={(e) => {
                                    e.preventDefault();
                                    const target = e.target;
                                    let infoFuncionario = formData.infoFuncionario;
                                    const tipoSanguineoIndex = infoFuncionario.cadastrosClinicos[0].tiposSanguineos.indexOf(tipoSanguineo);
                                    infoFuncionario.cadastrosClinicos[0].tiposSanguineos[tipoSanguineoIndex].tipo = target.value;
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
                                  value={tipoSanguineo.fatorRh}
                                  label="Fator RH"
                                  onChange={(e) => {
                                    e.preventDefault();
                                    const target = e.target;
                                    let infoFuncionario = formData.infoFuncionario;
                                    const tipoSanguineoIndex = infoFuncionario.cadastrosClinicos[0].tiposSanguineos.indexOf(tipoSanguineo);
                                    infoFuncionario.cadastrosClinicos[0].tiposSanguineos[tipoSanguineoIndex].fatorRh = target.value;
                                    setFormData({...formData, infoFuncionario});
                                  }}
                                >
                                  <MenuItem value={TipoSanguineoFatorRhEnum.NDA}>Não Marcado</MenuItem>
                                  <MenuItem value={TipoSanguineoFatorRhEnum.NEG}>Negativo</MenuItem>
                                  <MenuItem value={TipoSanguineoFatorRhEnum.POS}>Positivo</MenuItem>
                                </Select>
                              </FormControl>
                            </Box>
                          );
                        })
                      }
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
            flexDirection: 'column',
            margin: 'auto', 
            alignItems: 'center',
            paddingBottom: 10
          }}>
          <Button 
            sx={styles.button} 
            variant="text" 
            type="button"
            startIcon={<LogoutIcon />}
            onClick={onLogout}
            onTouchStart={onLogout}
          >
            Sair da Conta (logout)
          </Button>
        </Box>
        {error && <Typography sx={styles.error}>{error}</Typography>}
        <Box component="div" sx={{margin: 'auto', padding: 0}}>
          {usuarioInfoState && <Typography variant='caption'>Resposta: {JSON.stringify(usuarioInfoState)}</Typography>}
          {formData && <Typography variant='caption'><b>FormData: {JSON.stringify(formData)}</b></Typography>}
        </Box>
      </Box>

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