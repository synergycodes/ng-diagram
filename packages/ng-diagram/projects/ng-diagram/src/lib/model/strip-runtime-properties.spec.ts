import { describe, expect, it } from 'vitest';
import type { Edge } from '../../core/src';
import { stripEdgeRuntimeProperties } from './strip-runtime-properties';

describe('stripEdgeRuntimeProperties', () => {
  it('should strip selected from an edge', () => {
    const edge: Edge = { id: 'edge1', source: 'node1', target: 'node2', data: { label: 'Edge 1' }, selected: true };

    const result = stripEdgeRuntimeProperties(edge);

    expect(result).not.toHaveProperty('selected');
    expect(result).toEqual({ id: 'edge1', source: 'node1', target: 'node2', data: { label: 'Edge 1' } });
    expect(edge.selected).toBe(true);
  });
});
