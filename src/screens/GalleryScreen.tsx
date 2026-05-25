import React, { useEffect, useState } from 'react';
import { View, Text, FlatList, Image, StyleSheet, SafeAreaView, TouchableOpacity, Modal, Dimensions } from 'react-native';
import { database } from '../database';
import Task from '../database/models/Task';
import { useTheme } from '../context/ThemeContext';

const { width } = Dimensions.get('window');
const COLUMNAS = 2;
const ITEM_SIZE = (width - 48) / COLUMNAS;

export const GalleryScreen = () => {
    const { colores } = useTheme();
    const [tareasConFoto, setTareasConFoto] = useState<Task[]>([]);
    const [imagenSeleccionada, setImagenSeleccionada] = useState<Task | null>(null);

    useEffect(() => {
        const subscription = database.get<Task>('tasks').query()
            .observeWithColumns(['attachment_uri', 'title', 'completed'])
            .subscribe(all => {
                setTareasConFoto(all.filter(t => t.attachmentUri != null && t.attachmentUri.trim() !== ''));
            });
        return () => subscription.unsubscribe();
    }, []);

    const renderItem = ({ item }: { item: Task }) => (
        <TouchableOpacity style={[styles.itemContainer, { backgroundColor: colores.superficie }]} onPress={() => setImagenSeleccionada(item)} activeOpacity={0.85}>
            <Image source={{ uri: item.attachmentUri }} style={styles.imagen} resizeMode="cover" />
            <View style={styles.etiqueta}>
                <Text style={[styles.etiquetaTexto, { color: colores.texto }]} numberOfLines={2}>{item.title}</Text>
                {item.completed && <Text style={[styles.badge, { color: colores.completado }]}>✓</Text>}
            </View>
        </TouchableOpacity>
    );

    return (
        <SafeAreaView style={[styles.container, { backgroundColor: colores.fondo }]}>
            {tareasConFoto.length === 0 ? (
                <View style={styles.vacio}>
                    <Text style={{ fontSize: 64, marginBottom: 16 }}>🖼️</Text>
                    <Text style={[styles.vacioTitulo, { color: colores.texto }]}>Sin imágenes aún</Text>
                    <Text style={[styles.vacioSubtitulo, { color: colores.textoSecundario }]}>Adjunta fotos a tus tareas tocando el ícono 📷</Text>
                </View>
            ) : (
                <FlatList
                    data={tareasConFoto}
                    keyExtractor={item => item.id}
                    numColumns={COLUMNAS}
                    renderItem={renderItem}
                    contentContainerStyle={styles.grid}
                    ListHeaderComponent={<Text style={[styles.conteo, { color: colores.textoSecundario }]}>{tareasConFoto.length} {tareasConFoto.length === 1 ? 'imagen' : 'imágenes'}</Text>}
                    columnWrapperStyle={styles.fila}
                />
            )}
            <Modal visible={!!imagenSeleccionada} transparent animationType="fade" onRequestClose={() => setImagenSeleccionada(null)}>
                <TouchableOpacity style={styles.modalOverlay} activeOpacity={1} onPress={() => setImagenSeleccionada(null)}>
                    {imagenSeleccionada && (
                        <View style={[styles.modalContenido, { backgroundColor: colores.superficie }]}>
                            <Image source={{ uri: imagenSeleccionada.attachmentUri }} style={styles.imagenFullscreen} resizeMode="contain" />
                            <View style={{ padding: 16 }}>
                                <Text style={{ color: colores.texto, fontSize: 16, fontWeight: '600', marginBottom: 4 }} numberOfLines={3}>{imagenSeleccionada.title}</Text>
                                <Text style={{ color: colores.textoSecundario, fontSize: 13 }}>{imagenSeleccionada.completed ? '✓ Completada' : '⏳ Pendiente'}</Text>
                            </View>
                        </View>
                    )}
                </TouchableOpacity>
            </Modal>
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    container: { flex: 1 },
    conteo: { fontSize: 13, marginHorizontal: 16, marginBottom: 12, marginTop: 8 },
    grid: { paddingHorizontal: 16, paddingBottom: 24 },
    fila: { gap: 12, marginBottom: 12 },
    itemContainer: { width: ITEM_SIZE, borderRadius: 10, overflow: 'hidden' },
    imagen: { width: ITEM_SIZE, height: ITEM_SIZE },
    etiqueta: { padding: 8, flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between' },
    etiquetaTexto: { fontSize: 12, flex: 1, lineHeight: 16 },
    badge: { fontSize: 12, fontWeight: 'bold', marginLeft: 4 },
    vacio: { flex: 1, justifyContent: 'center', alignItems: 'center', paddingHorizontal: 40 },
    vacioTitulo: { fontSize: 20, fontWeight: 'bold', marginBottom: 8 },
    vacioSubtitulo: { fontSize: 15, textAlign: 'center', lineHeight: 22 },
    modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.92)', justifyContent: 'center', alignItems: 'center' },
    modalContenido: { width: width - 32, borderRadius: 12, overflow: 'hidden' },
    imagenFullscreen: { width: width - 32, height: width - 32 },
});
