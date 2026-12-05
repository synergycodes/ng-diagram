---
version: "since v1.3.0"
editUrl: false
next: false
prev: false
title: "InitializeModelOptions"
---

Options for [initializeModel](/docs/api/utilities/initializemodel/) and [initializeModelAdapter](/docs/api/utilities/initializemodeladapter/).

## Properties

### stripEdgeRuntimeProperties?

> `optional` **stripEdgeRuntimeProperties?**: [`StripEdgeRuntimePropertiesFn`](/docs/api/types/model/stripedgeruntimepropertiesfn/)

Replaces the function that strips runtime-computed properties from edges
during initialization (and, for the default model created by
[initializeModel](/docs/api/utilities/initializemodel/), during `toJSON()` serialization).

⚠️ **Use at your own risk.** The default ([stripEdgeRuntimeProperties](/docs/api/utilities/stripedgeruntimeproperties/))
exists because stale runtime values (`sourcePosition`, `targetPosition`,
`measuredLabels`, `computedZIndex`, `computedHidden`, `_internalId`) loaded from persistence
can and probably will break the diagram — e.g. edges rendered at outdated
positions or duplicated internal ids. The default already preserves the
authored free-endpoint position of a dangling edge (empty `source`/`target`),
so keeping `sourcePosition`/`targetPosition` yourself is not needed for that.
Overriding this function and keeping such properties is unsupported
territory; prefer wrapping the default and re-adding only the properties
you know you need.

The default also drops `selected`, so edges load unselected. To keep the
selection of edges, wrap the default and re-add `selected: edge.selected`.

***

### stripNodeRuntimeProperties?

> `optional` **stripNodeRuntimeProperties?**: [`StripNodeRuntimePropertiesFn`](/docs/api/types/model/stripnoderuntimepropertiesfn/)

Replaces the function that strips runtime-computed properties from nodes
during initialization (and, for the default model created by
[initializeModel](/docs/api/utilities/initializemodel/), during `toJSON()` serialization).

⚠️ **Use at your own risk.** The default ([stripNodeRuntimeProperties](/docs/api/utilities/stripnoderuntimeproperties/))
exists because stale runtime values (`measuredPorts`,
`measuredBounds`, `computedZIndex`, `computedHidden`, `_internalId`) loaded from persistence
can and probably will break the diagram — e.g. skipped DOM measurements,
wrong z-ordering, or duplicated internal ids. Overriding this function and
keeping such properties is unsupported territory; prefer wrapping the
default and re-adding only the properties you know you need.

The default also drops `selected`, so nodes load unselected. To keep the
selection of nodes, wrap the default and re-add `selected: node.selected`.
