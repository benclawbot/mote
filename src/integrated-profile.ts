/** Optional conservative startup for shared-memory desktop GPUs.
 * This does not waive WebGPU feature/limit requirements; it only budgets resources.
 */
import type { Quality } from './quality.ts';

export const INTEGRATED = Object.freeze({
    room: 0.5,
    maxRoom: 1,
    families: 96,
    makingMs: 2,
    // Static terrain detail while resolution adapts. Keep the original morph,
    // temporal smoothing, lighting and shadows.
    quality: { inside: 0, ground: 0.65, shadows: 'all', smooth: true } as Quality,
    maximumWidth: 1920,
    maximumHeight: 1080,
    startStep: 3,
    highestStep: 2,
});

export function integratedSelected(profile: string | null, maxBufferGb: number | undefined): boolean {
    if (profile === 'integrated') return true;
    if (profile === 'desktop') return false;
    // Buffer limits are not VRAM. Use them only to identify constrained devices,
    // not to claim an adapter is integrated or to infer its memory capacity.
    return maxBufferGb !== undefined && maxBufferGb < 0.75;
}

export function profileRoom(wanted: number, largest: number, integrated: boolean): number {
    if (!Number.isFinite(largest) || largest < 0.1) return 0;
    const fallback = integrated ? INTEGRATED.room : 2;
    const request = Number.isFinite(wanted) && wanted > 0 ? wanted : fallback;
    return Math.min(largest, Math.max(0.1, request), integrated ? INTEGRATED.maxRoom : Infinity);
}

export function outputSize(width: number, height: number, integrated: boolean): [number, number] {
    const w = Math.max(8, width), h = Math.max(8, height);
    const scale = integrated ? Math.min(1, INTEGRATED.maximumWidth / w, INTEGRATED.maximumHeight / h) : 1;
    return [Math.max(8, Math.round(w * scale)), Math.max(8, Math.round(h * scale))];
}
