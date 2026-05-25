// test upsertLogic
describe('Upsert Logic', () => {
    it('insertar tarea nueva, actualizar existente por id, no duplicar', () => {
        const localTasks = [
            { id: '1', todo: 'Tarea 1', completed: false, modifiedLocally: false },
            { id: '2', todo: 'Tarea 2', completed: true, modifiedLocally: true }
        ];

        const remoteTasks = [
            { id: '1', todo: 'Tarea 1 Updated', completed: true, userId: 1 },
            { id: '2', todo: 'Tarea 2 Remote', completed: false, userId: 1 },
            { id: '3', todo: 'Tarea 3', completed: false, userId: 2 }
        ];

        const tasksToCreate: any[] = [];
        const tasksToUpdate: any[] = [];

        remoteTasks.forEach(remote => {
            const local = localTasks.find(t => t.id === remote.id);
            if (local) {
                if (!local.modifiedLocally) {
                    tasksToUpdate.push({ ...local, todo: remote.todo, completed: remote.completed });
                }
            } else {
                tasksToCreate.push({ id: remote.id, todo: remote.todo, completed: remote.completed });
            }
        });

        expect(tasksToCreate.length).toBe(1);
        expect(tasksToCreate[0].id).toBe('3');
        expect(tasksToUpdate.length).toBe(1);
        expect(tasksToUpdate[0].todo).toBe('Tarea 1 Updated');
        expect(tasksToUpdate.find(t => t.id === '2')).toBeUndefined();
    });
});
