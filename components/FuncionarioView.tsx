import { AlergiaRegistrada, CirurgiaRegistrada, DoencaRegistrada, InfoFuncionario } from '@/constants/default';
import VaccinesIcon from '@mui/icons-material/Vaccines';
import { Box, Icon, List, ListItem, ListItemIcon, ListItemText, Typography } from '@mui/material';
import * as SplashScreen from 'expo-splash-screen';
import React from 'react';
import { View } from 'react-native';

SplashScreen.preventAutoHideAsync();

export default function FuncionarioView({ infoFuncionario }: { infoFuncionario: InfoFuncionario }) {
  return (
    <View>
      <Box sx={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
      }}>
        <Box component='div' sx={{
          margin: 'auto',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          textAlign: 'center'
        }}>
          <Typography variant='h2'>
            Informações Clínicas de { infoFuncionario.nome }!
          </Typography>
          <List>
            <ListItem>
              <ListItemIcon>
                <Icon>
                  <VaccinesIcon />
                </Icon>
              </ListItemIcon>
              <ListItemText>
                <Typography variant='button'>Sexo</Typography>
                <Typography variant='body1'>{infoFuncionario.sexo}</Typography>
              </ListItemText>
            </ListItem>

            <ListItem>
              <ListItemIcon>
                <Icon>
                  <VaccinesIcon />
                </Icon>
              </ListItemIcon>
              <ListItemText>
                <Typography variant='button'>Tipo Sanguineo</Typography>
                <Typography variant='body1'>
                  {`${infoFuncionario.cadastrosClinicos[0].tipoSanguineo.tipo} ${infoFuncionario.cadastrosClinicos[0].tipoSanguineo.fatorRh}`}
                </Typography>
              </ListItemText>
            </ListItem>

            {infoFuncionario.cadastrosClinicos[0].alergiasRegistradas.length !== 0
            && infoFuncionario.cadastrosClinicos[0].alergiasRegistradas.map((alergia: AlergiaRegistrada, idxAlergia: number) => {
              return (<>
                <ListItem>
                  <ListItemIcon>
                    <Icon>
                      <VaccinesIcon />
                    </Icon>
                  </ListItemIcon>
                  <ListItemText>
                    <Typography variant='button'>Alergia {idxAlergia}</Typography>
                    <Typography variant='body1'>{alergia.nome}</Typography>
                  </ListItemText>
                  <ListItemText sx={{
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center'
                  }}>
                    <Typography variant='body1'>Alimentos Rel. {alergia.alimentosRelacionados}</Typography>
                  </ListItemText>
                </ListItem>
              </>);
            })}

            {infoFuncionario.cadastrosClinicos[0].cirurgiasRegistradas.length !== 0
            && infoFuncionario.cadastrosClinicos[0].cirurgiasRegistradas.map((cirurgia: CirurgiaRegistrada, idxCirurgia: number) => {
              return (<>
                <ListItem>
                  <ListItemIcon>
                    <Icon>
                      <VaccinesIcon />
                    </Icon>
                  </ListItemIcon>
                  <ListItemText>
                    <Typography variant='button'>Cirurgia {idxCirurgia}</Typography>
                    <Typography variant='body1' >{cirurgia.nome}</Typography>
                  </ListItemText>
                  <ListItemText sx={{
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center'
                  }}>
                    <Typography variant='body1'>Razão: {cirurgia.razao}</Typography>
                    <Typography variant='body1'>Data: {new Date(cirurgia.dataOperacao).toLocaleDateString()}</Typography>
                  </ListItemText>
                </ListItem>
              </>);
            })}

            {infoFuncionario.cadastrosClinicos[0].doencasRegistradas.length !== 0
            && infoFuncionario.cadastrosClinicos[0].doencasRegistradas.map((doenca: DoencaRegistrada, idxDoenca: number) => {
              return (<>
                <ListItem>
                  <ListItemIcon>
                    <Icon>
                      <VaccinesIcon />
                    </Icon>
                  </ListItemIcon>
                  <ListItemText>
                    <Typography variant='button'>Doença {idxDoenca}</Typography>
                    <Typography variant='body1' >{doenca.nome}</Typography>
                  </ListItemText>
                  <ListItemText sx={{
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center'
                  }}>
                    <Typography variant='body1'>CID: {doenca.cid}</Typography>
                    <Typography variant='body1'>Conhecimento: {new Date(doenca.dataConhecimento).toLocaleDateString()}</Typography>
                  </ListItemText>
                </ListItem>
              </>);
            })}
          </List>
        </Box>
      </Box>
    </View>
  );
}