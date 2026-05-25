import React from 'react';
import { View, TextInput, StyleSheet } from 'react-native';
import { useTaskStore } from '../store/taskStore';
import { useTheme } from '../context/ThemeContext';

export const SearchBar = () => {
    const { busqueda, setBusqueda } = useTaskStore();
    const { colores } = useTheme();

    return (
        <View style={[styles.container, { backgroundColor: colores.fondo }]}>
            <TextInput
                style={[styles.input, {
                    backgroundColor: colores.superficie,
                    color: colores.texto,
                    borderColor: colores.borde,
                }]}
                placeholder="Buscar tareas..."
                placeholderTextColor={colores.textoSecundario}
                value={busqueda}
                onChangeText={setBusqueda}
            />
        </View>
    );
};

const styles = StyleSheet.create({
    container: { paddingHorizontal: 16, paddingTop: 12, paddingBottom: 6 },
    input: {
        borderRadius: 10,
        paddingHorizontal: 14,
        paddingVertical: 10,
        fontSize: 15,
        borderWidth: 0.5,
    },
});
