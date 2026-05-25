// hook busqueda
import { useTaskStore } from '../store/taskStore';

export const useSearch = () => {
    const busqueda = useTaskStore(state => state.busqueda);
    const setBusqueda = useTaskStore(state => state.setBusqueda);
    return { busqueda, setBusqueda };
};
