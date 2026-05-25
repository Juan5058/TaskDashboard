// hook sort
import { useTaskStore } from '../store/taskStore';

export const useSort = () => {
    const orden = useTaskStore(state => state.orden);
    const setOrden = useTaskStore(state => state.setOrden);
    return { orden, setOrden };
};
