// hook tareas — reactivo en tiempo real con observeWithColumns
import { useEffect, useState } from 'react';
import { database } from '../database';
import Task from '../database/models/Task';
import { useTaskStore } from '../store/taskStore';

export const useTasks = () => {
    const { filtroActivo, busqueda, orden } = useTaskStore();
    const [todasLasTareas, setTodasLasTareas] = useState<Task[]>([]);

    useEffect(() => {
        // observeWithColumns: re-emite cuando cambia 'completed' o 'attachment_uri'
        // en cualquier fila — esto es lo que activa el tiempo real
        const subscription = database
            .get<Task>('tasks')
            .query()
            .observeWithColumns(['completed', 'attachment_uri', 'title'])
            .subscribe(all => {
                setTodasLasTareas([...all]); // nuevo array para forzar re-render
            });
        return () => subscription.unsubscribe();
    }, []);

    // Filtrar según el filtro activo
    let tareasFiltradas = todasLasTareas;
    if (filtroActivo === 'completadas') {
        tareasFiltradas = todasLasTareas.filter(t => t.completed);
    } else if (filtroActivo === 'pendientes') {
        tareasFiltradas = todasLasTareas.filter(t => !t.completed);
    }

    // Filtro de búsqueda
    if (busqueda) {
        tareasFiltradas = tareasFiltradas.filter(t =>
            t.title.toLowerCase().includes(busqueda.toLowerCase())
        );
    }

    // Ordenar: pendientes primero en "todas", luego criterio seleccionado
    const sortedTasks = [...tareasFiltradas].sort((a, b) => {
        // En "todas": completadas siempre al fondo
        if (filtroActivo === 'todas' && a.completed !== b.completed) {
            return a.completed ? 1 : -1;
        }
        if (orden === 'recientes') {
            return b.createdAt - a.createdAt;
        } else if (orden === 'alfabetico') {
            return a.title.localeCompare(b.title);
        }
        return 0;
    });

    // Progreso global (siempre sobre todas las tareas)
    const totalCount = todasLasTareas.length;
    const completedCount = todasLasTareas.filter(t => t.completed).length;
    const pendingCount = totalCount - completedCount;
    const progreso = totalCount === 0 ? 0 : (completedCount / totalCount) * 100;

    return {
        tasks: sortedTasks,
        progreso,
        totalCount,
        completedCount,
        pendingCount,
    };
};
