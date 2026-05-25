import React, { useEffect, useState } from 'react';
import {
    View, Text, StyleSheet, ScrollView, TouchableOpacity, Image,
    Modal, Alert, PermissionsAndroid, Platform, ActivityIndicator,
    Vibration, TextInput,
} from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { launchCamera, launchImageLibrary, ImagePickerResponse } from 'react-native-image-picker';
import { RootStackParamList } from '../../App';
import { database } from '../database';
import Task from '../database/models/Task';
import { useTheme } from '../context/ThemeContext';

type Props = NativeStackScreenProps<RootStackParamList, 'TaskDetail'>;

const requestCameraPermission = async (): Promise<boolean> => {
    if (Platform.OS !== 'android') return true;
    try {
        const granted = await PermissionsAndroid.request(PermissionsAndroid.PERMISSIONS.CAMERA, {
            title: 'Permiso de cámara',
            message: 'La app necesita acceso a tu cámara para adjuntar fotos a las tareas.',
            buttonPositive: 'Permitir', buttonNegative: 'Cancelar',
        });
        return granted === PermissionsAndroid.RESULTS.GRANTED;
    } catch { return false; }
};

const requestGalleryPermission = async (): Promise<boolean> => {
    if (Platform.OS !== 'android') return true;
    try {
        const permission = Number(Platform.Version) >= 33
            ? PermissionsAndroid.PERMISSIONS.READ_MEDIA_IMAGES
            : PermissionsAndroid.PERMISSIONS.READ_EXTERNAL_STORAGE;
        const granted = await PermissionsAndroid.request(permission, {
            title: 'Permiso de galería',
            message: 'La app necesita acceso a tu galería para adjuntar fotos.',
            buttonPositive: 'Permitir', buttonNegative: 'Cancelar',
        });
        return granted === PermissionsAndroid.RESULTS.GRANTED;
    } catch { return false; }
};

const NotasEditor = ({ task }: { task: Task }) => {
    const { colores } = useTheme();
    const [notas, setNotas] = useState(task.notes ?? '');


    const guardarNotas = async (texto: string) => {
        try {
            await task.collection.database.write(async () => {
                await task.update(t => { t.notes = texto; t.modifiedLocally = true; });
            });
        } catch (e) { console.error('Error al guardar notas', e); }
    };

    return (
        <View style={{ marginBottom: 24 }}>
            <Text style={{ color: colores.textoSecundario, fontSize: 12, letterSpacing: 0.8, textTransform: 'uppercase', marginBottom: 8 }}>
                📝  Notas
            </Text>
            <TextInput
                style={{
                    backgroundColor: colores.superficie, color: colores.texto,
                    borderRadius: 10, padding: 14, fontSize: 15, minHeight: 120,
                    borderWidth: 1, borderColor: colores.borde, lineHeight: 22, textAlignVertical: 'top',
                }}
                value={notas}
onChangeText={(texto) => {
    setNotas(texto);
    guardarNotas(texto);
}}
placeholder="Escribe notas, descripción o pasos aquí..."
placeholderTextColor={colores.textoSecundario}
multiline
            />
        </View>
    );
};

