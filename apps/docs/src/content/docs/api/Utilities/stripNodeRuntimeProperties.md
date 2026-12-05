---
version: "since v1.3.0"
editUrl: false
next: false
prev: false
title: "stripNodeRuntimeProperties"
---

> **stripNodeRuntimeProperties**(`node`): [`Node`](/docs/api/types/model/node/)

Strips runtime-computed properties from a node
(`measuredPorts`, `measuredBounds`, `computedZIndex`, `computedHidden`, `_internalId`)
and its selection state (`selected`).

The runtime-computed properties are recomputed during initialization and stale values
from persistence cause the measurement system to skip fresh DOM measurement.

`selected` is dropped and never restored, so a loaded node starts unselected.
To keep the selection of nodes, use a custom strip function that wraps this one
and re-adds `selected: node.selected`.

This is the default node strip function used by [initializeModel](/docs/api/utilities/initializemodel/) and
[initializeModelAdapter](/docs/api/utilities/initializemodeladapter/). When providing a custom strip function, wrap
this one instead of reimplementing it so future runtime properties stay covered.

## Parameters

### node

[`Node`](/docs/api/types/model/node/)

## Returns

[`Node`](/docs/api/types/model/node/)
