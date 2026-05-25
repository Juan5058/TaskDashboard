// store
import { create } from 'zustand';

interface TaskState {
    filtroActivo: 'todas' | 'completadas' | 'pendientes';
    setFiltro: (filtro: 'todas' | 'completadas' | 'pendientes') => void;
    busqueda: string;
    setBusqueda: (busqueda: string) => void;
    orden: 'recientes' | 'alfabetico' | 'pendientes';
    setOrden: (orden: 'recientes' | 'alfabetico' | 'pendientes') => void;
}

export const useTaskStore = create<TaskState>((set) => ({
    filtroActivo: 'pendientes',
    setFiltro: (filtro) => set({ filtroActivo: filtro }),
    busqueda: '',
    setBusqueda: (busqueda) => set({ busqueda }),
    orden: 'recientes',
    setOrden: (orden) => set({ orden }),
}));
