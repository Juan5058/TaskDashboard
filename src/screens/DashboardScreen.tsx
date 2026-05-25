import React, { useEffect } from 'react';
import { View, StyleSheet, SafeAreaView, TouchableOpacity, Text, Modal, TextInput, KeyboardAvoidingView, Platform, LayoutAnimation } from 'react-native';
import { SearchBar } from '../components/SearchBar';
import { SortButton } from '../components/SortButton';
import { TaskList } from '../components/TaskList';
import { OfflineBanner } from '../components/OfflineBanner';
import { syncService } from '../services/syncService';
import { database } from '../database';
import { useTheme } from '../context/ThemeContext';

export const DashboardScreen = () => {
    const { colores } = useTheme();
    const [modalVisible, setModalVisible] = React.useState(false);
    const [newTaskTitle, setNewTaskTitle] = React.useState('');

    useEffect(() => {
        syncService.sync();
    }, []);

    const handleSaveTask = async () => {
        if (!newTaskTitle.trim()) return;
        try {
            LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
            await database.write(async () => {
                await database.get('tasks').create((t: any) => {
                    t.title = newTaskTitle.trim();
                    t.completed = false;
                    t.modifiedLocally = true;
                    t.userId = Math.floor(Math.random() * 10) + 1;
                });
            });
            setNewTaskTitle('');
            setModalVisible(false);
        } catch (e) {
            console.error('Error saving task', e);
        }
    };

    return (
        <SafeAreaView style={[styles.container, { backgroundColor: colores.fondo }]}>
            <OfflineBanner />
            <View style={styles.header}>
                <SearchBar />
                <SortButton />
            </View>
            <TaskList />

            <TouchableOpacity
                style={[styles.fab, { backgroundColor: colores.primario }]}
                activeOpacity={0.8}
                onPress={() => setModalVisible(true)}
            >
                <Text style={[styles.fabIcon, { color: colores.fondo }]}>+</Text>
            </TouchableOpacity>

            <Modal
                visible={modalVisible}
                transparent
                animationType="slide"
                onRequestClose={() => setModalVisible(false)}
            >
                <KeyboardAvoidingView
                    style={styles.modalOverlay}
                    behavior={Platform.OS === 'ios' ? 'padding' : undefined}
                >
                    <TouchableOpacity
                        style={StyleSheet.absoluteFill}
                        activeOpacity={1}
                        onPress={() => setModalVisible(false)}
                    />
                    <View style={[styles.modalSheet, { backgroundColor: colores.superficie }]}>
                        <Text style={[styles.modalTitulo, { color: colores.texto }]}>Nueva Tarea</Text>
                        <TextInput
                            style={[styles.input, {
                                backgroundColor: colores.fondo,
                                color: colores.texto,
                                borderColor: colores.borde,
                            }]}
                            placeholder="Ej. Comprar pan..."
                            placeholderTextColor={colores.textoSecundario}
                            value={newTaskTitle}
                            onChangeText={setNewTaskTitle}
                            autoFocus
                        />
                        <View style={styles.modalActions}>
                            <TouchableOpacity style={styles.btnCancelar} onPress={() => setModalVisible(false)}>
                                <Text style={[styles.btnCancelarTexto, { color: colores.textoSecundario }]}>Cancelar</Text>
                            </TouchableOpacity>
                            <TouchableOpacity style={[styles.btnGuardar, { backgroundColor: colores.primario }]} onPress={handleSaveTask}>
                                <Text style={[styles.btnGuardarTexto, { color: colores.fondo }]}>Guardar</Text>
                            </TouchableOpacity>
                        </View>
                    </View>
                </KeyboardAvoidingView>
            </Modal>
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    container: { flex: 1 },
    header: { flexDirection: 'column' },
    fab: {
        position: 'absolute', bottom: 24, right: 24,
        width: 56, height: 56, borderRadius: 28,
        justifyContent: 'center', alignItems: 'center',
        elevation: 5,
        shadowColor: '#000', shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.3, shadowRadius: 3,
    },
    fabIcon: { fontSize: 32, lineHeight: 36 },
    modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.6)', justifyContent: 'flex-end' },
    modalSheet: { borderTopLeftRadius: 20, borderTopRightRadius: 20, padding: 24 },
    modalTitulo: { fontSize: 18, fontWeight: 'bold', marginBottom: 16 },
    input: { borderRadius: 8, padding: 16, fontSize: 16, marginBottom: 20, borderWidth: 1 },
    modalActions: { flexDirection: 'row', justifyContent: 'flex-end' },
    btnCancelar: { paddingVertical: 12, paddingHorizontal: 16, marginRight: 8 },
    btnCancelarTexto: { fontSize: 16, fontWeight: '600' },
    btnGuardar: { paddingVertical: 12, paddingHorizontal: 24, borderRadius: 8 },
    btnGuardarTexto: { fontSize: 16, fontWeight: 'bold' },
});
