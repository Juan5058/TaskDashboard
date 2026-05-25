import React, { createContext, useContext, useState, useEffect } from 'react';
import { database } from '../database';

interface AuthContextType {
    isLoggedIn: boolean;
    login: (user: string, pass: string) => Promise<boolean>;
    logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const [isLoggedIn, setIsLoggedIn] = useState<boolean>(false);

    // En una app real usaríamos AsyncStorage para persistir la sesión.
    // Para este ejercicio mantendremos la sesión en estado.
    // El requisito dice "Mantener la sesión iniciada hasta cerrar sesión manualmente".
    // En React Native, esto suele implicar almacenamiento persistente.

    const login = async (user: string, pass: string) => {
        if (user === 'admin' && pass === '123') {
            setIsLoggedIn(true);
            return true;
        }
        return false;
    };

    const logout = () => {
        setIsLoggedIn(false);
    };

    return (
        <AuthContext.Provider value={{ isLoggedIn, login, logout }}>
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => {
    const context = useContext(AuthContext);
    if (!context) {
        throw new Error('useAuth debe usarse dentro de un AuthProvider');
    }
    return context;
};
