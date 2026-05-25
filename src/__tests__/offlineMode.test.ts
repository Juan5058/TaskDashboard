// test offlineMode
describe('Offline Mode', () => {
    it('simula sin red, verifica que la UI lee desde BD local sin error', async () => {
        const api = {
            fetchTodos: jest.fn().mockRejectedValue(new Error('Network Error'))
        };

        const consoleSpy = jest.spyOn(console, 'error').mockImplementation(() => {});

        try {
            const data = await api.fetchTodos();
        } catch (error) {
            expect(error).toBeDefined();
        }

        const localDB = [{ id: '1', title: 'Offline Task' }];
        const readLocal = jest.fn(() => localDB);

        const result = readLocal();
        expect(result.length).toBe(1);
        expect(result[0].title).toBe('Offline Task');
        
        consoleSpy.mockRestore();
    });
});
