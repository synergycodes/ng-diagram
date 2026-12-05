---
version: "since v0.8.0"
editUrl: false
next: false
prev: false
title: "NgDiagramService"
---

The `NgDiagramService` provides advanced access to the diagram's core API,
including configuration, layout, event management, routing, transactions, and more.

## Example usage
```typescript
private ngDiagramService = inject(NgDiagramService);

// Check if diagram is initialized (reactive signal)
effect(() => {
  if (this.ngDiagramService.isInitialized()) {
    console.log('Diagram ready!');
  }
});

// Access reactive config
const isDebugMode = this.ngDiagramService.config().debugMode;

// Update configuration
this.ngDiagramService.updateConfig({ debugMode: true });
```

## Extends

- `NgDiagramBaseService`

## Properties

### actionState

> `readonly` **actionState**: `Signal`\<`Readonly`\<[`ActionState`](/docs/api/internals/actionstate/)\>\>

Reactive signal that tracks the current action state (readonly).
This signal is managed internally by the diagram and updates automatically
when actions like resizing, rotating, or linking start/end.

 - This property cannot be modified directly.

***

### config

> `readonly` **config**: `Signal`\<`Readonly`\<`DeepPartial`\<[`FlowConfig`](/docs/api/types/configuration/flowconfig/)\>\>\>

