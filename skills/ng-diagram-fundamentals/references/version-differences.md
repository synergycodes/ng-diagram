# ng-diagram version differences

Behavior that changed between versions, so you can tell what an app on an older installed version sees.

| Version | Change | Earlier versions |
| --- | --- | --- |
| 1.4.1 | `NgDiagramService.isInitialized()` turns `false` when `<ng-diagram>` is destroyed (`@if`, tab or route change), so effects that read it run again. In `ngOnDestroy` of the host it is already `false`. A `<ng-diagram-minimap>` (or a custom minimap gated on `isInitialized()`) left next to the removed diagram shows an empty panel without zoom controls. | It stays `true` after `<ng-diagram>` is destroyed; service calls then throw `[ngDiagram] Library engine not initialized yet.` A minimap left next to the removed diagram keeps its last drawing and zoom controls. |
| 1.4.1 | After a `[model]` switch, `NgDiagramService.actionState()` shows the new model's action state as soon as the diagram is initialized again (for example `copyPaste` is `undefined` until the first copy). | It keeps the previous model's action state, for example `copyPaste`, until the new engine changes its action state, so a Paste item enabled from `actionState().copyPaste` stays enabled and pastes nothing. |
