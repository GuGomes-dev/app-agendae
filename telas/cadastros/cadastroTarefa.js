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

const API_INSERT = 'http://192.168.15.105:8000/api/criar-tarefa';
const API_VIEW = 'http://192.168.15.105:8000/api/projeto';

const COLOR_PRIMARY = "#10A19A";
const COLOR_SECONDARY = "#3686B7";

export default function CadastroTarefaScreen() {
  const [titulo, setTitulo] = useState('');
  const [descricao, setDescricao] = useState('');
  const [dataFinal, setDataFinal] = useState('');
  const [projeto_id, setProjeto_id] = useState('');
  const [loadingProjetos, setLoadingProjetos] = useState(true);
  const [loadingTarefas, setLoadingTarefas] = useState(false);
  const [error, setError] = useState(null);
  const [projetos, setProjetos] = useState([]);

  const navigation = useNavigation();

  useEffect(() => {
    axios.get(API_VIEW)
      .then((response) => {
        setProjetos(response.data);
        setLoadingProjetos(false);
      })
      .catch((err) => {
        console.error("Erro na requisição Axios:", err);
        setError('Não foi possível carregar os Projetos.');
        setLoadingProjetos(false);
      });
  }, []);

  if (loadingProjetos) {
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

  const formatarDataTempoReal = (text) => {
    let digitos = text.replace(/\D/g, '').substring(0, 8);

    let resultado = '';

    if (digitos.length > 0) {
      resultado = digitos.substring(0, 2);
    }

    if (digitos.length >= 3) {
      resultado = resultado + '-' + digitos.substring(2, 4);
    }

    if (digitos.length >= 5) {
      resultado = resultado + '-' + digitos.substring(4, 8);
    }

    return resultado;
  };

  const converterData = (data) => {
    const [dia, mes, ano] = data.split('-')
    return `${ano}-${mes}-${dia}`
  }

  const enviarDados = () => {
    if (!titulo || !descricao || !dataFinal || !projeto_id) {
      Alert.alert('Preencha todos os dados do formulário!')
      return
    }

    setLoadingTarefas(true)

    const dados = {
      titulo: titulo,
      descricao: descricao,
      dataFinal: converterData(dataFinal),
      projeto_id: projeto_id
    }

    axios.post(API_INSERT, dados)
      .then((response) => {
        Alert.alert('Sucesso', 'Tarefa criada com sucesso!');
        setTitulo('');
        setDescricao('');
        setDataFinal('');
        setProjeto_id('');
        navigation.goBack();
      })
      .catch((err) => {
        console.error("Erro na requisição POST Axios:", err);
        Alert.alert('Erro', 'Não foi possível criar a Tarefa. Verifique a conexão.');
      })
      .finally(() => {
        setLoadingTarefas(false);
      });
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>

      <TouchableOpacity onPress={() => navigation.goBack()}>
        <Text style={styles.backLink}>‹ Voltar</Text>
      </TouchableOpacity>

      <View style={styles.topBar}>
        <Text style={styles.appName}>Nova Tarefa</Text>
      </View>

      <View style={styles.form}>
        <Text style={styles.label}>Título</Text>
        <TextInput
          style={styles.input}
          placeholder="Digite o título da tarefa..."
          value={titulo}
          onChangeText={setTitulo}
        />

        <Text style={styles.label}>Descrição</Text>
        <TextInput
          style={styles.input}
          placeholder="Descrição da tarefa..."
          value={descricao}
          onChangeText={setDescricao}
        />

        <Text style={styles.label}>Data limite</Text>
        <TextInput
          style={styles.input}
          placeholder="DD-MM-AAAA"
          maxLength={10}
          keyboardType="numeric"
          value={dataFinal}
          onChangeText={(text) => setDataFinal(formatarDataTempoReal(text))}
        />

        <Text style={styles.label}>Projeto</Text>
        <View style={styles.containerSelect}>
          <Picker
            style={styles.picker}
            selectedValue={projeto_id}
            onValueChange={(idProjeto) => setProjeto_id(idProjeto)}
          >
            <Picker.Item label="Selecione um projeto" value="" />

            {projetos.map((projeto) => (
              <Picker.Item
                key={projeto.id}
                label={projeto.nome}
                value={projeto.id}
              />
            ))}
          </Picker>
        </View>

        <TouchableOpacity
          style={styles.button}
          onPress={enviarDados}
          disabled={loadingTarefas}
        >
          {loadingTarefas ? (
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