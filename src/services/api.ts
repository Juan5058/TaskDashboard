// api
export const api = {
    fetchTodos: async () => {
        const response = await fetch('https://dummyjson.com/todos');
        if (!response.ok) throw new Error('Error al obtener tareas');
        return response.json();
    }
};