Reactive signal that tracks the current configuration (readonly).
To update the configuration, use [updateConfig](/docs/api/services/ngdiagramservice/#updateconfig).

***

### isInitialized

> **isInitialized**: `Signal`\<`boolean`\>

Returns whether the diagram is fully initialized and all elements are measured.
This signal is set to `true` when the `diagramInit` event fires.
It turns `false` again when a new model is set and when `<ng-diagram>` is destroyed
(since 1.4.1; before, it stayed `true` after destroy).

## Methods

### addEventListener()

> **addEventListener**\<`K`\>(`event`, `callback`): `UnsubscribeFn`

Add an event listener for a diagram event.

#### Type Parameters

##### K

`K` *extends* keyof [`DiagramEventMap`](/docs/api/types/events/diagrameventmap/)

#### Parameters

##### event

`K`

The event name.

##### callback

`EventListener`\<[`DiagramEventMap`](/docs/api/types/events/diagrameventmap/)\[`K`\]\>

The callback to invoke when the event is emitted.

#### Returns

`UnsubscribeFn`

A function to unsubscribe.

#### Example

```ts
const unsubscribe = ngDiagramService.addEventListener('selectionChanged', (event) => {
  console.log('Selection changed', event.selectedNodes);
});
```

***

### addEventListenerOnce()

> **addEventListenerOnce**\<`K`\>(`event`, `callback`): `UnsubscribeFn`

Add an event listener that will only fire once.

#### Type Parameters

##### K

`K` *extends* keyof [`DiagramEventMap`](/docs/api/types/events/diagrameventmap/)

#### Parameters

##### event

`K`

The event name.

##### callback

`EventListener`\<[`DiagramEventMap`](/docs/api/types/events/diagrameventmap/)\[`K`\]\>

The callback to invoke when the event is emitted.

#### Returns

`UnsubscribeFn`

A function to unsubscribe.

#### Example

```ts
ngDiagramService.addEventListenerOnce('diagramInit', (event) => {
  console.log('Diagram initialized', event);
});
```

***

### areEventsEnabled()

> **areEventsEnabled**(): `boolean`

Check if event emissions are enabled.

#### Returns

`boolean`

True if events are enabled.

***

### cancelActiveInteraction()

> **cancelActiveInteraction**(): `Promise`\<`boolean`\>

Aborts the in-progress gesture (linking, drag, resize, rotate or pan):
removes its listeners immediately, restores the state it modified
(positions, size, angle, temporary edge — the viewport is not rolled
back) and fires the corresponding "ended" event with the `cancelled`
reason.

No-op when nothing is active, when the gesture is already completing, or
while a transaction is active (refused with a console warning — cancel
after it settles).

Bound to Escape by default via the `cancelInteraction` shortcut action —
see [configureShortcuts](/docs/api/utilities/configureshortcuts/).

#### Returns

`Promise`\<`boolean`\>

Promise resolving to whether anything was torn down

#### Example

```typescript
ngDiagramService.cancelActiveInteraction();
```

#### Since

1.3.0

***

### getDefaultRouting()

> **getDefaultRouting**(): `string`

Gets the current default routing name.

#### Returns

`string`

Name of the default routing.

***

### getEnvironment()

> **getEnvironment**(): [`EnvironmentInfo`](/docs/api/internals/environmentinfo/)

Gets the current environment information.

#### Returns

[`EnvironmentInfo`](/docs/api/internals/environmentinfo/)

The environment info object.

***

### getRegisteredRoutings()

> **getRegisteredRoutings**(): `string`[]

Gets all registered routing names.

#### Returns

`string`[]

Array of registered routing names.

***

### hasEventListeners()

> **hasEventListeners**(`event`): `boolean`

Check if there are any listeners for an event.

#### Parameters

##### event

keyof [`DiagramEventMap`](/docs/api/types/events/diagrameventmap/)

The event name.

#### Returns

`boolean`

True if there are listeners.

#### Example

```ts
if (ngDiagramService.hasEventListeners('selectionChanged')) {
  // There are listeners for selection changes
}
```

***

### invalidateMeasurements()

> **invalidateMeasurements**(`options?`): `Promise`\<`void`\>

Forces re-measurement of diagram elements via ResizeObserver.

When called with no arguments, all nodes, ports, and edge labels are re-measured.
When called with specific options, only the targeted elements are re-measured.
Invalidating a node also re-measures all its ports.

#### Parameters

##### options?

[`InvalidateMeasurementsOptions`](/docs/api/other/invalidatemeasurementsoptions/)

Optional. Specifies which elements to re-measure.

#### Returns

`Promise`\<`void`\>

A promise that resolves once the triggered re-measurements have settled —
the invalidated elements' `size`, `measuredPorts` and `measuredLabels` then read
fresh (returned since 1.3.0; safe to ignore).

#### Remarks

Resolution is settle-based, like the transaction `waitForMeasurements` option: a
discovery window opens and a rolling debounce waits for measurements to stop.

- The promise never hangs: an element that delivers no new measurement (unmounted,
  zero-size, or unchanged) settles on window expiry; when nothing matching the
  request is observed, it resolves immediately.
- Concurrent measurements settle together with these, and updates in flight at
  call time are waited out, so the promise may resolve slightly later.
- Do not await this inside an active transaction (re-measurements apply only at
  commit, so the promise resolves before the fresh geometry lands) or inside a
  middleware (the update pipeline is not re-entrant — the await deadlocks).
  Fire-and-forget is safe in both.

#### Example

```ts
// Re-measure specific nodes (including their ports) and wait for fresh geometry
await ngDiagramService.invalidateMeasurements({ nodes: [{ nodeId: 'node-1' }] });

// Re-measure labels on specific edges
await ngDiagramService.invalidateMeasurements({ edges: [{ edgeId: 'edge-1' }] });

// Re-measure the entire diagram, fire-and-forget
ngDiagramService.invalidateMeasurements();
```

#### Since

1.2.3

***

### registerMiddleware()

> **registerMiddleware**(`middleware`): () => `void`

Registers a new middleware in the chain.

#### Parameters

##### middleware

[`Middleware`](/docs/api/types/middleware/middleware/)

Middleware to register.

#### Returns

Function to unregister the middleware.

() => `void`

***

### registerRouting()

> **registerRouting**(`routing`): `void`

Registers a custom routing implementation.

#### Parameters

##### routing

[`EdgeRouting`](/docs/api/types/routing/edgerouting/)

Routing implementation to register.

#### Returns

`void`

#### Example

```ts
const customRouting: Routing = {
  name: 'custom',
  computePoints: (source, target) => [...],
  computeSvgPath: (points) => '...'
};
ngDiagramService.registerRouting(customRouting);
```

***

### removeAllEventListeners()

> **removeAllEventListeners**(): `void`

Remove all event listeners.

#### Returns

`void`

#### Example

```ts
ngDiagramService.removeAllEventListeners();
```

***

### removeEventListener()

> **removeEventListener**\<`K`\>(`event`, `callback?`): `void`

Remove an event listener.

#### Type Parameters

##### K

`K` *extends* keyof [`DiagramEventMap`](/docs/api/types/events/diagrameventmap/)

#### Parameters

##### event

`K`

The event name.

##### callback?

`EventListener`\<[`DiagramEventMap`](/docs/api/types/events/diagrameventmap/)\[`K`\]\>

Optional specific callback to remove.

#### Returns

`void`

#### Example

```ts
// Remove all listeners for an event
ngDiagramService.removeEventListener('selectionChanged');

// Remove a specific listener
ngDiagramService.removeEventListener('selectionChanged', myCallback);
```

***

### setDefaultRouting()

> **setDefaultRouting**(`name`): `void`

Sets the default routing to use when not specified on edges.

#### Parameters

##### name

`string`

Name of the routing to set as default.

#### Returns

`void`

***

### setEventsEnabled()

> **setEventsEnabled**(`enabled`): `void`

Enable or disable event emissions.

#### Parameters

##### enabled

`boolean`

Whether events should be emitted.

#### Returns

`void`

#### Example

```ts
// Disable all events
ngDiagramService.setEventsEnabled(false);

// Re-enable events
ngDiagramService.setEventsEnabled(true);
```

***

### startLinking()

> **startLinking**(`node`, `portId?`): `void`

Call this method to start linking from your custom logic.

#### Parameters

##### node

[`Node`](/docs/api/types/model/node/)

The node from which the linking starts.

##### portId?

`string`

The port ID from which the linking starts. Creates a floating edge when undefined.

#### Returns

`void`

***

### startLinkingFromPosition()

> **startLinkingFromPosition**(`position`): `void`

Starts drawing an edge from a position on the canvas instead of from a
node, for example from a context menu action. The free end of the edge
follows the pointer until a click finishes the draw: a click on a port
connects the edge to that port, and a click on empty canvas leaves both
ends free (a dual dangling edge), kept when `danglingEdges.shouldKeepOnDrop`
allows it.

Requires `danglingEdges.enabled`, because an edge drawn from a position
has no source node and is therefore a dangling edge. With the feature off,
the call is ignored and a console warning is logged.

#### Parameters

##### position

[`Point`](/docs/api/types/geometry/point/)

The position in flow (diagram) coordinates where the edge starts.

#### Returns

`void`

#### Since

1.4.0

***

### transaction()

#### Call Signature

> **transaction**(`callback`): `Promise`\<[`TransactionResult`](/docs/api/types/middleware/transactionresult/)\>

##### Parameters

###### callback

() => `Promise`\<`void`\>

The async function to execute within the transaction.

##### Returns

`Promise`\<[`TransactionResult`](/docs/api/types/middleware/transactionresult/)\>

A promise that resolves with the transaction result.

##### Since

0.9.0

Executes an async function within a transaction context.
All state updates within the callback are batched and applied atomically.

##### Example

```ts
// Async transaction with data fetching
await this.ngDiagramService.transaction(async () => {
  const nodes = await fetchNodesFromServer();
  this.ngDiagramModelService.addNodes(node);
});
```

#### Call Signature

> **transaction**(`callback`, `options`): `Promise`\<[`TransactionResult`](/docs/api/types/middleware/transactionresult/)\>

##### Parameters

###### callback

() => `Promise`\<`void`\>

The async function to execute within the transaction.

###### options

[`TransactionOptions`](/docs/api/types/middleware/transactionoptions/)

Transaction options.

##### Returns

`Promise`\<[`TransactionResult`](/docs/api/types/middleware/transactionresult/)\>

A promise that resolves with the transaction result.

##### Since

0.9.0

Executes an async function within a transaction context with options.
All state updates within the callback are batched and applied atomically.

##### Example

```ts
// Async transaction that waits for measurements
await this.ngDiagramService.transaction(async () => {
  const nodes = await fetchNodesFromServer();
  this.ngDiagramModelService.addNodes(nodes);
}, { waitForMeasurements: true });
```

#### Call Signature

> **transaction**(`callback`): `Promise`\<[`TransactionResult`](/docs/api/types/middleware/transactionresult/)\>

Executes a function within a transaction context.
All state updates within the callback are batched and applied atomically.

##### Parameters

###### callback

() => `void`

The function to execute within the transaction.

##### Returns

`Promise`\<[`TransactionResult`](/docs/api/types/middleware/transactionresult/)\>

A promise that resolves with the transaction result once the
transaction has been committed to the model (returned since 1.3.0; safe to
ignore when not needed).

##### Example

```ts
this.ngDiagramService.transaction(() => {
  this.ngDiagramModelService.addNodes([node1, node2]);
  this.ngDiagramModelService.addEdges([edge1]);
});
```

#### Call Signature

> **transaction**(`callback`, `options`): `Promise`\<[`TransactionResult`](/docs/api/types/middleware/transactionresult/)\>

##### Parameters

###### callback

() => `void`

The function to execute within the transaction.

###### options

[`TransactionOptions`](/docs/api/types/middleware/transactionoptions/)

Transaction options.

##### Returns

`Promise`\<[`TransactionResult`](/docs/api/types/middleware/transactionresult/)\>

A promise that resolves with the transaction result.

##### Since

0.9.0

Executes a function within a transaction context with options.
All state updates within the callback are batched and applied atomically.

##### Example

```ts
// Transaction that waits for measurements to complete
await this.ngDiagramService.transaction(() => {
  this.ngDiagramModelService.addNodes([node1, node2]);
}, { waitForMeasurements: true });
```

***

### unregisterMiddleware()

> **unregisterMiddleware**(`name`): `void`

Unregister a middleware from the chain.

#### Parameters

##### name

`string`

Name of the middleware to unregister.

#### Returns

`void`

***

### unregisterRouting()

> **unregisterRouting**(`name`): `void`

Unregisters a routing implementation.

#### Parameters

##### name

`string`

Name of the routing to unregister.

#### Returns

`void`

***

### updateConfig()

> **updateConfig**(`config`): `void`

Updates the current configuration.

#### Parameters

##### config

`Partial`\<[`NgDiagramConfig`](/docs/api/types/configuration/ngdiagramconfig/)\>

Partial configuration object containing properties to update.

#### Returns

`void`

#### Example

```ts
// Enable debug mode
this.ngDiagramService.updateConfig({ debugMode: true });
```
