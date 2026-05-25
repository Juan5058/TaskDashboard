// util progreso
export function calcularProgreso(total: number, completadas: number): number {
    if (total === 0) return 0;
    return (completadas / total) * 100;
}
