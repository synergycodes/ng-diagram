# Version differences

Behavior that changed between versions, so you can tell what an older installed version does differently from what the skills describe.

| Version | Change | Earlier versions |
| --- | --- | --- |
| 1.4.1 | `stripEdgeRuntimeProperties()` removes `selected`, like nodes, so edges lose it on load (`initializeModel()`, `initializeModelAdapter()`), in `toJSON()` of the default model and in a custom adapter's `toJSON()` that calls it. | 1.4.0 and earlier keep edge `selected`, so saved edges come back selected. |
