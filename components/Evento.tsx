import { EventoProcAceite, TipoUsuarioEnum, UsuarioInfo } from '@/constants/default';
import useUsuarioInfo from '@/hooks/useUsuarioInfo';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import CancelIcon from '@mui/icons-material/Cancel';
import EditIcon from '@mui/icons-material/Edit';
import SaveIcon from '@mui/icons-material/Save';
import {
  AppBar,
  Box,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
  IconButton,
  TextField,
  Toolbar,
  Typography,
} from '@mui/material';
import { useRouter } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import React, { useCallback, useLayoutEffect, useState } from 'react';
import { Dimensions, Platform, StyleSheet, View } from 'react-native';

SplashScreen.preventAutoHideAsync();

export default function Evento({ procAceiteId, eventoId }: { procAceiteId: number, eventoId: number }) {
  const [carregado, setCarregado] = useState(false);
  const router = useRouter();
  const { getUsuarioInfo, setUsuarioInfo, loading, error, usuarioInfoState } = useUsuarioInfo();
  const [evento, setEvento] = useState(new EventoProcAceite());
  const [procCancelado, setProcCancelado] = useState(false);
  const [procAprovado, setProcAprovado] = useState(false);
  const [tipoUsuario, setTipoUsuario] = useState(TipoUsuarioEnum.FUNCIONARIO);
  const [tituloEditavel, setTituloEditavel] = useState(false);
  const [descricaoEditavel, setDescricaoEditavel] = useState(false);
  const [corpoEditavel, setCorpoEditavel] = useState(false);
  const [dialog, setDialog] = useState({
    visivel: false,
    titulo: '',
    corpo: '',
  });

  useLayoutEffect(() => {
    const init = async () => {
      try {
        const usuarioInfo: UsuarioInfo | undefined = await getUsuarioInfo();
        if (usuarioInfo) {
          let eventoAux;
          let procCanceladoAux: boolean;
          let procAprovadoAux: boolean;
          if (usuarioInfo.tipoUsuario === TipoUsuarioEnum.USUARIO_ADMINISTRATIVO) {
            setTipoUsuario(TipoUsuarioEnum.USUARIO_ADMINISTRATIVO);
            let proc = usuarioInfo.infoUsuarioAdministrativo.procsAceite.filter((proc) => proc.id === procAceiteId)[0];
            eventoAux = proc.eventosProcAceite.filter((evento) => evento.id === eventoId)[0];
            procCanceladoAux = proc.cancelado;
            procAprovadoAux = proc.aprovado;
          } else {
            setTipoUsuario(TipoUsuarioEnum.FUNCIONARIO);
            let cad = usuarioInfo.infoFuncionario.cadastrosClinicos.filter((cad) => cad.procAceite.id === procAceiteId)[0];
            eventoAux = cad.procAceite.eventosProcAceite.filter((evento) => evento.id === eventoId)[0];
            procCanceladoAux = cad.procAceite.cancelado;
            procAprovadoAux = cad.procAceite.aprovado;
          }
          // armazenando informações atualizadas e/ou locais & estados
          setEvento(eventoAux);
          setProcAprovado(procAprovadoAux);
          setProcCancelado(procCanceladoAux);
        }
      } catch (error) {
        console.warn(error);
      } finally {
        setCarregado(true);
      }
    }
    if (!carregado) init();
  }, [])

  const onLayoutRootView = useCallback(async () => {
    if (carregado) {
      await SplashScreen.hideAsync();
    }
  }, [carregado]);

  const lidarSubmissao = async () => {
    // só entra aq, caso seja admin., pela lógica
    let usuarioInfoAux = usuarioInfoState;
    const indiceProcAceite = usuarioInfoAux.infoUsuarioAdministrativo.procsAceite.findIndex((proc) => proc.id === procAceiteId);
    const indiceEvento = usuarioInfoAux.infoUsuarioAdministrativo.procsAceite[indiceProcAceite].eventosProcAceite.findIndex((evento) => evento.id === eventoId);
    usuarioInfoAux.infoUsuarioAdministrativo.procsAceite[indiceProcAceite].eventosProcAceite[indiceEvento] = evento;
    const resp = await setUsuarioInfo(usuarioInfoAux, true);
    if (!resp) {
      setDialog({
        visivel: true,
        titulo: 'Falha ao atualizar evento!',
        corpo: 'Ação de atualização no servidor falhou...'
      });
      return;
    }
    setDialog({
      visivel: true,
      titulo: 'Evento atualizado com sucesso!',
      corpo: 'Açãa de atualização de evento foi realizada com sucesso.'
    });
  }

  if (tipoUsuario === TipoUsuarioEnum.USUARIO_ADMINISTRATIVO) {
    return (
      <View onLayout={onLayoutRootView}>
        <AppBar position='static'>
          <Toolbar>
            <IconButton
              edge='start'
              color='inherit'
              aria-label='back'
              onClick={(e) => {
                e.preventDefault();
                router.back();
              }}
            >
              <ArrowBackIcon />
            </IconButton>
            <Typography
              variant='h6'
              component='div'
              sx={{ flexGrow: 1 }}
            >
              Processo N. {procAceiteId.toString()}
            </Typography>
          </Toolbar>
        </AppBar>

        <Box component="div" sx={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          margin: 'auto',
          marginTop: 5,
        }}>
          {/* TÍTULO EDITÁVEL */}
          <Box component="div" sx={{
            margin: 'auto',
          }}>
            <Box component="div" sx={{
              margin: 'auto',
              display: 'flex',
              flexDirection: 'row',
            }}>
              {tituloEditavel && <>
                <Box 
                  component='form' 
                  sx={{
                    margin: 'auto',
                    display: 'inherit',
                    flexDirection: 'inherit',
                  }}
                  onSubmit={(e) => {
                    e.preventDefault();
                    lidarSubmissao();
                    setTituloEditavel(false);
                  }}
                >
                  <TextField
                    autoFocus={false}
                    required={true}
                    variant="filled"
                    margin="normal"
                    type="text"
                    fullWidth={true}
                    autoCapitalize="none"
                    placeholder="Título Evento"
                    multiline
                    minRows={1}
                    maxRows={2}
                    label="titulo"
                    id="titulo"
                    name="titulo"
                    value={evento.titulo}
                    onChange={(e) => {
                      e.preventDefault();
                      setEvento({...evento, titulo: e.target.value});
                    }}
                    sx={{
                      ...styles.textField,
                      fontSize: 22,
                    }}
                  />
                  <Box component='div' sx={{
                    margin: 'auto',
                    display: 'flex',
                    flexDirection: 'row',
                    alignItems: 'center'
                  }}>
                    <IconButton
                      edge='end'
                      aria-label='save'
                      type='submit'
                    >
                      <SaveIcon />
                    </IconButton>
                    <IconButton
                      edge='end'
                      aria-label='cancel'
                      type='button'
                      onClick={() => setTituloEditavel(false)}
                    >
                      <CancelIcon />
                    </IconButton>
                  </Box>
                </Box>
              </>}
              {!tituloEditavel && <>
                <Typography gutterBottom variant="h5">
                  {evento.titulo}
                </Typography>
                <IconButton
                  edge='end'
                  aria-label='edit'
                  disabled={procAprovado || procCancelado}
                  onClick={() => setTituloEditavel(true)}
                >
                  <EditIcon />
                </IconButton>
              </>}
            </Box>
            {/* FIM TÍTULO EDITÁVEL */}

            <Typography variant='body2' sx={{ 
              textAlign: 'center',
              marginBottom: 3,
            }}>
              Detalhe do evento ID {evento.id}
            </Typography>

            <Box component="div" sx={{ // TODO: Desativar edição de itens quando proc cancelado ou aprovado.
              margin: 'auto',
              alignItems: 'center',
              display: 'flex',
              flexDirection: 'column',
            }}>
              {procAprovado && <Typography variant="subtitle2" color="success">
                Processo Aprovado
              </Typography>}
              {procCancelado && <Typography variant="subtitle2" color="warning">
                Processo Cancelado
              </Typography>}
            </Box>
          </Box>

          {/* DESCRIÇÃO EDITÁVEL */}
          <Box component="div" sx={{
            margin: 'auto',
          }}>
            <Box 
              component='div'
              sx={{
                margin: 'auto',
                display: 'flex',
                flexDirection: 'row',
                alignItems: 'center'
              }}
            >
              {descricaoEditavel && <>
                <Box 
                  component='form' 
                  sx={{
                    margin: 'auto',
                    display: 'inherit',
                    flexDirection: 'inherit',
                  }}
                  onSubmit={(e) => {
                    e.preventDefault();
                    lidarSubmissao();
                    setDescricaoEditavel(false);
                  }}
                >
                  <TextField
                    autoFocus={false}
                    required={true}
                    variant="filled"
                    margin="normal"
                    type="text"
                    fullWidth={true}
                    autoCapitalize="none"
                    placeholder="Descrição Evento"
                    label="descricao"
                    multiline
                    minRows={1}
                    maxRows={5}
                    id="descricao"
                    name="descricao"
                    value={evento.descricao}
                    onChange={(e) => {
                      e.preventDefault();
                      setEvento({...evento, descricao: e.target.value});
                    }}
                    sx={{
                      ...styles.textField,
                      fontSize: 10,
                    }}
                  />
                  <Box component='div' sx={{
                    margin: 'auto',
                    display: 'flex',
                    flexDirection: 'row',
                    alignItems: 'center'
                  }}>
                    <IconButton
                      edge='end'
                      aria-label='save'
                      type='submit'
                    >
                      <SaveIcon />
                    </IconButton>
                    <IconButton
                      edge='end'
                      aria-label='cancel'
                      type='button'
                      onClick={() => setDescricaoEditavel(false)}
                    >
                      <CancelIcon />
                    </IconButton>
                  </Box>
                </Box>
              </>}

              {!descricaoEditavel && <>
                <Typography variant='caption'>
                  {evento.descricao}
                </Typography>
                <IconButton
                  edge='end'
                  aria-label='edit'
                  disabled={procAprovado || procCancelado}
                  onClick={() => setDescricaoEditavel(true)}
                >
                  <EditIcon />
                </IconButton>
              </>}
            </Box>
          </Box>
          {/* FIM DESCRIÇÃO EDITÁVEL */}

          {/* CORPO EDITÁVEL */}
          <Box component="div" sx={{
            margin: 'auto',
          }}>
            <Box component='div' sx={{
              margin: 'auto',
              display: 'flex',
              flexDirection: 'row',
              alignItems: 'center',
            }}>
              {corpoEditavel && <>
                <Box 
                  component='form' 
                  sx={{
                    margin: 'auto',
                    display: 'inherit',
                    flexDirection: 'inherit',
                  }}
                  onSubmit={(e) => {
                    e.preventDefault();
                    lidarSubmissao();
                    setCorpoEditavel(false);
                  }}
                >
                  <TextField
                    autoFocus={false}
                    required={true}
                    variant="filled"
                    margin="normal"
                    type="text"
                    fullWidth={true}
                    autoCapitalize="none"
                    placeholder="Corpo Evento"
                    label="corpo"
                    multiline
                    minRows={4}
                    maxRows={10}
                    id="corpo"
                    name="corpo"
                    value={evento.corpo}
                    onChange={(e) => {
                      e.preventDefault();
                      setEvento({...evento, corpo: e.target.value});
                    }}
                    sx={{
                      ...styles.textField,
                      fontSize: 14,
                    }}
                  />
                  <Box component='div' sx={{
                    margin: 'auto',
                    display: 'flex',
                    flexDirection: 'row',
                    alignItems: 'center'
                  }}>
                    <IconButton
                      edge='end'
                      aria-label='save'
                      type='submit'
                    >
                      <SaveIcon />
                    </IconButton>
                    <IconButton
                      edge='end'
                      aria-label='cancel'
                      type='button'
                      onClick={() => setCorpoEditavel(false)}
                    >
                      <CancelIcon />
                    </IconButton>
                  </Box>
                </Box>
              </>}

              {!corpoEditavel && <>
                <Typography variant='body1'>
                  {evento.corpo}
                </Typography>
                <IconButton
                  edge='end'
                  aria-label='edit'
                  disabled={procAprovado || procCancelado}
                  onClick={() => setCorpoEditavel(true)}
                >
                  <EditIcon />
                </IconButton>
              </>}
            </Box>
          </Box>
          {/* FIM CORPO EDITÁVEL */}

          <Box component='footer' sx={{
            margin: 'auto',
            marginTop: 5,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
          }}>
            <Typography variant='caption'>
              Criado em {new Date(evento.criadoEm).toLocaleDateString()} às {new Date(evento.criadoEm).toLocaleTimeString()}
            </Typography>
            <Typography variant='caption'>
              Atualizado em {new Date(evento.atualizadoEm).toLocaleDateString()} às {new Date(evento.atualizadoEm).toLocaleTimeString()}
            </Typography>
          </Box>
        </Box>

        {/* Dialog de eventos */}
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
  } else { // funcionário, porque caso ocorra de ser tipo diferente não haverá vazamento do tipo admin.
    return (
      <View onLayout={onLayoutRootView}>
        <AppBar position='static'>
          <Toolbar>
            <IconButton
              edge='start'
              color='inherit'
              aria-label='back'
              onClick={(e) => {
                e.preventDefault();
                router.back();
              }}
            >
              <ArrowBackIcon />
            </IconButton>
            <Typography
              variant='h6'
              component='div'
              sx={{ flexGrow: 1 }}
            >
              Processo N. {procAceiteId.toString()}
            </Typography>
          </Toolbar>
        </AppBar>

        <Box component="div" sx={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          margin: 'auto',
          marginTop: 5,
        }}>
          <Box component="div" sx={{
            margin: 'auto',
            textAlign: 'center',
          }}>
            <Typography gutterBottom variant="h4">
              {evento.titulo}
            </Typography>
            <Typography variant='subtitle1'>
              Detalhes do evento ID {evento.id}
            </Typography>
          </Box>
          <Box component="div" sx={{
            margin: 'auto',
            marginTop: 3,
            marginBottom: 3,
          }}>
            <Typography variant='body1'>
              <b>Descrição:</b> {evento.descricao}
            </Typography>
          </Box>
          <Box component="div" sx={{
            margin: 'auto',
          }}>
            <Typography variant='body1'>
              {evento.corpo}
            </Typography>
          </Box>

          <Box component='footer' sx={{
            margin: 'auto',
            marginTop: 5,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
          }}>
            <Typography variant='caption'>
              Criado em {new Date(evento.criadoEm).toLocaleDateString()} às {new Date(evento.criadoEm).toLocaleTimeString()}
            </Typography>
            <Typography variant='caption'>
              Atualizado em {new Date(evento.atualizadoEm).toLocaleDateString()} às {new Date(evento.atualizadoEm).toLocaleTimeString()}
            </Typography>
          </Box>
        </Box>
      </View>
    );
  }
}

const styles = StyleSheet.create({
  ...Platform.select({
    web: {
      textField: {
        margin: 'auto',
        resizeMode: 'resize',
        minWidth: 600,
      },
    },
    default: {
      textField: {
        margin: 'auto',
        minWidth: Dimensions.get('window').width - 25,
        resizeMode: 'stretch',
      },
    },
  }),
});
