// test progressCalculation
import { calcularProgreso } from '../utils/progressCalc';

describe('Progress Calculation', () => {
    it('3 completadas de 10 = 30%, 10 de 10 = 100%, 0 de 0 = 0%', () => {
        expect(calcularProgreso(10, 3)).toBe(30);
        expect(calcularProgreso(10, 10)).toBe(100);
        expect(calcularProgreso(0, 0)).toBe(0);
        expect(calcularProgreso(5, 0)).toBe(0);
    });
});
