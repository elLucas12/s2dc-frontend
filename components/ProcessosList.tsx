import { CadastroClinico, ProcAceite, TipoUsuarioEnum } from "@/constants/default";
import useUsuarioInfo from "@/hooks/useUsuarioInfo";
import ArchiveIcon from "@mui/icons-material/Archive";
import {
  Box,
  Icon,
  List,
  ListItem,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Typography
} from "@mui/material";
import { useRouter } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import React, { useCallback, useLayoutEffect, useState } from "react";
import { View } from "react-native";

SplashScreen.preventAutoHideAsync();

export default function ProcessosList() {
  const [carregado, setCarregado] = useState(false);
  const router = useRouter();
  const { getUsuarioInfo, setUsuarioInfo, loading, error, usuarioInfoState } = useUsuarioInfo();

  useLayoutEffect(() => {
    const init = async () => {
      try {
        await getUsuarioInfo();
      } catch (error) {
        console.warn(error);
      } finally {
        setCarregado(true);
      }
    };
    if (!carregado) init();
  }, []);

  const onLayoutRootView = useCallback(async () => {
    if (carregado && !loading) {
      await SplashScreen.hideAsync();
    }
  }, []);

  return(
    <View onLayout={onLayoutRootView}>
      <Box sx={{
        margin: 'auto',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        paddingTop: 5
      }}>
        <Typography variant="h4">Lista de Processos</Typography>
        <Box component="div" sx={{
          margin: 'auto'
        }}>
          {(usuarioInfoState.tipoUsuario === TipoUsuarioEnum.FUNCIONARIO 
            ? usuarioInfoState.infoFuncionario.cadastrosClinicos.length === 0
            : usuarioInfoState.infoUsuarioAdministrativo.procsAceite.length === 0)
          && <>
            <Typography variant="h6" sx={{
              color: 'blue',
            }}>
              Não existem processos disponíveis!
            </Typography>
          </>}
          <List>
            {usuarioInfoState.tipoUsuario === TipoUsuarioEnum.FUNCIONARIO
              ? usuarioInfoState.infoFuncionario.cadastrosClinicos.map((cadastroClinico: CadastroClinico, indiceCadastroClinico: number) => {
                return(
                  <ListItem
                    key={indiceCadastroClinico + 1}
                    sx={{
                      display: 'flex',
                      mb: '15px',
                    }}
                  >
                    <ListItemButton
                      onClick={(e) => {
                        e.preventDefault();
                        router.push({
                          pathname: '/(tabs)/processos/[procAceiteId]',
                          params: {
                            procAceiteId: Number(cadastroClinico.procAceite.id),
                          }
                        });
                      }}
                    >
                      <ListItemIcon>
                        <Icon>
                          <ArchiveIcon />
                        </Icon>
                      </ListItemIcon>
                      <ListItemText
                        primary={
                          <Typography variant="caption">
                            Processo Aceite de {usuarioInfoState.infoFuncionario.nome}
                          </Typography>
                        }
                        secondary={"id " + cadastroClinico.procAceite.id?.toString()}
                      />
                    </ListItemButton>
                  </ListItem>
                );
              })
              : usuarioInfoState.infoUsuarioAdministrativo.procsAceite.map((procAceite: ProcAceite, indiceProcAceite: number) => {
                return (
                  <ListItem
                    key={indiceProcAceite + 1}
                    sx={{
                      display: 'flex',
                      mb: '15px',
                    }}
                  >
                    <ListItemButton
                      onClick={(e) => {
                        e.preventDefault();
                        router.push({
                          pathname: '/(tabs)/processos/[procAceiteId]',
                          params: {
                            procAceiteId: Number(procAceite.id),
                          }
                        });
                      }}
                    >
                      <ListItemIcon>
                        <Icon>
                          <ArchiveIcon />
                        </Icon>
                      </ListItemIcon>
                      <ListItemText
                        primary={
                          <Typography variant="caption">
                            Processo ID {procAceite.id}
                          </Typography>
                        }
                        secondary={new Date(procAceite.atualizadoEm).toLocaleDateString()}
                      />
                    </ListItemButton>
                  </ListItem>
                );
              })
            }
          </List>
        </Box>
      </Box>
    </View>
  );
}