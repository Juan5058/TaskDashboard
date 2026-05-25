import React, { useState } from 'react';
import { FlatList, RefreshControl, View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import ConfettiCannon from 'react-native-confetti-cannon';
import { TaskItem } from './TaskItem';
import { ProgressBar } from './ProgressBar';
import { useTasks } from '../hooks/useTasks';
import { syncService } from '../services/syncService';
import { useTaskStore } from '../store/taskStore';
import { useTheme } from '../context/ThemeContext';

export const TaskList = () => {
    const { tasks, progreso, totalCount, completedCount, pendingCount } = useTasks();
    const { filtroActivo, setFiltro } = useTaskStore();
    const { colores } = useTheme();
    const [refreshing, setRefreshing] = useState(false);
    const [showConfetti, setShowConfetti] = useState(false);

    React.useEffect(() => {
        if (progreso === 100 && totalCount > 0) {
            setShowConfetti(true);
        } else {
            setShowConfetti(false);
        }
    }, [progreso, totalCount]);

    const onRefresh = async () => {
        setRefreshing(true);
        await syncService.sync();
        setRefreshing(false);
    };

    const Filtros = () => (
        <View style={[styles.filtros, { backgroundColor: colores.fondo }]}>
            {(['pendientes', 'todas', 'completadas'] as const).map(f => {
                let count = totalCount;
                if (f === 'completadas') count = completedCount;
                if (f === 'pendientes') count = pendingCount;
                return (
                    <TouchableOpacity
                        key={f}
                        style={[
                            styles.tab,
                            { borderBottomColor: 'transparent' },
                            filtroActivo === f && { borderBottomColor: colores.primario },
                        ]}
                        onPress={() => setFiltro(f)}
                    >
                        <Text style={[
                            styles.tabTexto,
                            { color: colores.textoSecundario },
                            filtroActivo === f && { color: colores.primario },
                        ]}>
                            {f.charAt(0).toUpperCase() + f.slice(1)} ({count})
                        </Text>
                    </TouchableOpacity>
                );
            })}
        </View>
    );

    return (
        <View style={{ flex: 1 }}>
            <FlatList
                data={tasks}
                keyExtractor={item => item.id}
                renderItem={({ item }) => <TaskItem task={item} />}
                ListHeaderComponent={
                    <>
                        <ProgressBar total={totalCount} completadas={completedCount} progreso={progreso} />
                        <Filtros />
                    </>
                }
                ListEmptyComponent={
                    <View style={styles.empty}>
                        <Text style={[styles.emptyText, { color: colores.textoSecundario }]}>
                            {filtroActivo === 'completadas' ? '🎉 No hay tareas completadas' :
                             filtroActivo === 'pendientes' ? '✅ Todo al día' :
                             '📋 Sin tareas aún'}
                        </Text>
                    </View>
                }
                refreshControl={
                    <RefreshControl
                        refreshing={refreshing}
                        onRefresh={onRefresh}
                        tintColor={colores.primario}
                    />
                }
                contentContainerStyle={styles.lista}
            />
            {showConfetti && (
                <ConfettiCannon
                    count={100}
                    origin={{ x: -10, y: 0 }}
                    fadeOut={true}
                    explosionSpeed={350}
                    fallSpeed={3000}
                />
            )}
        </View>
    );
};

const styles = StyleSheet.create({
    lista: { paddingBottom: 20 },
    filtros: { flexDirection: 'row', paddingHorizontal: 16, marginBottom: 8 },
    tab: {
        flex: 1,
        paddingVertical: 8,
        alignItems: 'center',
        borderBottomWidth: 2,
    },
    tabTexto: { fontWeight: '600', fontSize: 13 },
    empty: { flex: 1, alignItems: 'center', paddingTop: 60 },
    emptyText: { fontSize: 16 },
});
