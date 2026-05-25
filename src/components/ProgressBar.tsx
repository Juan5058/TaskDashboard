import React, { useEffect, useRef } from 'react';
import { View, Text, Animated, StyleSheet } from 'react-native';
import { useTheme } from '../context/ThemeContext';

interface Props {
    total: number;
    completadas: number;
    progreso: number;
}

export const ProgressBar = ({ total, completadas, progreso }: Props) => {
    const { colores } = useTheme();
    const animWidth = useRef(new Animated.Value(0)).current;

    useEffect(() => {
        Animated.timing(animWidth, {
            toValue: progreso,
            duration: 600,
            useNativeDriver: false,
        }).start();
    }, [progreso]);

    const widthInterpolated = animWidth.interpolate({
        inputRange: [0, 100],
        outputRange: ['0%', '100%'],
    });

    return (
        <View style={[styles.container, { backgroundColor: colores.superficie, borderBottomColor: colores.borde }]}>
            <View style={styles.row}>
                <Text style={[styles.label, { color: colores.textoSecundario }]}>Progreso general</Text>
                <Text style={[styles.porcentaje, { color: colores.primario }]}>{Math.round(progreso)}%</Text>
            </View>
            <View style={[styles.track, { backgroundColor: colores.borde }]}>
                <Animated.View
                    style={[
                        styles.fill,
                        { width: widthInterpolated, backgroundColor: colores.primario },
                    ]}
                />
            </View>
            <View style={styles.row}>
                <Text style={[styles.sub, { color: colores.textoSecundario }]}>{completadas} completadas</Text>
                <Text style={[styles.sub, { color: colores.textoSecundario }]}>{total - completadas} pendientes</Text>
            </View>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        paddingHorizontal: 16,
        paddingVertical: 12,
        borderBottomWidth: 0.5,
    },
    row: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 4,
    },
    label: { fontSize: 12, fontWeight: '600', letterSpacing: 0.5, textTransform: 'uppercase' },
    porcentaje: { fontSize: 14, fontWeight: '700' },
    track: { height: 6, borderRadius: 3, overflow: 'hidden', marginVertical: 4 },
    fill: { height: '100%', borderRadius: 3 },
    sub: { fontSize: 11 },
});
