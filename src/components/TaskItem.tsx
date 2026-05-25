import React, { useState } from 'react';
import {
    View,
    Text,
    TouchableOpacity,
    StyleSheet,
    Alert,
    Image,
    Modal,
    TextInput,
    PermissionsAndroid,
    Platform,
    Animated,
    PanResponder,
    LayoutAnimation,
    Vibration,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { withObservables } from '@nozbe/watermelondb/react';
import { launchCamera, launchImageLibrary, ImagePickerResponse } from 'react-native-image-picker';
import Task from '../database/models/Task';
import { RootStackNavigationProp } from '../../App';
import AvatarView from './AvatarView';
import { useTheme } from '../context/ThemeContext';

interface Props {
    task: Task;
}

const requestCameraPermission = async (): Promise<boolean> => {
    if (Platform.OS !== 'android') return true;
    try {
        const granted = await PermissionsAndroid.request(
            PermissionsAndroid.PERMISSIONS.CAMERA,
            {
                title: 'Permiso de cámara',
                message: 'La app necesita acceso a tu cámara para adjuntar fotos a las tareas.',
                buttonPositive: 'Permitir',
                buttonNegative: 'Cancelar',
            }
        );
        return granted === PermissionsAndroid.RESULTS.GRANTED;
    } catch {
        return false;
    }
};

const requestGalleryPermission = async (): Promise<boolean> => {
    if (Platform.OS !== 'android') return true;
    try {
        const permission =
            Number(Platform.Version) >= 33
                ? PermissionsAndroid.PERMISSIONS.READ_MEDIA_IMAGES
                : PermissionsAndroid.PERMISSIONS.READ_EXTERNAL_STORAGE;
        const granted = await PermissionsAndroid.request(permission, {
            title: 'Permiso de galería',
            message: 'La app necesita acceso a tu galería para adjuntar fotos a las tareas.',
            buttonPositive: 'Permitir',
            buttonNegative: 'Cancelar',
        });
        return granted === PermissionsAndroid.RESULTS.GRANTED;
    } catch {
        return false;
    }
};

const TaskItemBase = ({ task }: Props) => {
    const navigation = useNavigation<RootStackNavigationProp>();
    const { colores } = useTheme();
    const [fotoModalVisible, setFotoModalVisible] = useState(false);
    const [editModalVisible, setEditModalVisible] = useState(false);
    const [editTitle, setEditTitle] = useState('');

    const toggleCompleted = async () => {
        Vibration.vibrate(50);
        LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
        try {
            await task.collection.database.write(async () => {
                await task.update(t => {
                    t.completed = !t.completed;
                    t.modifiedLocally = true;
                });
            });
        } catch (e) {
            console.error('Error al actualizar tarea', e);
        }
    };

    const abrirEditar = () => {
        setEditTitle(task.title);
        setEditModalVisible(true);
    };

    const guardarEdicion = async () => {
        const nuevoTitulo = editTitle.trim();
        if (!nuevoTitulo) return;
        try {
            await task.collection.database.write(async () => {
                await task.update(t => {
                    t.title = nuevoTitulo;
                    t.modifiedLocally = true;
                });
            });
            setEditModalVisible(false);
        } catch (e) {
            console.error('Error al editar tarea', e);
        }
    };

    const guardarFoto = async (uri: string) => {
        if (uri) {
            Vibration.vibrate(50);
            LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
        }
        try {
            await task.collection.database.write(async () => {
                await task.update(t => {
                    t.attachmentUri = uri;
                    if (uri) t.modifiedLocally = true;
                });
            });
        } catch (e) {
            console.error('Error al guardar foto', e);
        }
    };

    const handlePickerResponse = (response: ImagePickerResponse) => {
        if (response.didCancel) return;
        if (response.errorCode) {
            Alert.alert('Error', response.errorMessage ?? 'No se pudo obtener la foto');
            return;
        }
        const uri = response.assets?.[0]?.uri;
        if (uri) guardarFoto(uri);
    };

    const abrirCamara = async () => {
        setFotoModalVisible(false);
        const tienePermiso = await requestCameraPermission();
        if (!tienePermiso) {
            Alert.alert('Permiso denegado', 'Ve a Ajustes → Aplicaciones → TaskDashboard → Permisos y activa la Cámara.');
            return;
        }
        launchCamera({ mediaType: 'photo', saveToPhotos: false, quality: 0.8 }, handlePickerResponse);
    };

    const abrirGaleria = async () => {
        setFotoModalVisible(false);
        const tienePermiso = await requestGalleryPermission();
        if (!tienePermiso) {
            Alert.alert('Permiso denegado', 'Ve a Ajustes → Aplicaciones → TaskDashboard → Permisos y activa el Almacenamiento.');
            return;
        }
        launchImageLibrary({ mediaType: 'photo', quality: 0.8, selectionLimit: 1 }, handlePickerResponse);
    };

    const quitarFoto = async () => {
        setFotoModalVisible(false);
        await guardarFoto('');
    };

    const eliminarTarea = async () => {
        try {
            LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
            await task.collection.database.write(async () => {
                await task.markAsDeleted();
            });
        } catch (e) { console.error(e); }
    };

    const confirmarEliminar = () => {
        Alert.alert(
            'Eliminar tarea',
            '¿Eliminar esta tarea permanentemente?',
            [
                { text: 'Cancelar', style: 'cancel' },
                { text: 'Eliminar', onPress: eliminarTarea, style: 'destructive' },
            ]
        );
    };

    const pan = React.useRef(new Animated.Value(0)).current;
    const panResponder = React.useRef(
        PanResponder.create({
            onMoveShouldSetPanResponderCapture: (_, g) => Math.abs(g.dx) > 20,
            onPanResponderMove: (_, g) => {
                if (g.dx < 0) pan.setValue(Math.max(g.dx, -120));
            },
            onPanResponderRelease: (_, g) => {
                if (g.dx < -80) {
                    confirmarEliminar();
                    Animated.spring(pan, { toValue: 0, useNativeDriver: true }).start();
                } else {
                    Animated.spring(pan, { toValue: 0, useNativeDriver: true }).start();
                }
            },
        })
    ).current;

    return (
        <View style={{ marginBottom: 8 }}>
            <View style={styles.swipeBackground}>
                <Text style={styles.trashIcon}>🗑️ Eliminar</Text>
            </View>

            <Animated.View
                {...panResponder.panHandlers}
                style={{ transform: [{ translateX: pan }] }}
            >
                <TouchableOpacity
                    style={[styles.card, {
                        backgroundColor: colores.superficie,
                        borderColor: colores.borde,
                        marginBottom: 0,
                    }]}
                    onPress={() => navigation.navigate('TaskDetail', { taskId: task.id })}
                    activeOpacity={1}
                >
                    <View style={styles.avatarContainer}>
                        <AvatarView name={task.title} style={styles.avatar} />
                    </View>

                    <View style={styles.info}>
                        <Text
                            style={[styles.title, { color: colores.texto }, task.completed && styles.titleCompletado]}
                            numberOfLines={2}
                        >
                            {task.title}
                        </Text>
                        {!!task.attachmentUri && !!task.attachmentUri.trim() && (
                            <Image
                                source={{ uri: task.attachmentUri }}
                                style={styles.miniatura}
                                resizeMode="cover"
                            />
                        )}
                    </View>

                    <View style={styles.actions} onStartShouldSetResponder={() => true}>
                        <TouchableOpacity onPress={abrirEditar} style={styles.botonAccion} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
                            <Text style={styles.textoBoton}>✏️</Text>
                        </TouchableOpacity>
                        <TouchableOpacity onPress={() => setFotoModalVisible(true)} style={styles.botonAccion} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
                            <Text style={styles.textoBoton}>📷</Text>
                        </TouchableOpacity>
                        <TouchableOpacity onPress={confirmarEliminar} style={styles.botonAccion} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
                            <Text style={styles.textoBoton}>🗑️</Text>
                        </TouchableOpacity>
                        <TouchableOpacity
                            onPress={toggleCompleted}
                            style={[
                                styles.checkbox,
                                { borderColor: colores.borde },
                                task.completed && { backgroundColor: colores.completado, borderColor: colores.completado },
                            ]}
                            hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                            activeOpacity={0.7}
                        >
                            {task.completed && <Text style={styles.checkmark}>✓</Text>}
                        </TouchableOpacity>
                    </View>
                </TouchableOpacity>
            </Animated.View>

            {/* Modal foto */}
            <Modal visible={fotoModalVisible} transparent animationType="slide" onRequestClose={() => setFotoModalVisible(false)}>
                <TouchableOpacity style={styles.modalOverlay} activeOpacity={1} onPress={() => setFotoModalVisible(false)}>
                    <View style={[styles.modalSheet, { backgroundColor: colores.superficie }]}>
                        <Text style={[styles.modalTitulo, { color: colores.texto }]}>Adjuntar foto</Text>
                        <TouchableOpacity style={[styles.modalOpcion, { borderBottomColor: colores.borde }]} onPress={abrirCamara}>
                            <Text style={[styles.modalOpcionTexto, { color: colores.texto }]}>📷  Tomar foto</Text>
                        </TouchableOpacity>
                        <TouchableOpacity style={[styles.modalOpcion, { borderBottomColor: colores.borde }]} onPress={abrirGaleria}>
                            <Text style={[styles.modalOpcionTexto, { color: colores.texto }]}>🖼️  Elegir de galería</Text>
                        </TouchableOpacity>
                        {!!task.attachmentUri && !!task.attachmentUri.trim() && (
                            <TouchableOpacity style={[styles.modalOpcion, { borderBottomColor: colores.borde }]} onPress={quitarFoto}>
                                <Text style={[styles.modalOpcionTexto, { color: '#FF6B6B' }]}>🗑️  Quitar foto</Text>
                            </TouchableOpacity>
                        )}
                        <TouchableOpacity style={[styles.modalOpcion, styles.modalCancelar]} onPress={() => setFotoModalVisible(false)}>
                            <Text style={[styles.modalCancelarTexto, { color: colores.texto }]}>Cancelar</Text>
                        </TouchableOpacity>
                    </View>
                </TouchableOpacity>
            </Modal>

            {/* Modal editar título */}
            <Modal visible={editModalVisible} transparent animationType="slide" onRequestClose={() => setEditModalVisible(false)}>
                <TouchableOpacity style={styles.modalOverlay} activeOpacity={1} onPress={() => setEditModalVisible(false)}>
                    <View style={[styles.modalSheet, { backgroundColor: colores.superficie }]} onStartShouldSetResponder={() => true}>
                        <Text style={[styles.modalTitulo, { color: colores.texto }]}>Editar tarea</Text>
                        <TextInput
                            style={[styles.editInput, {
                                backgroundColor: colores.fondo,
                                color: colores.texto,
                                borderColor: colores.borde,
                            }]}
                            value={editTitle}
                            onChangeText={setEditTitle}
                            placeholder="Título de la tarea..."
                            placeholderTextColor={colores.textoSecundario}
                            multiline
                            autoFocus
                        />
                        <View style={styles.editAcciones}>
                            <TouchableOpacity style={styles.btnCancelar} onPress={() => setEditModalVisible(false)}>
                                <Text style={[styles.btnCancelarTexto, { color: colores.textoSecundario }]}>Cancelar</Text>
                            </TouchableOpacity>
                            <TouchableOpacity style={[styles.btnGuardar, { backgroundColor: colores.primario }]} onPress={guardarEdicion}>
                                <Text style={[styles.btnGuardarTexto, { color: colores.fondo }]}>Guardar</Text>
                            </TouchableOpacity>
                        </View>
                    </View>
                </TouchableOpacity>
            </Modal>
        </View>
    );
};

const styles = StyleSheet.create({
    card: {
        flexDirection: 'row',
        padding: 12,
        marginHorizontal: 16,
        marginBottom: 8,
        borderRadius: 10,
        alignItems: 'center',
        borderWidth: 0.5,
    },
    avatarContainer: { marginRight: 10 },
    avatar: { width: 36, height: 36 },
    info: { flex: 1 },
    title: { fontSize: 14, lineHeight: 20 },
    titleCompletado: { textDecorationLine: 'line-through', opacity: 0.5 },
    miniatura: { width: 48, height: 48, borderRadius: 6, marginTop: 6 },
    actions: { flexDirection: 'row', alignItems: 'center', marginLeft: 6, gap: 4 },
    botonAccion: { padding: 4 },
    textoBoton: { fontSize: 17 },
    checkbox: {
        width: 26, height: 26,
        borderWidth: 2,
        borderRadius: 5,
        justifyContent: 'center',
        alignItems: 'center',
        marginLeft: 2,
    },
    checkmark: { color: '#FFF', fontWeight: 'bold', fontSize: 14 },
    swipeBackground: {
        position: 'absolute',
        top: 0, bottom: 0, right: 16, left: 16,
        backgroundColor: '#FF3B30',
        borderRadius: 10,
        flexDirection: 'row',
        justifyContent: 'flex-end',
        alignItems: 'center',
        paddingRight: 16,
    },
    trashIcon: { color: '#FFF', fontSize: 16, fontWeight: 'bold' },
    modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.55)', justifyContent: 'flex-end' },
    modalSheet: {
        borderTopLeftRadius: 20, borderTopRightRadius: 20,
        paddingHorizontal: 16, paddingBottom: 32, paddingTop: 12,
    },
    modalTitulo: {
        fontSize: 13, fontWeight: '600', textAlign: 'center',
        opacity: 0.5, marginBottom: 12, textTransform: 'uppercase', letterSpacing: 1,
    },
    modalOpcion: { paddingVertical: 16, borderBottomWidth: 0.5 },
    modalOpcionTexto: { fontSize: 17 },
    modalCancelar: { marginTop: 8, borderBottomWidth: 0, alignItems: 'center' },
    modalCancelarTexto: { fontSize: 17, fontWeight: '600', opacity: 0.6 },
    editInput: {
        borderRadius: 8, padding: 14, fontSize: 15, marginBottom: 16,
        borderWidth: 1, minHeight: 80, textAlignVertical: 'top',
    },
    editAcciones: { flexDirection: 'row', justifyContent: 'flex-end' },
    btnCancelar: { paddingVertical: 12, paddingHorizontal: 16, marginRight: 8 },
    btnCancelarTexto: { fontSize: 16, fontWeight: '600' },
    btnGuardar: { paddingVertical: 12, paddingHorizontal: 24, borderRadius: 8 },
    btnGuardarTexto: { fontSize: 16, fontWeight: 'bold' },
});

const enhance = withObservables(['task'], ({ task }: Props) => ({
    task: task.observe(),
}));

export const TaskItem = enhance(TaskItemBase);