export const TaskDetailScreen = ({ route }: Props) => {
    const { taskId } = route.params;
    const { colores } = useTheme();
    const [task, setTask] = useState<Task | null>(null);
    const [loading, setLoading] = useState(true);
    const [modalVisible, setModalVisible] = useState(false);
    const [toggling, setToggling] = useState(false);

    useEffect(() => {
        const subscription = database.get<Task>('tasks').findAndObserve(taskId).subscribe({
            next: (t) => { setTask(t); setLoading(false); },
            error: (err) => { console.error('[TaskDetail] Error:', err); setLoading(false); },
        });
        return () => subscription.unsubscribe();
    }, [taskId]);

    const toggleCompleted = async () => {
        if (!task || toggling) return;
        setToggling(true);
        Vibration.vibrate(50);
        try {
            await task.collection.database.write(async () => {
                await task.update(t => { t.completed = !t.completed; t.modifiedLocally = true; });
            });
        } catch (e) { Alert.alert('Error', 'No se pudo actualizar la tarea.'); }
        finally { setToggling(false); }
    };

    const guardarFoto = async (uri: string) => {
        if (!task) return;
        if (uri) Vibration.vibrate(50);
        try {
            await task.collection.database.write(async () => {
                await task.update(t => { t.attachmentUri = uri; if (uri) t.modifiedLocally = true; });
            });
        } catch (e) { console.error('[TaskDetail] Error al guardar foto', e); }
    };

    const handlePickerResponse = (response: ImagePickerResponse) => {
        if (response.didCancel) return;
        if (response.errorCode) { Alert.alert('Error', response.errorMessage ?? 'No se pudo obtener la foto'); return; }
        const uri = response.assets?.[0]?.uri;
        if (uri) guardarFoto(uri);
    };

    const abrirCamara = async () => {
        setModalVisible(false);
        if (!await requestCameraPermission()) { Alert.alert('Permiso denegado', 'Activa la Cámara en Ajustes.'); return; }
        launchCamera({ mediaType: 'photo', saveToPhotos: false, quality: 0.85 }, handlePickerResponse);
    };

    const abrirGaleria = async () => {
        setModalVisible(false);
        if (!await requestGalleryPermission()) { Alert.alert('Permiso denegado', 'Activa el Almacenamiento en Ajustes.'); return; }
        launchImageLibrary({ mediaType: 'photo', quality: 0.85, selectionLimit: 1 }, handlePickerResponse);
    };

    if (loading) return <View style={[styles.centrado, { backgroundColor: colores.fondo }]}><ActivityIndicator size="large" color={colores.primario} /></View>;
    if (!task) return <View style={[styles.centrado, { backgroundColor: colores.fondo }]}><Text style={{ color: colores.textoSecundario, fontSize: 16 }}>Tarea no encontrada.</Text></View>;

    const estadoColor = task.completed ? colores.completado : colores.pendiente;

    return (
        <>
            <ScrollView style={[styles.container, { backgroundColor: colores.fondo }]} contentContainerStyle={styles.contenido} showsVerticalScrollIndicator={false}>
                <View style={[styles.badge, { backgroundColor: estadoColor + '22', borderColor: estadoColor }]}>
                    <Text style={[styles.badgeTexto, { color: estadoColor }]}>{task.completed ? '✓  Completada' : '⏳  Pendiente'}</Text>
                </View>
                <Text style={{ color: colores.textoSecundario, fontSize: 12, letterSpacing: 0.8, textTransform: 'uppercase', marginBottom: 8 }}>Usuario #{task.userId}</Text>
                <Text style={[styles.titulo, { color: colores.texto }, task.completed && styles.tituloCompletado]}>{task.title}</Text>

                {task.attachmentUri ? (
                    <TouchableOpacity style={styles.fotoContenedor} onPress={() => setModalVisible(true)} activeOpacity={0.9}>
                        <Image source={{ uri: task.attachmentUri }} style={[styles.foto, { backgroundColor: colores.superficie }]} resizeMode="cover" />
                        <View style={styles.fotoOverlay}><Text style={styles.fotoOverlayTexto}>📷  Cambiar foto</Text></View>
                    </TouchableOpacity>
                ) : (
                    <TouchableOpacity style={[styles.fotoPlaceholder, { borderColor: colores.borde, backgroundColor: colores.superficie }]} onPress={() => setModalVisible(true)} activeOpacity={0.8}>
                        <Text style={{ fontSize: 36, marginBottom: 8 }}>📷</Text>
                        <Text style={{ color: colores.textoSecundario, fontSize: 15 }}>Adjuntar foto</Text>
                    </TouchableOpacity>
                )}

                <View style={[styles.metadatos, { backgroundColor: colores.superficie, borderColor: colores.borde }]}>
                    {[
                        { label: 'Creada', value: new Date(task.createdAt).toLocaleDateString('es-MX', { day: '2-digit', month: 'long', year: 'numeric' }) },
                        { label: 'Actualizada', value: new Date(task.updatedAt).toLocaleDateString('es-MX', { day: '2-digit', month: 'long', year: 'numeric' }) },
                        { label: 'Modificada localmente', value: task.modifiedLocally ? 'Sí' : 'No', highlight: task.modifiedLocally },
                    ].map((item, i) => (
                        <View key={i}>
                            {i > 0 && <View style={[styles.separador, { backgroundColor: colores.borde }]} />}
                            <View style={styles.metadatoFila}>
                                <Text style={[styles.metadatoEtiqueta, { color: colores.textoSecundario }]}>{item.label}</Text>
                                <Text style={[styles.metadatoValor, { color: item.highlight ? colores.primario : colores.texto }]}>{item.value}</Text>
                            </View>
                        </View>
                    ))}
                </View>

                <NotasEditor task={task} />

                <TouchableOpacity
                    style={[styles.botonToggle, { backgroundColor: estadoColor }, toggling && { opacity: 0.6 }]}
                    onPress={toggleCompleted} disabled={toggling} activeOpacity={0.8}
                >
                    {toggling
                        ? <ActivityIndicator color="#FFF" size="small" />
                        : <Text style={styles.botonToggleTexto}>{task.completed ? '↩  Marcar como pendiente' : '✓  Marcar como completada'}</Text>
                    }
                </TouchableOpacity>
            </ScrollView>

            <Modal visible={modalVisible} transparent animationType="slide" onRequestClose={() => setModalVisible(false)}>
                <TouchableOpacity style={styles.modalOverlay} activeOpacity={1} onPress={() => setModalVisible(false)}>
                    <View style={[styles.modalSheet, { backgroundColor: colores.superficie }]}>
                        <Text style={[styles.modalTitulo, { color: colores.texto }]}>Foto adjunta</Text>
                        {[
                            { label: '📷  Tomar foto', onPress: abrirCamara },
                            { label: '🖼️  Elegir de galería', onPress: abrirGaleria },
                            ...(task.attachmentUri ? [{ label: '🗑️  Quitar foto', onPress: () => { setModalVisible(false); guardarFoto(''); }, danger: true }] : []),
                        ].map((op, i) => (
                            <TouchableOpacity key={i} style={[styles.modalOpcion, { borderBottomColor: colores.borde }]} onPress={op.onPress}>
                                <Text style={[styles.modalOpcionTexto, { color: (op as any).danger ? '#FF6B6B' : colores.texto }]}>{op.label}</Text>
                            </TouchableOpacity>
                        ))}
                        <TouchableOpacity style={[styles.modalOpcion, { borderBottomWidth: 0, alignItems: 'center', marginTop: 8 }]} onPress={() => setModalVisible(false)}>
                            <Text style={{ color: colores.texto, fontSize: 17, fontWeight: '600', opacity: 0.6 }}>Cancelar</Text>
                        </TouchableOpacity>
                    </View>
                </TouchableOpacity>
            </Modal>
        </>
    );
};

