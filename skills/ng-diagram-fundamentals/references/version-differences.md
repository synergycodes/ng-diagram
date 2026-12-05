# Version differences

Behavior that changed between versions, so you can tell what an older installed version does differently from what the skills describe.

| Version | Change | Earlier versions |
| --- | --- | --- |
| 1.4.1 | Edges lose `selected` on load (`initializeModel()`, `initializeModelAdapter()`) and in `toJSON()` of the default model, like nodes. | 1.4.0 and earlier keep edge `selected`, so saved edges come back selected. |
