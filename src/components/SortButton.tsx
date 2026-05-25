import React from 'react';
import { View, TouchableOpacity, Text, StyleSheet } from 'react-native';
import { useTaskStore } from '../store/taskStore';
import { useTheme } from '../context/ThemeContext';

const OPCIONES: { label: string; value: 'recientes' | 'alfabetico' | 'pendientes' }[] = [
    { label: 'Recientes', value: 'recientes' },
    { label: 'A-Z', value: 'alfabetico' },
    { label: 'Pendientes', value: 'pendientes' },
];

export const SortButton = () => {
    const { orden, setOrden } = useTaskStore();
    const { colores } = useTheme();

    return (
        <View style={[styles.container, { backgroundColor: colores.fondo }]}>
            {OPCIONES.map(op => (
                <TouchableOpacity
                    key={op.value}
                    onPress={() => setOrden(op.value)}
                    style={[
                        styles.btn,
                        { borderColor: colores.borde },
                        orden === op.value && { backgroundColor: colores.primario, borderColor: colores.primario },
                    ]}
                    activeOpacity={0.7}
                >
                    <Text style={[
                        styles.label,
                        { color: colores.textoSecundario },
                        orden === op.value && { color: colores.fondo },
                    ]}>
                        {op.label}
                    </Text>
                </TouchableOpacity>
            ))}
        </View>
    );
};

const styles = StyleSheet.create({
    container: { flexDirection: 'row', paddingHorizontal: 16, paddingBottom: 8, gap: 8 },
    btn: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: 20, borderWidth: 0.5 },
    label: { fontSize: 12, fontWeight: '600' },
});
