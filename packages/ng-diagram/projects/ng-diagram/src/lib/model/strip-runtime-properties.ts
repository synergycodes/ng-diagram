import type { Edge, Node } from '../../core/src';

/**
 * A function that removes runtime-computed properties from a node before
 * initialization or serialization.
 *
 * @public
 * @since 1.3.0
 * @category Types/Model
 */
export type StripNodeRuntimePropertiesFn = (node: Node) => Node;

/**
 * A function that removes runtime-computed properties from an edge before
 * initialization or serialization.
 *
 * @public
 * @since 1.3.0
 * @category Types/Model
 */
export type StripEdgeRuntimePropertiesFn = (edge: Edge) => Edge;

/**
 * Strips runtime-computed properties from a node
 * (`measuredPorts`, `measuredBounds`, `computedZIndex`, `computedHidden`, `_internalId`)
 * and its selection state (`selected`).
 *
 * The runtime-computed properties are recomputed during initialization and stale values
 * from persistence cause the measurement system to skip fresh DOM measurement.
 *
 * `selected` is dropped and never restored, so a loaded node starts unselected.
 * To keep the selection of nodes, use a custom strip function that wraps this one
 * and re-adds `selected: node.selected`.
 *
 * This is the default node strip function used by {@link initializeModel} and
 * {@link initializeModelAdapter}. When providing a custom strip function, wrap
 * this one instead of reimplementing it so future runtime properties stay covered.
 *
 * @public
 * @since 1.3.0
 * @category Utilities
 */
export function stripNodeRuntimeProperties(node: Node): Node {
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const { selected, measuredPorts, measuredBounds, computedZIndex, computedHidden, _internalId, ...rest } =
    node as Node & {
      _internalId?: unknown;
    };
  return rest;
}

/**
 * Strips runtime-computed properties from an edge
 * (`sourcePosition`, `targetPosition`, `measuredLabels`, `computedZIndex`, `computedHidden`, `_internalId`)
 * and its selection state (`selected`).
 *
 * The runtime-computed properties are recomputed during initialization and stale values
 * from persistence cause the measurement system to skip fresh DOM measurement.
 *
 * `selected` is dropped and never restored, so a loaded edge starts unselected.
 * To keep the selection of edges, use a custom strip function that wraps this one
 * and re-adds `selected: edge.selected`.
 *
 * Free endpoints of dangling edges are the exception: when `source` or `target`
 * is empty, the corresponding `sourcePosition`/`targetPosition` is authored data
 * — the only source of truth for that endpoint — so it is preserved.
 *
 * This is the default edge strip function used by {@link initializeModel} and
 * {@link initializeModelAdapter}. When providing a custom strip function, wrap
 * this one instead of reimplementing it so future runtime properties stay covered.
 *
 * ## Version History
 *
 * | Version | Changes |
 * |---------|---------|
 * | v1.3.0  | Introduced |
 * | v1.4.1  | Also strips `selected` |
 *
 * @public
 * @since 1.3.0
 * @category Utilities
 */
export function stripEdgeRuntimeProperties(edge: Edge): Edge {
  /* eslint-disable @typescript-eslint/no-unused-vars */
  const {
    selected,
    sourcePosition,
    targetPosition,
    measuredLabels,
    computedZIndex,
    computedHidden,
    _internalId,
    ...rest
  } = edge as Edge & {
    _internalId?: unknown;
  };
  /* eslint-enable @typescript-eslint/no-unused-vars */
  return {
    ...rest,
    ...(!edge.source && sourcePosition ? { sourcePosition } : {}),
    ...(!edge.target && targetPosition ? { targetPosition } : {}),
  };
}
