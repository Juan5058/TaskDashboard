import React from 'react';
import { TouchableOpacity, Text, StyleSheet } from 'react-native';
import { useTheme } from '../context/ThemeContext';

export const ThemeToggle = () => {
    const { isDark, toggleTheme } = useTheme();

    return (
        <TouchableOpacity onPress={toggleTheme} style={styles.btn} activeOpacity={0.7}>
            <Text style={styles.icon}>{isDark ? '☀️' : '🌙'}</Text>
        </TouchableOpacity>
    );
};

const styles = StyleSheet.create({
    btn: {
        paddingHorizontal: 12,
        paddingVertical: 6,
    },
    icon: {
        fontSize: 20,
    },
});
