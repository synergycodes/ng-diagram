---
version: "since v1.3.0"
editUrl: false
next: false
prev: false
title: "stripEdgeRuntimeProperties"
---

> **stripEdgeRuntimeProperties**(`edge`): [`Edge`](/docs/api/types/model/edge/)

Strips runtime-computed properties from an edge
(`sourcePosition`, `targetPosition`, `measuredLabels`, `computedZIndex`, `computedHidden`, `_internalId`)
and its selection state (`selected`).

The runtime-computed properties are recomputed during initialization and stale values
from persistence cause the measurement system to skip fresh DOM measurement.

`selected` is dropped and never restored, so a loaded edge starts unselected.
To keep the selection of edges, use a custom strip function that wraps this one
and re-adds `selected: edge.selected`.

Free endpoints of dangling edges are the exception: when `source` or `target`
is empty, the corresponding `sourcePosition`/`targetPosition` is authored data
— the only source of truth for that endpoint — so it is preserved.

This is the default edge strip function used by [initializeModel](/docs/api/utilities/initializemodel/) and
[initializeModelAdapter](/docs/api/utilities/initializemodeladapter/). When providing a custom strip function, wrap
this one instead of reimplementing it so future runtime properties stay covered.

## Version History

| Version | Changes |
|---------|---------|
| v1.3.0  | Introduced |
| v1.4.1  | Also strips `selected` |

## Parameters

### edge

[`Edge`](/docs/api/types/model/edge/)

## Returns

[`Edge`](/docs/api/types/model/edge/)
