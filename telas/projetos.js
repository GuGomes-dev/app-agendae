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

export default function ProjetosScreen() {
  const [projetos, setProjetos] = useState([]);
  const [selectedProjeto, setSelectedProjeto] = useState(null);
  const [modalVisible, setModalVisible] = useState(false);

  // Estados de Edição
  const [isEditing, setIsEditing] = useState(false);
  const [nomeEdit, setNomeEdit] = useState('');
  const [descricaoEdit, setDescricaoEdit] = useState('');

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const navigation = useNavigation();

  const fetchProjetos = () => {
    setLoading(true);
    setError(null);
    axios.get(`${API_BASE}/projeto`)
      .then((response) => {
        setProjetos(response.data);
        setLoading(false);
      })
      .catch((err) => {
        console.error("Erro na requisição Axios:", err);
        setError('Não foi possível carregar os projetos.');
        setLoading(false);
      });
  };

  useFocusEffect(
    useCallback(() => {
      fetchProjetos();
    }, [])
  );

  const handleSelectProjeto = (projeto) => {
    setSelectedProjeto(projeto);
    setNomeEdit(projeto.nome);
    setDescricaoEdit(projeto.descricao);
    setIsEditing(false);
    setModalVisible(true);
  };

  const handleUpdate = () => {
    if (!nomeEdit.trim()) {
      Alert.alert("Erro", "O nome do projeto é obrigatório.");
      return;
    }

    axios.put(`${API_BASE}/atualizar-projeto/${selectedProjeto.id}`, {
      nome: nomeEdit,
      descricao: descricaoEdit
    })
      .then(() => {
        setModalVisible(false);
        fetchProjetos();
      })
      .catch((err) => {
        console.error("Erro ao atualizar projeto:", err);
        Alert.alert("Erro", "Não foi possível atualizar o projeto.");
      });
  };

  const handleDelete = () => {
    Alert.alert(
      "Confirmar Exclusão",
      `Deseja realmente excluir "${selectedProjeto?.nome}"?`,
      [
        { text: "Cancelar", style: "cancel" },
        {
          text: "Excluir",
          style: "destructive",
          onPress: () => {
            axios.delete(`${API_BASE}/excluir-projeto/${selectedProjeto.id}`)
              .then(() => {
                setModalVisible(false);
                fetchProjetos();
              })
              .catch((err) => {
                console.error("Erro ao excluir projeto:", err);
                Alert.alert("Erro", "Não foi possível excluir o projeto.");
              });
          }
        }
      ]
    );
  };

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
        data={projetos}
        keyExtractor={(item) => String(item.id)}
        contentContainerStyle={styles.listContent}
        ListHeaderComponent={
          <View style={styles.topBar}>
            <Text style={styles.appName}>Planejamentos</Text>
          </View>
        }
        renderItem={({ item }) => (
          <TouchableOpacity
            style={styles.row}
            onPress={() => handleSelectProjeto(item)}
          >
            <Text style={styles.rowTitle}>{item.nome}</Text>
            <Text style={styles.rowSubtitle}>{item.descricao}</Text>
          </TouchableOpacity>
        )}
        ListEmptyComponent={
          <Text style={styles.emptyText}>Nenhum projeto cadastrado.</Text>
        }
      />

      <TouchableOpacity
        style={styles.fab}
        onPress={() => navigation.navigate("CadastroProjeto")}
      >
        <Text style={styles.fabIcon}>+</Text>
      </TouchableOpacity>

      <Modal visible={modalVisible} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={styles.modalSheet}>
            <View style={styles.modalHandle} />

            {isEditing ? (
              <View>
                <Text style={styles.modalTitle}>Editar Projeto</Text>

                <Text style={styles.modalLabel}>Nome</Text>
                <TextInput 
                  style={styles.input} 
                  value={nomeEdit} 
                  onChangeText={setNomeEdit} 
                />

                <Text style={styles.modalLabel}>Descrição</Text>
                <TextInput 
                  style={styles.input} 
                  value={descricaoEdit} 
                  onChangeText={setDescricaoEdit} 
                  multiline 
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
                <Text style={styles.modalTitle}>{selectedProjeto?.nome}</Text>

                <Text style={styles.modalLabel}>Descrição</Text>
                <Text style={styles.modalText}>{selectedProjeto?.descricao}</Text>

                <Text style={styles.modalLabel}>Usuário Vinculado</Text>
                <Text style={styles.modalText}>{selectedProjeto?.usuario_nome}</Text>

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
    backgroundColor: "#fff", 
    borderRadius: 16, 
    padding: 16, 
    marginBottom: 10, 
    elevation: 2 
  },
  rowTitle: { 
    fontSize: 16, 
    fontWeight: "600", 
    color: "#333" 
  },
  rowSubtitle: { 
    fontSize: 13, 
    color: COLOR_SECONDARY, 
    marginTop: 3 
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