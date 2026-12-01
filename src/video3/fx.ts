/** Flicker diagnosis only: render-time input prop mapFix, e.g. {"mapFix":"nomask,nobackdrop"}. Unset = unchanged. */
import {getInputProps} from 'remotion';

const SET = new Set(String((getInputProps() as {mapFix?: string}).mapFix ?? '').split(',').map((s) => s.trim()).filter(Boolean));
export const fx = (name: 'gopacity' | 'nomask' | 'nobackdrop' | 'noblend' | 'nograin' | 'noedge' | 'noglow' | 'noreveal'): boolean => SET.has(name);
