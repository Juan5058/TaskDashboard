import React, { useState } from 'react';
import {
    View,
    Text,
    TextInput,
    TouchableOpacity,
    StyleSheet,
    Image,
    KeyboardAvoidingView,
    Platform,
    Dimensions,
} from 'react-native';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';

const { width } = Dimensions.get('window');

export const LoginScreen = () => {
    const { colores } = useTheme();
    const { login } = useAuth();
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');

    const handleLogin = async () => {
        const success = await login(username, password);
        if (!success) {
            setError('Credenciales incorrectas');
        } else {
            setError('');
        }
    };

    return (
        <KeyboardAvoidingView
            behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
            style={[styles.container, { backgroundColor: colores.fondo }]}
        >
            <View style={styles.innerContainer}>
                <Image
                    source={require('../assets/img/logo-taskdashboard.png')}
                    style={styles.logo}
                    resizeMode="contain"
                />
                
                <Text style={[styles.title, { color: colores.texto }]}>Bienvenido</Text>
                <Text style={[styles.subtitle, { color: colores.textoSecundario }]}>
                    Inicia sesión para continuar
                </Text>

                <View style={styles.inputContainer}>
                    <TextInput
                        style={[styles.input, { 
                            backgroundColor: colores.superficie, 
                            color: colores.texto,
                            borderColor: error ? '#ff4d4d' : colores.borde 
                        }]}
                        placeholder="Usuario"
                        placeholderTextColor={colores.textoSecundario}
                        value={username}
                        onChangeText={setUsername}
                        autoCapitalize="none"
                    />
                    <TextInput
                        style={[styles.input, { 
                            backgroundColor: colores.superficie, 
                            color: colores.texto,
                            borderColor: error ? '#ff4d4d' : colores.borde 
                        }]}
                        placeholder="Contraseña"
                        placeholderTextColor={colores.textoSecundario}
                        value={password}
                        onChangeText={setPassword}
                        secureTextEntry
                    />
                </View>

                {error ? <Text style={styles.errorText}>{error}</Text> : null}

                <TouchableOpacity
                    style={[styles.button, { backgroundColor: colores.primario }]}
                    onPress={handleLogin}
                >
                    <Text style={[styles.buttonText, { color: colores.fondo }]}>Entrar</Text>
                </TouchableOpacity>
            </View>
        </KeyboardAvoidingView>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    innerContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        paddingHorizontal: 32,
    },
    logo: {
        width: 120,
        height: 120,
        marginBottom: 24,
    },
    title: {
        fontSize: 28,
        fontWeight: 'bold',
        marginBottom: 8,
    },
    subtitle: {
        fontSize: 16,
        marginBottom: 32,
    },
    inputContainer: {
        width: '100%',
        marginBottom: 16,
    },
    input: {
        width: '100%',
        height: 56,
        borderRadius: 12,
        paddingHorizontal: 16,
        marginBottom: 16,
        borderWidth: 1,
        fontSize: 16,
    },
    button: {
        width: '100%',
        height: 56,
        borderRadius: 12,
        justifyContent: 'center',
        alignItems: 'center',
        marginTop: 16,
        elevation: 4,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.2,
        shadowRadius: 4,
    },
    buttonText: {
        fontSize: 18,
        fontWeight: 'bold',
    },
    errorText: {
        color: '#ff4d4d',
        marginBottom: 16,
        fontWeight: '600',
    },
});