const styles = StyleSheet.create({
    container: { flex: 1 },
    contenido: { padding: 20, paddingBottom: 48 },
    centrado: { flex: 1, justifyContent: 'center', alignItems: 'center' },
    badge: { alignSelf: 'flex-start', borderWidth: 1, borderRadius: 20, paddingHorizontal: 14, paddingVertical: 6, marginBottom: 16 },
    badgeTexto: { fontSize: 13, fontWeight: '700', letterSpacing: 0.5 },
    titulo: { fontSize: 22, fontWeight: '700', lineHeight: 30, marginBottom: 24 },
    tituloCompletado: { textDecorationLine: 'line-through', opacity: 0.55 },
    fotoContenedor: { borderRadius: 12, overflow: 'hidden', marginBottom: 24 },
    foto: { width: '100%', height: 240 },
    fotoOverlay: { position: 'absolute', bottom: 0, left: 0, right: 0, backgroundColor: 'rgba(0,0,0,0.5)', paddingVertical: 10, alignItems: 'center' },
    fotoOverlayTexto: { color: '#FFF', fontSize: 14, fontWeight: '600' },
    fotoPlaceholder: { borderWidth: 1.5, borderStyle: 'dashed', borderRadius: 12, height: 160, alignItems: 'center', justifyContent: 'center', marginBottom: 24 },
    metadatos: { borderRadius: 12, paddingHorizontal: 16, marginBottom: 28, borderWidth: 1 },
    metadatoFila: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 14 },
    separador: { height: 0.5 },
    metadatoEtiqueta: { fontSize: 14 },
    metadatoValor: { fontSize: 14, fontWeight: '600', flexShrink: 1, textAlign: 'right', marginLeft: 12 },
    botonToggle: { borderRadius: 12, paddingVertical: 16, alignItems: 'center' },
    botonToggleTexto: { color: '#FFF', fontSize: 16, fontWeight: '700' },
    modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.6)', justifyContent: 'flex-end' },
    modalSheet: { borderTopLeftRadius: 20, borderTopRightRadius: 20, paddingHorizontal: 16, paddingBottom: 36, paddingTop: 12 },
    modalTitulo: { fontSize: 13, fontWeight: '600', textAlign: 'center', opacity: 0.5, marginBottom: 12, textTransform: 'uppercase', letterSpacing: 1 },
    modalOpcion: { paddingVertical: 16, borderBottomWidth: 0.5 },
    modalOpcionTexto: { fontSize: 17 },
});
