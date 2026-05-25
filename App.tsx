import React, { useState, useEffect } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator, NativeStackNavigationProp } from '@react-navigation/native-stack';
import { View, Image, StyleSheet, UIManager, Platform, Text, TouchableOpacity, Animated } from 'react-native';
import { DashboardScreen } from './src/screens/DashboardScreen';
import { TaskDetailScreen } from './src/screens/TaskDetailScreen';
import { GalleryScreen } from './src/screens/GalleryScreen';
import { LoginScreen } from './src/screens/LoginScreen';
import { ThemeProvider, useTheme } from './src/context/ThemeContext';
import { AuthProvider, useAuth } from './src/context/AuthContext';
import { ThemeToggle } from './src/components/ThemeToggle';

if (Platform.OS === 'android' && UIManager.setLayoutAnimationEnabledExperimental) {
    UIManager.setLayoutAnimationEnabledExperimental(true);
}

export type RootStackParamList = {
    Dashboard: undefined;
    TaskDetail: { taskId: string };
};

export type RootStackNavigationProp = NativeStackNavigationProp<RootStackParamList>;

const Tab = createBottomTabNavigator();
const Stack = createNativeStackNavigator<RootStackParamList>();

const HomeStack = () => {
    const { colores } = useTheme();
    const { logout } = useAuth();
    
    return (
        <Stack.Navigator
            screenOptions={{
                headerStyle: { backgroundColor: colores.superficie },
                headerTintColor: colores.texto,
                headerTitleStyle: { fontWeight: '700' },
            }}
        >
            <Stack.Screen
                name="Dashboard"
                component={DashboardScreen}
                options={{ 
                    title: 'Mis Tareas', 
                    headerRight: () => (
                        <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                            <ThemeToggle />
                            <TouchableOpacity onPress={logout} style={{ marginLeft: 16, marginRight: 16 }}>
                                <Text style={{ color: colores.primario, fontWeight: 'bold' }}>Salir</Text>
                            </TouchableOpacity>
                        </View>
                    ) 
                }}
            />
            <Stack.Screen
                name="TaskDetail"
                component={TaskDetailScreen}
                options={{ title: 'Detalle de Tarea' }}
            />
        </Stack.Navigator>
    );
};

const AppNavigator = () => {
    const { colores } = useTheme();
    const { isLoggedIn } = useAuth();

    if (!isLoggedIn) {
        return <LoginScreen />;
    }

    return (
        <NavigationContainer>
            <Tab.Navigator
                screenOptions={{
                    headerShown: false,
                    tabBarStyle: {
                        backgroundColor: colores.superficie,
                        borderTopColor: colores.borde,
                    },
                    tabBarActiveTintColor: colores.primario,
                    tabBarInactiveTintColor: colores.textoSecundario,
                }}
            >
                <Tab.Screen
                    name="Home"
                    component={HomeStack}
                    options={{ tabBarLabel: 'Tareas', tabBarIcon: () => <Text>📋</Text> }}
                />
                <Tab.Screen
                    name="Gallery"
                    component={GalleryScreen}
                    options={{
                        tabBarLabel: 'Galería',
                        tabBarIcon: () => <Text>🖼️</Text>,
                        headerShown: true,
                        headerStyle: { backgroundColor: colores.superficie },
                        headerTintColor: colores.texto,
                        headerTitleStyle: { fontWeight: '700' },
                        title: 'Galería de Imágenes',
                        headerRight: () => <ThemeToggle />,
                    }}
                />
            </Tab.Navigator>
        </NavigationContainer>
    );
};

const SplashScreen = ({ onFinish }: { onFinish: () => void }) => {
    const { colores } = useTheme();
    const fadeAnim = useState(new Animated.Value(0))[0];
    const scaleAnim = useState(new Animated.Value(0.5))[0];

    useEffect(() => {
        Animated.parallel([
            Animated.timing(fadeAnim, {
                toValue: 1,
                duration: 1000,
                useNativeDriver: true,
            }),
            Animated.spring(scaleAnim, {
                toValue: 1,
                friction: 4,
                useNativeDriver: true,
            }),
        ]).start();

        const timer = setTimeout(onFinish, 3500);
        return () => clearTimeout(timer);
    }, []);

    return (
        <View style={[styles.splashContainer, { backgroundColor: colores.fondo }]}>
            <Animated.View style={{ opacity: fadeAnim, transform: [{ scale: scaleAnim }], alignItems: 'center' }}>
                <Image source={require('./src/assets/img/logo-taskdashboard.png')} style={styles.logo} resizeMode="contain" />
                <Text style={[styles.splashMainText, { color: colores.texto }]}>Bienvenido ADSO 3145650</Text>
            </Animated.View>
            <Text style={[styles.splashSubText, { color: colores.textoSecundario }]}>
                Creado por Juan Jose Santanilla Medina
            </Text>
        </View>
    );
};

const AppContent = () => {
    const [showSplash, setShowSplash] = useState(true);

    if (showSplash) {
        return <SplashScreen onFinish={() => setShowSplash(false)} />;
    }

    return <AppNavigator />;
};

const App = () => (
    <ThemeProvider>
        <AuthProvider>
            <AppContent />
        </AuthProvider>
    </ThemeProvider>
);

export default App;

const styles = StyleSheet.create({
    splashContainer: { flex: 1, justifyContent: 'center', alignItems: 'center' },
    logo: { width: 150, height: 150, marginBottom: 20 },
    splashMainText: { fontSize: 24, fontWeight: 'bold', textAlign: 'center', marginTop: 10 },
    splashSubText: { position: 'absolute', bottom: 30, right: 20, fontSize: 12, fontStyle: 'italic' },
});
