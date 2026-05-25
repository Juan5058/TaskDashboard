import React, { useEffect, useRef } from 'react';
import { Animated, Text, StyleSheet, View } from 'react-native';
import { useNetworkStatus } from '../hooks/useNetworkStatus';
import { useTheme } from '../context/ThemeContext';

export const OfflineBanner = () => {
    const { isConnected } = useNetworkStatus();
    const { colores } = useTheme();
    const slideAnim = useRef(new Animated.Value(-48)).current;
    const wasOffline = useRef(false);

    useEffect(() => {
        if (isConnected === false) {
            wasOffline.current = true;
            Animated.spring(slideAnim, {
                toValue: 0,
                useNativeDriver: true,
                tension: 80,
                friction: 10,
            }).start();
        } else if (isConnected === true && wasOffline.current) {
            Animated.timing(slideAnim, {
                toValue: -48,
                duration: 400,
                useNativeDriver: true,
            }).start();
        }
    }, [isConnected]);

    if (isConnected !== false && !wasOffline.current) return null;

    return (
        <Animated.View
            style={[
                styles.banner,
                { transform: [{ translateY: slideAnim }] },
                isConnected === false
                    ? { backgroundColor: '#E64A19' }
                    : { backgroundColor: colores.completado },
            ]}
        >
            <Text style={styles.text}>
                {isConnected === false ? '📵  Sin conexión — modo offline' : '✅  Conexión restaurada'}
            </Text>
        </Animated.View>
    );
};

const styles = StyleSheet.create({
    banner: {
        paddingVertical: 10,
        alignItems: 'center',
        justifyContent: 'center',
    },
    text: {
        color: '#FFFFFF',
        fontSize: 13,
        fontWeight: '600',
        letterSpacing: 0.3,
    },
});
