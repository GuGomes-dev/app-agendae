import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  ActivityIndicator,
  ScrollView,
  Alert
} from "react-native";
import { useState, useEffect } from "react";
import axios from "axios";
import { useNavigation } from "@react-navigation/native";
import { Picker } from '@react-native-picker/picker';

const API_INSERT = 'http://192.168.15.105:8000/api/criar-projeto';
const API_VIEW = 'http://192.168.15.105:8000/api/usuario';

const COLOR_PRIMARY = "#10A19A";
const COLOR_SECONDARY = "#3686B7";

export default function CadastroProjetoScreen() {
  const [nome, setNome] = useState('');
  const [descricao, setDescricao] = useState('');
  const [usuario_id, setUsuario_id] = useState('');
  const [loadingUsuario, setLoadingUsuario] = useState(true);
  const [loadingProjetos, setLoadingProjetos] = useState(false);
  const [error, setError] = useState(null);
  const [usuario, setUsuario] = useState([]);

  const navigation = useNavigation();

  useEffect(() => {
    axios.get(API_VIEW)
      .then((response) => {
        setUsuario(response.data);
        setLoadingUsuario(false);
      })
      .catch((err) => {
        console.error("Erro na requisição Axios:", err);
        setError('Não foi possível carregar os Usuarios.');
        setLoadingUsuario(false);
      });
  }, []);

  if (loadingUsuario) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={COLOR_SECONDARY} />
        <Text style={styles.loadingText}>Carregando...</Text>
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.center}>
        <Text style={styles.errorText}>{error}</Text>
      </View>
    );
  }

  const enviarDados = () => {
    if (!nome || !descricao || !usuario_id) {
      Alert.alert('Preencha todos os dados do formulário!')
      return
    }

    setLoadingProjetos(true)

    const dados = {
      nome: nome,
      descricao: descricao,
      usuario_id: usuario_id
    }

    axios.post(API_INSERT, dados)
      .then((response) => {
        Alert.alert('Sucesso', 'Projeto criado com sucesso!');
        setNome('');
        setDescricao('');
        setUsuario_id('');
        navigation.goBack();
      })
      .catch((err) => {
        console.error("Erro na requisição POST Axios:", err);
        Alert.alert('Erro', 'Não foi possível criar o Projeto. Verifique a conexão.');
      })
      .finally(() => {
        setLoadingProjetos(false);
      });
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>

      <TouchableOpacity onPress={() => navigation.goBack()}>
        <Text style={styles.backLink}>‹ Voltar</Text>
      </TouchableOpacity>

      <View style={styles.topBar}>
        <Text style={styles.appName}>Novo Planejamento</Text>
      </View>

      <View style={styles.form}>
        <Text style={styles.label}>Nome</Text>
        <TextInput
          style={styles.input}
          placeholder="Digite o nome do projeto..."
          value={nome}
          onChangeText={setNome}
        />

        <Text style={styles.label}>Descrição</Text>
        <TextInput
          style={styles.input}
          placeholder="Descrição do projeto..."
          value={descricao}
          onChangeText={setDescricao}
        />

        <Text style={styles.label}>Usuário</Text>
        <View style={styles.containerSelect}>
          <Picker
            style={styles.picker}
            selectedValue={usuario_id}
            onValueChange={(idUsuario) => setUsuario_id(idUsuario)}
          >
            <Picker.Item label="Selecione um usuário" value="" />

            {usuario.map((item) => (
              <Picker.Item
                key={item.id}
                label={item.nome}
                value={item.id}
              />
            ))}
          </Picker>
        </View>

        <TouchableOpacity
          style={styles.button}
          onPress={enviarDados}
          disabled={loadingProjetos}
        >
          {loadingProjetos ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={styles.buttonText}>Salvar</Text>
          )}
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F2F7F7"
  },

  content: {
    padding: 20,
    paddingBottom: 40
  },

  backLink: {
    color: COLOR_SECONDARY,
    fontSize: 16,
    fontWeight: "600",
    marginBottom: 15
  },

  topBar: {
    paddingBottom: 15,
    borderBottomWidth: 2,
    borderBottomColor: COLOR_SECONDARY,
    marginBottom: 20
  },

  appName: {
    fontSize: 24,
    fontWeight: "bold",
    color: COLOR_SECONDARY
  },

  form: {
    backgroundColor: "#fff",
    borderRadius: 16,
    padding: 20,
    shadowColor: "#000",
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2
  },

  label: {
    fontSize: 14,
    fontWeight: "600",
    color: COLOR_SECONDARY,
    marginTop: 12,
    marginBottom: 6
  },

  input: {
    backgroundColor: "#F7F8FA",
    borderWidth: 1,
    borderColor: "#D9E1EA",
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 15,
    color: "#333"
  },

  containerSelect: {
    backgroundColor: "#F7F8FA",
    borderWidth: 1,
    borderColor: "#D9E1EA",
    borderRadius: 12,
    overflow: "hidden"
  },

  picker: {
    minHeight: 55,
    justifyContent: "center"
  },

  button: {
    backgroundColor: COLOR_PRIMARY,
    marginTop: 25,
    paddingVertical: 15,
    borderRadius: 14,
    alignItems: "center"
  },

  buttonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "bold",
    textAlign: "center"
  },

  center: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center"
  },

  loadingText: {
    marginTop: 10,
    fontSize: 16,
    color: COLOR_SECONDARY
  },

  errorText: {
    color: "#D32F2F",
    fontSize: 16,
    textAlign: "center"
  },

});