// sincronizacion
import { database } from '../database';
import { api } from './api';
import Task from '../database/models/Task';

export const syncService = {
    sync: async (): Promise<void> => {
        try {
            const data = await api.fetchTodos();
            const remoteTodos: any[] = data.todos ?? [];

            await database.write(async () => {
                const tasksCollection = database.get<Task>('tasks');
                const localTasks = await tasksCollection.query().fetch();

                const tasksToCreate: any[] = [];
                const tasksToUpdate: any[] = [];

                remoteTodos.forEach(remote => {
                    const local = localTasks.find(t => t.id === remote.id.toString());
                    if (local) {
                        if (!local.modifiedLocally) {
                            tasksToUpdate.push(
                                local.prepareUpdate(task => {
                                    task.title = remote.todo;
                                    task.completed = remote.completed;
                                    task.userId = remote.userId;
                                })
                            );
                        }
                    } else {
                        tasksToCreate.push(
                            tasksCollection.prepareCreate(task => {
                                task._raw.id = remote.id.toString();
                                task.title = remote.todo;
                                task.completed = remote.completed;
                                task.modifiedLocally = false;
                                task.userId = remote.userId;
                            })
                        );
                    }
                });

                await database.batch(...tasksToCreate, ...tasksToUpdate);
            });
        } catch (error: any) {
            // Error de red esperado en desarrollo/emulador — solo log, sin banner al usuario
            const isNetworkError =
                error?.message?.includes('Network request failed') ||
                error?.message?.includes('fetch') ||
                error?.name === 'TypeError';

            if (isNetworkError) {
                console.log('[Sync] Sin conexión, usando datos locales.');
            } else {
                console.error('[Sync] Error inesperado:', error);
            }
        }
    },
};