import { AlergiaRegistrada, CadastroClinico, DoencaRegistrada, FuncionarioSexoEnum, TipoSanguineo, TipoSanguineoFatorRhEnum, TipoSanguineoTipoEnum, UsuarioInfo } from "@/constants/default";
import useUsuarioInfo from "@/hooks/useUsuarioInfo";
import { Box, Button, Text, TextInput } from "@react-native-material/core";
import { Picker } from '@react-native-picker/picker';
import React, { useEffect, useState } from "react";
import { StyleSheet } from "react-native";

export default function MinhasInformacoesList() {
  const { getUsuarioInfo, setUsuarioInfo, loading, error, usuarioInfoState } = useUsuarioInfo();
  const [formData, setFormData] = useState(new UsuarioInfo());
  const [atualizado, setAtualizado] = useState(false);

  // Definindo valor inciais para furmulário
  // getUsuarioInfo é chamado por useEffect dentro do hook (carregando o state)
  useEffect(() => {
    const init = async () => {
      const usuarioInfo: UsuarioInfo | undefined = await getUsuarioInfo();
      if (usuarioInfo) {
        setFormData(usuarioInfo);
        setAtualizado(true);
      }
    };
    if (!atualizado) {
      init();
    }
  }, [setFormData, getUsuarioInfo, loading]);

  const lidarSubmissao = async () => {
    const resp = await setUsuarioInfo(formData, true);
    if (!resp) {
      alert('Falha ao atualizar dados!');
      return;
    }
    alert('Dados Atualizados com Sucesso!');
  };

  const validaDataTextual = (dataTextual: string): Date => {
    const split = dataTextual.split('/');
    if (split.length !== 3) {
      return new Date();
    }
    if (split[0].length !== 2 || split[1].length !== 2 || split[2].length !== 4) {
      return new Date();
    }
    const splitInt = split.map((val: string) => (parseInt(val)));
    const retDate = new Date(splitInt[2], splitInt[1]-1, splitInt[0]);
    return retDate;
  }

  return (
    <Box style={styles.container}>
      <Box style={styles.container}>
        <Text variant="h4" style={styles.title}>
          Informações de Cadastro
        </Text>
      </Box>

      {/* 'Funcionario' */}
      <Box style={styles.container}>
        <TextInput
          variant="filled"
          placeholder="Nome do Funcionário"
          label="Nome"
          value={formData.infoFuncionario.nome}
          onChangeText={(text) => {
            let infoFuncionario = formData.infoFuncionario;
            infoFuncionario.nome = text;
            setFormData({
              ...formData,
              infoFuncionario,
            });
          }}
          autoCapitalize="none"
          editable={true}
        />
        <TextInput 
          variant="filled"
          placeholder="Senha"
          label="Senha"
          value={formData.infoFuncionario.senha}
          onChangeText={(text) => {
            let infoFuncionario = formData.infoFuncionario;
            infoFuncionario.senha = text;
            setFormData({
              ...formData,
              infoFuncionario,
            });
          }}
          secureTextEntry={true}
          editable={false}
        />
        <TextInput
          variant="filled"
          inputMode="numeric"
          placeholder="CPF do Funcionário"
          label="CPF"
          value={formData.infoFuncionario.cpf}
          onChangeText={(text) => {
            let infoFuncionario = formData.infoFuncionario;
            infoFuncionario.cpf = text;
            setFormData({
              ...formData,
              infoFuncionario,
            });
          }}
          autoCapitalize="none"
          editable={true}
        />
        <TextInput
          variant="filled"
          inputMode="numeric"
          placeholder="CTPS do Funcionário"
          label="CTPS"
          value={formData.infoFuncionario.ctps}
          onChangeText={(text) => {
            let infoFuncionario = formData.infoFuncionario;
            infoFuncionario.ctps = text;
            setFormData({
              ...formData,
              infoFuncionario,
            });
          }}
          autoCapitalize="none"
          editable={true}
        />
        <Picker
          selectedValue={formData.infoFuncionario.sexo}
          style={styles.picker}
          onValueChange={(val) => {
            let infoFuncionario = formData.infoFuncionario;
            infoFuncionario.sexo = val;
            setFormData({
              ...formData,
              infoFuncionario,
            });
          }}
        >
          <Picker.Item label="Masculino" value={FuncionarioSexoEnum.MASC} />
          <Picker.Item label="Feminino" value={FuncionarioSexoEnum.FEM} />
          <Picker.Item label="Outro" value={FuncionarioSexoEnum.OUTRO} />
        </Picker>
      </Box>

      {/* 'CadastroClinico' */}
      <Box style={styles.container}>
        {formData.infoFuncionario.cadastrosClinicos.map((cadastroClinico: CadastroClinico, indiceCadastroClinico: number) => {
          if (indiceCadastroClinico !== 0) return;
          return (
            <Box style={styles.container}>
              <TextInput
                variant="filled"
                inputMode="numeric"
                placeholder="Número Emergência"
                label="Núm. Emergência"
                value={cadastroClinico.numeroEmergencia}
                onChangeText={(text) => {
                  let infoFuncionario = formData.infoFuncionario;
                  infoFuncionario.cadastrosClinicos[indiceCadastroClinico].numeroEmergencia = text;
                  setFormData({
                    ...formData,
                    infoFuncionario,
                  });
                }}
                autoCapitalize="none"
                editable={true}
              />
              <Box style={styles.container}>
                <Text variant="caption">Doenças</Text>
                {cadastroClinico.doencasRegistradas.map((doencaRegistrada: DoencaRegistrada, indiceDoencaRegistrada: number) => {
                  return (
                    <Box style={styles.container} id={doencaRegistrada.id.toString()}>
                      <TextInput
                        variant="filled"
                        placeholder="Nome Doença"
                        label="Nome Doença"
                        value={doencaRegistrada.nome}
                        onChangeText={(text) => {
                          let infoFuncionario = formData.infoFuncionario;
                          infoFuncionario.cadastrosClinicos[indiceCadastroClinico].doencasRegistradas[indiceDoencaRegistrada].nome = text;
                          setFormData({
                            ...formData,
                            infoFuncionario,
                          });
                        }}
                        autoCapitalize="none"
                        editable={true}
                      />
                      <TextInput
                        variant="filled"
                        placeholder="Código CID"
                        label="CID"
                        value={doencaRegistrada.cid}
                        onChangeText={(text) => {
                          let infoFuncionario = formData.infoFuncionario;
                          infoFuncionario.cadastrosClinicos[indiceCadastroClinico].doencasRegistradas[indiceDoencaRegistrada].cid = text;
                          setFormData({
                            ...formData,
                            infoFuncionario,
                          });
                        }}
                        autoCapitalize="none"
                        editable={true}
                      />
                      <TextInput
                        variant="filled"
                        placeholder="Data Conhecimento"
                        label="Data de Conhecimento (DD/MM/AAAA)"
                        value={doencaRegistrada.dataConhecimento.toLocaleString('pt-br')}
                        onChangeText={(text) => {
                          let infoFuncionario = formData.infoFuncionario;
                          infoFuncionario.cadastrosClinicos[indiceCadastroClinico].doencasRegistradas[indiceDoencaRegistrada].dataConhecimento = validaDataTextual(text);
                          setFormData({
                            ...formData,
                            infoFuncionario,
                          });
                        }}
                        autoCapitalize="none"
                        editable={true}
                      />
                    </Box>
                  );
                })}
              </Box>
              <Box style={styles.container}>
                <Text variant="caption">Alergias</Text>
                {cadastroClinico.alergiasRegistradas.map((alergiaRegistrada: AlergiaRegistrada, indiceAlergiaRegistrada: number) => {
                  return (
                    <Box style={styles.container} id={alergiaRegistrada.id.toString()}>
                      <TextInput
                        variant="filled"
                        placeholder="Nome Alergia"
                        label="Nome Alergia"
                        value={alergiaRegistrada.nome}
                        onChangeText={(text) => {
                          let infoFuncionario = formData.infoFuncionario;
                          infoFuncionario.cadastrosClinicos[indiceCadastroClinico].alergiasRegistradas[indiceAlergiaRegistrada].nome = text;
                          setFormData({
                            ...formData,
                            infoFuncionario,
                          });
                        }}
                        autoCapitalize="none"
                        editable={true}
                      />
                      <TextInput
                        variant="filled"
                        placeholder="Alimentos Relacionados"
                        label="Alimentos Relacionados"
                        value={alergiaRegistrada.alimentosRelacionados}
                        onChangeText={(text) => {
                          let infoFuncionario = formData.infoFuncionario;
                          infoFuncionario.cadastrosClinicos[indiceCadastroClinico].alergiasRegistradas[indiceAlergiaRegistrada].alimentosRelacionados = text;
                          setFormData({
                            ...formData,
                            infoFuncionario,
                          });
                        }}
                        autoCapitalize="none"
                        editable={true}
                      />
                    </Box>
                  );
                })}
              </Box>
              <Box style={styles.container}>
                <Text variant="caption">Tipo Sanguineo</Text>
                {cadastroClinico.tiposSanguineos.map((tipoSanguineo: TipoSanguineo, indiceTipoSanguineo: number) => {
                  return (
                    <Box style={styles.container} id={tipoSanguineo.id.toString()}>
                      <Picker
                        selectedValue={tipoSanguineo.tipo}
                        style={styles.picker}
                        onValueChange={(val: TipoSanguineoTipoEnum) => {
                          let infoFuncionario = formData.infoFuncionario;
                          infoFuncionario.cadastrosClinicos[indiceCadastroClinico].tiposSanguineos[indiceTipoSanguineo].tipo = val;
                          setFormData({
                            ...formData,
                            infoFuncionario,
                          });
                        }}
                      >
                        <Picker.Item label="A" value={TipoSanguineoTipoEnum.A} />
                        <Picker.Item label="B" value={TipoSanguineoTipoEnum.B} />
                        <Picker.Item label="AB" value={TipoSanguineoTipoEnum.AB} />
                        <Picker.Item label="O" value={TipoSanguineoTipoEnum.O} />
                      </Picker>
                      <Picker
                        selectedValue={tipoSanguineo.fatorRh}
                        style={styles.picker}
                        onValueChange={(val: TipoSanguineoFatorRhEnum) => {
                          let infoFuncionario = formData.infoFuncionario;
                          infoFuncionario.cadastrosClinicos[indiceCadastroClinico].tiposSanguineos[indiceTipoSanguineo].fatorRh = val;
                          setFormData({
                            ...formData,
                            infoFuncionario,
                          });
                        }}
                      >
                        <Picker.Item label="Positivo" value={TipoSanguineoFatorRhEnum.NEG} />
                        <Picker.Item label="Negativo" value={TipoSanguineoFatorRhEnum.POS} />
                      </Picker>
                    </Box>
                  );
                })}
              </Box>
            </Box>
          );
        })}
      </Box>
    
      <Box style={styles.container}>
        <Button style={styles.button} variant="outlined" title={loading ? "Consultando dados..." : "Atualizar"} onPress={lidarSubmissao} disabled={loading} />
      </Box>
      {error && <Text style={styles.error}>{error}</Text>}
      <Box style={styles.container}>
        {usuarioInfoState && <Text style={{margin: 'auto', paddingTop: 50}}>Resposta: {JSON.stringify(usuarioInfoState)}</Text>}
      </Box>
    </Box>
  );

}

const styles = StyleSheet.create({
  container: {
    margin: 'auto',
  },
  containerInput: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 10,
  },
  switch: {
    marginLeft: 10,
  },
  title: {
    textAlign: 'center',
  },
  error: {
    padding: 25, 
    textAlign: 'center', 
    color: 'red',
  },
  picker: {
    height: 50,
    width: 200,
  },
  button: {
    marginTop: 10,
  },
});