import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  FlatList,
  ActivityIndicator,
  SafeAreaView,
  Modal,
  TextInput,
  Alert
} from "react-native";
import React, { useState, useCallback } from 'react';
import { useNavigation, useFocusEffect } from "@react-navigation/native";
import axios from "axios";

const API_BASE = "http://192.168.15.16:8000/api";

const COLOR_PRIMARY = "#10A19A";
const COLOR_SECONDARY = "#3686B7";
const COLOR_DANGER = "#D32F2F";

export default function HomeScreen() {
  const [tarefas, setTarefas] = useState([]);
  const [selectedTask, setSelectedTask] = useState(null);
  const [modalVisible, setModalVisible] = useState(false);

  // Estados de Edição
  const [isEditing, setIsEditing] = useState(false);
  const [tituloEdit, setTituloEdit] = useState('');
  const [descricaoEdit, setDescricaoEdit] = useState('');
  const [statusEdit, setStatusEdit] = useState('');

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const navigation = useNavigation();

  const fetchTarefas = () => {
    setLoading(true);
    setError(null);
    axios.get(`${API_BASE}/tarefa`)
      .then((response) => {
        setTarefas(response.data);
        setLoading(false);
      })
      .catch((err) => {
        console.error("Erro na requisição Axios:", err);
        setError('Não foi possível carregar as Tarefas.');
        setLoading(false);
      });
  };

  useFocusEffect(
    useCallback(() => {
      fetchTarefas();
    }, [])
  );

  const handleSelectTask = (task) => {
    setSelectedTask(task);
    setTituloEdit(task.titulo);
    setDescricaoEdit(task.descricao);
    setStatusEdit(task.status);
    setIsEditing(false);
    setModalVisible(true);
  };

  const handleUpdate = () => {
    if (!tituloEdit.trim()) {
      Alert.alert("Erro", "O título é obrigatório.");
      return;
    }

    axios.put(`${API_BASE}/atualizar-tarefa/${selectedTask.id}`, {
      titulo: tituloEdit,
      descricao: descricaoEdit,
      status: statusEdit
    })
      .then(() => {
        setModalVisible(false);
        fetchTarefas();
      })
      .catch((err) => {
        console.error("Erro ao atualizar tarefa:", err);
        Alert.alert("Erro", "Não foi possível atualizar a tarefa.");
      });
  };

  const handleDelete = () => {
    Alert.alert(
      "Confirmar Exclusão",
      `Deseja realmente excluir a tarefa "${selectedTask?.titulo}"?`,
      [
        { text: "Cancelar", style: "cancel" },
        {
          text: "Excluir",
          style: "destructive",
          onPress: () => {
            axios.delete(`${API_BASE}/excluir-tarefa/${selectedTask.id}`)
              .then(() => {
                setModalVisible(false);
                fetchTarefas();
              })
              .catch((err) => {
                console.error("Erro ao excluir tarefa:", err);
                Alert.alert("Erro", "Não foi possível excluir a tarefa.");
              });
          }
        }
      ]
    );
  };

  const getStatusColor = (status) =>
    status === "Concluída" ? COLOR_PRIMARY : COLOR_SECONDARY;

  if (loading) {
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

  return (
    <SafeAreaView style={styles.container}>
      <FlatList
        data={tarefas}
        keyExtractor={(item) => String(item.id)}
        contentContainerStyle={styles.listContent}
        ListHeaderComponent={
          <View style={styles.topBar}>
            <Text style={styles.appName}>Minhas Tarefas</Text>
          </View>
        }
        renderItem={({ item }) => (
          <TouchableOpacity
            style={styles.row}
            onPress={() => handleSelectTask(item)}
          >
            <View style={styles.rowText}>
              <Text style={styles.rowTitle}>{item.titulo}</Text>
              <Text style={[styles.rowStatus, { color: getStatusColor(item.status) }]}>
                {item.status}
              </Text>
            </View>
          </TouchableOpacity>
        )}
        ListEmptyComponent={
          <Text style={styles.emptyText}>Nenhuma tarefa por aqui.</Text>
        }
      />

      <TouchableOpacity
        style={styles.fab}
        onPress={() => navigation.navigate("CadastroTarefa")}
      >
        <Text style={styles.fabIcon}>+</Text>
      </TouchableOpacity>

      <Modal visible={modalVisible} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={styles.modalSheet}>
            <View style={styles.modalHandle} />

            {isEditing ? (
              <View>
                <Text style={styles.modalTitle}>Editar Tarefa</Text>

                <Text style={styles.modalLabel}>Título</Text>
                <TextInput 
                  style={styles.input} 
                  value={tituloEdit} 
                  onChangeText={setTituloEdit} 
                />

                <Text style={styles.modalLabel}>Descrição</Text>
                <TextInput 
                  style={styles.input} 
                  value={descricaoEdit} 
                  onChangeText={setDescricaoEdit} 
                  multiline 
                />

                <Text style={styles.modalLabel}>Status (ex: Pendente, Concluída)</Text>
                <TextInput 
                  style={styles.input} 
                  value={statusEdit} 
                  onChangeText={setStatusEdit} 
                />

                <View style={styles.actionsRow}>
                  <TouchableOpacity 
                    style={[styles.button, styles.cancelButton]} 
                    onPress={() => setIsEditing(false)}
                  >
                    <Text style={styles.cancelButtonText}>Cancelar</Text>
                  </TouchableOpacity>
                  
                  <TouchableOpacity 
                    style={[styles.button, styles.saveButton]} 
                    onPress={handleUpdate}
                  >
                    <Text style={styles.buttonText}>Salvar</Text>
                  </TouchableOpacity>
                </View>
              </View>
            ) : (
              <View>
                <Text style={styles.modalTitle}>{selectedTask?.titulo}</Text>
                
                <Text style={[styles.modalStatus, { backgroundColor: getStatusColor(selectedTask?.status) }]}>
                  {selectedTask?.status}
                </Text>

                <Text style={styles.modalLabel}>Descrição</Text>
                <Text style={styles.modalText}>{selectedTask?.descricao}</Text>

                <Text style={styles.modalLabel}>Projeto</Text>
                <Text style={styles.modalText}>{selectedTask?.projeto_nome}</Text>

                <Text style={styles.modalLabel}>Data final</Text>
                <Text style={styles.modalText}>{selectedTask?.data_fim}</Text>

                <View style={styles.actionsRow}>
                  <TouchableOpacity 
                    style={[styles.button, styles.editButton]} 
                    onPress={() => setIsEditing(true)}
                  >
                    <Text style={styles.buttonText}>Editar</Text>
                  </TouchableOpacity>
                  
                  <TouchableOpacity 
                    style={[styles.button, styles.deleteButton]} 
                    onPress={handleDelete}
                  >
                    <Text style={styles.buttonText}>Excluir</Text>
                  </TouchableOpacity>
                </View>

                <TouchableOpacity 
                  style={styles.closeButton} 
                  onPress={() => setModalVisible(false)}
                >
                  <Text style={styles.closeButtonText}>Fechar</Text>
                </TouchableOpacity>
              </View>
            )}
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { 
    flex: 1, 
    backgroundColor: "#F2F7F7" 
  },
  listContent: { 
    paddingHorizontal: 20, 
    paddingBottom: 100 
  },
  topBar: { 
    paddingTop: 20, 
    paddingBottom: 15, 
    borderBottomWidth: 2, 
    borderBottomColor: COLOR_SECONDARY, 
    marginBottom: 15 
  },
  appName: { 
    fontSize: 24, 
    fontWeight: "bold", 
    color: COLOR_SECONDARY 
  },
  row: { 
    flexDirection: "row", 
    alignItems: "center", 
    backgroundColor: "#fff", 
    borderRadius: 16, 
    padding: 14, 
    marginBottom: 10, 
    elevation: 2 
  },
  rowText: { 
    flex: 1 
  },
  rowTitle: { 
    fontSize: 16, 
    fontWeight: "600", 
    color: "#333" 
  },
  rowStatus: { 
    fontSize: 13, 
    marginTop: 3, 
    fontWeight: "500" 
  },
  emptyText: { 
    textAlign: "center", 
    marginTop: 40, 
    color: "#999" 
  },
  fab: { 
    position: "absolute", 
    right: 24, 
    bottom: 30, 
    width: 58, 
    height: 58, 
    borderRadius: 29, 
    backgroundColor: COLOR_PRIMARY, 
    justifyContent: "center", 
    alignItems: "center", 
    elevation: 5 
  },
  fabIcon: { 
    color: "#fff", 
    fontSize: 30, 
    fontWeight: "bold", 
    marginTop: -2 
  },
  modalOverlay: { 
    flex: 1, 
    backgroundColor: "rgba(0,0,0,0.4)", 
    justifyContent: "flex-end" 
  },
  modalSheet: { 
    backgroundColor: "#fff", 
    borderTopLeftRadius: 24, 
    borderTopRightRadius: 24, 
    padding: 24, 
    paddingBottom: 35 
  },
  modalHandle: { 
    width: 40, 
    height: 5, 
    borderRadius: 3, 
    backgroundColor: "#ddd", 
    alignSelf: "center", 
    marginBottom: 15 
  },
  modalTitle: { 
    fontSize: 20, 
    fontWeight: "bold", 
    color: COLOR_SECONDARY, 
    marginBottom: 8 
  },
  modalStatus: { 
    alignSelf: "flex-start", 
    color: "#fff", 
    fontWeight: "bold", 
    fontSize: 12, 
    paddingHorizontal: 10, 
    paddingVertical: 4, 
    borderRadius: 8, 
    marginBottom: 15 
  },
  modalLabel: { 
    fontSize: 12, 
    color: "#999", 
    marginTop: 10 
  },
  modalText: { 
    fontSize: 15, 
    color: "#333", 
    marginTop: 2 
  },
  input: { 
    backgroundColor: "#F2F7F7", 
    borderRadius: 8, 
    padding: 10, 
    marginTop: 5, 
    fontSize: 15, 
    borderWidth: 1, 
    borderColor: "#E0E0E0" 
  },
  actionsRow: { 
    flexDirection: "row", 
    justifyContent: "space-between", 
    marginTop: 20, 
    gap: 10 
  },
  button: { 
    flex: 1, 
    padding: 12, 
    borderRadius: 10, 
    alignItems: "center" 
  },
  editButton: { 
    backgroundColor: COLOR_SECONDARY 
  },
  deleteButton: { 
    backgroundColor: COLOR_DANGER 
  },
  saveButton: { 
    backgroundColor: COLOR_PRIMARY 
  },
  cancelButton: { 
    backgroundColor: "#E0E0E0" 
  },
  buttonText: { 
    color: "#fff", 
    fontWeight: "bold", 
    fontSize: 14 
  },
  cancelButtonText: { 
    color: "#333", 
    fontWeight: "bold", 
    fontSize: 14 
  },
  closeButton: { 
    backgroundColor: "#EEE", 
    padding: 12, 
    borderRadius: 10, 
    alignItems: "center", 
    marginTop: 12 
  },
  closeButtonText: { 
    color: "#555", 
    fontWeight: "bold", 
    fontSize: 14 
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
    color: COLOR_DANGER, 
    fontSize: 16, 
    textAlign: "center" 
  }
});