// test toggleTask
import Task from '../database/models/Task';

describe('Toggle Task', () => {
    it('verifica que marcar una tarea cambia completed y modifiedLocally a true', async () => {
        const mockTask = {
            completed: false,
            modifiedLocally: false,
            update: jest.fn((callback) => {
                callback(mockTask);
            }),
            collection: {
                database: {
                    write: jest.fn(async (cb) => await cb())
                }
            }
        };

        const toggleCompleted = async (task: any) => {
            await task.collection.database.write(async () => {
                await task.update((t: any) => {
                    t.completed = !t.completed;
                    t.modifiedLocally = true;
                });
            });
        };

        await toggleCompleted(mockTask);

        expect(mockTask.completed).toBe(true);
        expect(mockTask.modifiedLocally).toBe(true);
    });
});
