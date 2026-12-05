import { computed, effect, inject, Injectable, Signal, signal, untracked } from '@angular/core';
import {
  ActionState,
  DiagramEventMap,
  EdgeRouting,
  EnvironmentInfo,
  EventListener,
  Middleware,
  Node,
  Point,
  TransactionCallback,
  TransactionOptions,
  TransactionResult,
  UnsubscribeFn,
} from '../../core/src';
import { ManualLinkingService } from '../services/input-events/manual-linking.service';
import { BatchResizeObserverService } from '../services/flow-resize-observer/batched-resize-observer.service';
import { RendererService } from '../services/renderer/renderer.service';
import { InvalidateMeasurementsOptions, NgDiagramConfig } from '../types';
import { NgDiagramBaseService } from './ng-diagram-base.service';

/**
 * The `NgDiagramService` provides advanced access to the diagram's core API,
 * including configuration, layout, event management, routing, transactions, and more.
 *
 * ## Example usage
 * ```typescript
 * private ngDiagramService = inject(NgDiagramService);
 *
 * // Check if diagram is initialized (reactive signal)
 * effect(() => {
 *   if (this.ngDiagramService.isInitialized()) {
 *     console.log('Diagram ready!');
 *   }
 * });
 *
 * // Access reactive config
 * const isDebugMode = this.ngDiagramService.config().debugMode;
 *
 * // Update configuration
 * this.ngDiagramService.updateConfig({ debugMode: true });
 * ```
 *
 * @public
 * @since 0.8.0
 * @category Services
 */
@Injectable()
export class NgDiagramService extends NgDiagramBaseService {
  private readonly manualLinkingService = inject(ManualLinkingService);
  private readonly batchResizeObserver = inject(BatchResizeObserverService);
  private readonly renderer = inject(RendererService);

  // ==============================
  // Reactive State (Signals)
  // ==============================

  /**
   * Returns whether the diagram is fully initialized and all elements are measured.
   * This signal is set to `true` when the `diagramInit` event fires.
   * It turns `false` again when a new model is set and when `<ng-diagram>` is destroyed
   * (since 1.4.1; before, it stayed `true` after destroy).
   */
  isInitialized = this.renderer.isInitialized.asReadonly();

  private config$ = signal<Readonly<NgDiagramConfig>>({});
  /**
   * Reactive signal that tracks the current configuration (readonly).
   * To update the configuration, use {@link updateConfig}.
   */
  readonly config = this.config$.asReadonly();

  private actionState$ = signal<Readonly<ActionState>>({});
  /**
   * Reactive signal that tracks the current action state (readonly).
   * This signal is managed internally by the diagram and updates automatically
   * when actions like resizing, rotating, or linking start/end.
   *
   * @readonly - This property cannot be modified directly.
   */
  readonly actionState: Signal<Readonly<ActionState>> = computed(() => {
    const state = this.actionState$();
    return this.isInitialized() ? { ...this.flowCore.actionStateManager.getState() } : state;
  });

  constructor() {
    super();
    effect(() => {
      if (this.isInitialized()) {
        // Angular 18 backward compatibility
        untracked(() => {
          this.config$.set(this.flowCore.config);
        });
      }
    });

    effect((onCleanup) => {
      if (!this.isInitialized()) return;

      const flowCore = this.flowCore;

      // Angular 18 backward compatibility
      untracked(() => {
        this.actionState$.set({ ...flowCore.actionStateManager.getState() });
      });

      const unsubscribe = flowCore.eventManager.on('actionStateChanged', (event) => {
        // Angular 18 backward compatibility
        untracked(() => {
          this.actionState$.set(event.actionState);
        });
      });

      onCleanup(() => unsubscribe());
    });
  }

  // ==============================
  // Configuration
  // ==============================

  /**
   * Updates the current configuration.
   * @param config Partial configuration object containing properties to update.
   * @example
   * // Enable debug mode
   * this.ngDiagramService.updateConfig({ debugMode: true });
   */
  updateConfig(config: Partial<NgDiagramConfig>) {
    this.flowCore.updateConfig(config);
    this.config$.set(this.flowCore.config);
  }

  // ==============================
  // Queries
  // ==============================

  /**
   * Gets the current environment information.
   * @returns The environment info object.
   */
  getEnvironment(): EnvironmentInfo {
    return this.flowCore.getEnvironment();
  }

  // ==============================
  // Middleware
  // ==============================

  /**
   * Registers a new middleware in the chain.
   * @param middleware Middleware to register.
   * @returns Function to unregister the middleware.
   */
  registerMiddleware(middleware: Middleware): () => void {
    return this.flowCore.registerMiddleware(middleware);
  }

  /**
   * Unregister a middleware from the chain.
   * @param name Name of the middleware to unregister.
   */
  unregisterMiddleware(name: string): void {
    this.flowCore.unregisterMiddleware(name);
  }

  // ==============================
  // Edge Routing
  // ==============================

  /**
   * Registers a custom routing implementation.
   * @param routing Routing implementation to register.
   * @example
   * const customRouting: Routing = {
   *   name: 'custom',
   *   computePoints: (source, target) => [...],
   *   computeSvgPath: (points) => '...'
   * };
   * ngDiagramService.registerRouting(customRouting);
   */
  registerRouting(routing: EdgeRouting): void {
    this.flowCore.edgeRoutingManager.registerRouting(routing);
  }

  /**
   * Unregisters a routing implementation.
   * @param name Name of the routing to unregister.
   */
  unregisterRouting(name: string): void {
    this.flowCore.edgeRoutingManager.unregisterRouting(name);
  }

  /**
   * Gets all registered routing names.
   * @returns Array of registered routing names.
   */
  getRegisteredRoutings(): string[] {
    return this.flowCore.edgeRoutingManager.getRegisteredRoutings();
  }

  /**
   * Sets the default routing to use when not specified on edges.
   * @param name Name of the routing to set as default.
   */
  setDefaultRouting(name: string): void {
    this.flowCore.edgeRoutingManager.setDefaultRouting(name);
  }

  /**
   * Gets the current default routing name.
   * @returns Name of the default routing.
   */
  getDefaultRouting(): string {
    return this.flowCore.edgeRoutingManager.getDefaultRouting();
  }

  // ==============================
  // Manual Linking
  // ==============================

  /**
   * Call this method to start linking from your custom logic.
   * @param node The node from which the linking starts.
   * @param portId The port ID from which the linking starts. Creates a floating edge when undefined.
   */
  startLinking(node: Node, portId?: string) {
    this.manualLinkingService.startLinking(node, portId);
  }

  /**
   * Starts drawing an edge from a position on the canvas instead of from a
   * node, for example from a context menu action. The free end of the edge
   * follows the pointer until a click finishes the draw: a click on a port
   * connects the edge to that port, and a click on empty canvas leaves both
   * ends free (a dual dangling edge), kept when `danglingEdges.shouldKeepOnDrop`
   * allows it.
   *
   * Requires `danglingEdges.enabled`, because an edge drawn from a position
   * has no source node and is therefore a dangling edge. With the feature off,
   * the call is ignored and a console warning is logged.
   *
   * @param position The position in flow (diagram) coordinates where the edge starts.
   * @since 1.4.0
   */
  startLinkingFromPosition(position: Point) {
    this.manualLinkingService.startLinkingFromPosition(position);
  }

  // ==============================
  // Interaction Control
  // ==============================

  /**
   * Aborts the in-progress gesture (linking, drag, resize, rotate or pan):
   * removes its listeners immediately, restores the state it modified
   * (positions, size, angle, temporary edge — the viewport is not rolled
   * back) and fires the corresponding "ended" event with the `cancelled`
   * reason.
   *
   * No-op when nothing is active, when the gesture is already completing, or
   * while a transaction is active (refused with a console warning — cancel
   * after it settles).
   *
   * Bound to Escape by default via the `cancelInteraction` shortcut action —
   * see {@link configureShortcuts}.
   *
   * @example
   * ```typescript
   * ngDiagramService.cancelActiveInteraction();
   * ```
   *
   * @returns Promise resolving to whether anything was torn down
   *
   * @since 1.3.0
   */
  cancelActiveInteraction(): Promise<boolean> {
    return this.flowCore.cancelActiveInteraction();
  }

  // ==============================
  // Event Management
  // ==============================

  /**
   * Add an event listener for a diagram event.
   * @param event The event name.
   * @param callback The callback to invoke when the event is emitted.
   * @returns A function to unsubscribe.
   * @example
   * const unsubscribe = ngDiagramService.addEventListener('selectionChanged', (event) => {
   *   console.log('Selection changed', event.selectedNodes);
   * });
   */
  addEventListener<K extends keyof DiagramEventMap>(
    event: K,
    callback: EventListener<DiagramEventMap[K]>
  ): UnsubscribeFn {
    return this.flowCore.eventManager.on(event, callback);
  }

  /**
   * Add an event listener that will only fire once.
   * @param event The event name.
   * @param callback The callback to invoke when the event is emitted.
   * @returns A function to unsubscribe.
   * @example
   * ngDiagramService.addEventListenerOnce('diagramInit', (event) => {
   *   console.log('Diagram initialized', event);
   * });
   */
  addEventListenerOnce<K extends keyof DiagramEventMap>(
    event: K,
    callback: EventListener<DiagramEventMap[K]>
  ): UnsubscribeFn {
    return this.flowCore.eventManager.once(event, callback);
  }

  /**
   * Remove an event listener.
   * @param event The event name.
   * @param callback Optional specific callback to remove.
   * @example
   * // Remove all listeners for an event
   * ngDiagramService.removeEventListener('selectionChanged');
   *
   * // Remove a specific listener
   * ngDiagramService.removeEventListener('selectionChanged', myCallback);
   */
  removeEventListener<K extends keyof DiagramEventMap>(event: K, callback?: EventListener<DiagramEventMap[K]>): void {
    this.flowCore.eventManager.off(event, callback);
  }

  /**
   * Remove all event listeners.
   * @example
   * ngDiagramService.removeAllEventListeners();
   */
  removeAllEventListeners(): void {
    this.flowCore.eventManager.offAll();
  }

  /**
   * Enable or disable event emissions.
   * @param enabled Whether events should be emitted.
   * @example
   * // Disable all events
   * ngDiagramService.setEventsEnabled(false);
   *
   * // Re-enable events
   * ngDiagramService.setEventsEnabled(true);
   */
  setEventsEnabled(enabled: boolean): void {
    this.flowCore.eventManager.setEnabled(enabled);
  }

  /**
   * Check if event emissions are enabled.
   * @returns True if events are enabled.
   */
  areEventsEnabled(): boolean {
    return this.flowCore.eventManager.isEnabled();
  }

  /**
   * Check if there are any listeners for an event.
   * @param event The event name.
   * @returns True if there are listeners.
   * @example
   * if (ngDiagramService.hasEventListeners('selectionChanged')) {
   *   // There are listeners for selection changes
   * }
   */
  hasEventListeners(event: keyof DiagramEventMap): boolean {
    return this.flowCore.eventManager.hasListeners(event);
  }

  // ==============================
  // Transactions
  // ==============================

  /**
   * @since 0.9.0
   *
   * Executes an async function within a transaction context.
   * All state updates within the callback are batched and applied atomically.
   *
   * @param callback The async function to execute within the transaction.
   * @returns A promise that resolves with the transaction result.
   *
   * @example
   * // Async transaction with data fetching
   * await this.ngDiagramService.transaction(async () => {
   *   const nodes = await fetchNodesFromServer();
   *   this.ngDiagramModelService.addNodes(node);
   * });
   */
  transaction(callback: () => Promise<void>): Promise<TransactionResult>;
  /**
   * @since 0.9.0
   *
   * Executes an async function within a transaction context with options.
   * All state updates within the callback are batched and applied atomically.
   *
   * @param callback The async function to execute within the transaction.
   * @param options Transaction options.
   * @returns A promise that resolves with the transaction result.
   *
   * @example
   * // Async transaction that waits for measurements
   * await this.ngDiagramService.transaction(async () => {
   *   const nodes = await fetchNodesFromServer();
   *   this.ngDiagramModelService.addNodes(nodes);
   * }, { waitForMeasurements: true });
   */
  transaction(callback: () => Promise<void>, options: TransactionOptions): Promise<TransactionResult>;
  /**
   * Executes a function within a transaction context.
   * All state updates within the callback are batched and applied atomically.
   *
   * @param callback The function to execute within the transaction.
   * @returns A promise that resolves with the transaction result once the
   * transaction has been committed to the model (returned since 1.3.0; safe to
   * ignore when not needed).
   *
   * @example
   * this.ngDiagramService.transaction(() => {
   *   this.ngDiagramModelService.addNodes([node1, node2]);
   *   this.ngDiagramModelService.addEdges([edge1]);
   * });
   */
  transaction(callback: () => void): Promise<TransactionResult>;
  /**
   * @since 0.9.0
   *
   * Executes a function within a transaction context with options.
   * All state updates within the callback are batched and applied atomically.
   *
   * @param callback The function to execute within the transaction.
   * @param options Transaction options.
   * @returns A promise that resolves with the transaction result.
   *
   * @example
   * // Transaction that waits for measurements to complete
   * await this.ngDiagramService.transaction(() => {
   *   this.ngDiagramModelService.addNodes([node1, node2]);
   * }, { waitForMeasurements: true });
   */
  transaction(callback: () => void, options: TransactionOptions): Promise<TransactionResult>;
  transaction(
    callback: (() => void) | (() => Promise<void>),
    options?: TransactionOptions
  ): Promise<TransactionResult> {
    // Always return the commit promise — do not branch on `result instanceof
    // Promise` to detect sync callbacks: the check is realm-sensitive (a promise
    // created outside the Zone.js-patched realm, e.g. in a test driver or an
    // iframe, fails it) and would silently discard the commit promise.
    const wrappedCallback: TransactionCallback = () => callback();
    return this.flowCore.transaction(wrappedCallback, options ?? {});
  }

  // ==============================
  // Measurements
  // ==============================

  /**
   * Forces re-measurement of diagram elements via ResizeObserver.
   *
   * When called with no arguments, all nodes, ports, and edge labels are re-measured.
   * When called with specific options, only the targeted elements are re-measured.
   * Invalidating a node also re-measures all its ports.
   *
   * @param options Optional. Specifies which elements to re-measure.
   * @returns A promise that resolves once the triggered re-measurements have settled —
   * the invalidated elements' `size`, `measuredPorts` and `measuredLabels` then read
   * fresh (returned since 1.3.0; safe to ignore).
   *
   * @remarks
   * Resolution is settle-based, like the transaction `waitForMeasurements` option: a
   * discovery window opens and a rolling debounce waits for measurements to stop.
   *
   * - The promise never hangs: an element that delivers no new measurement (unmounted,
   *   zero-size, or unchanged) settles on window expiry; when nothing matching the
   *   request is observed, it resolves immediately.
   * - Concurrent measurements settle together with these, and updates in flight at
   *   call time are waited out, so the promise may resolve slightly later.
   * - Do not await this inside an active transaction (re-measurements apply only at
   *   commit, so the promise resolves before the fresh geometry lands) or inside a
   *   middleware (the update pipeline is not re-entrant — the await deadlocks).
   *   Fire-and-forget is safe in both.
   *
   * @example
   * // Re-measure specific nodes (including their ports) and wait for fresh geometry
   * await ngDiagramService.invalidateMeasurements({ nodes: [{ nodeId: 'node-1' }] });
   *
   * // Re-measure labels on specific edges
   * await ngDiagramService.invalidateMeasurements({ edges: [{ edgeId: 'edge-1' }] });
   *
   * // Re-measure the entire diagram, fire-and-forget
   * ngDiagramService.invalidateMeasurements();
   *
   * @since 1.2.3
   */
  invalidateMeasurements(options?: InvalidateMeasurementsOptions): Promise<void> {
    const entityIds = this.invalidateObservedElements(options);

    // Nothing observed matched the request — no measurement to wait for. This also
    // keeps fire-and-forget calls on an uninitialized diagram a silent no-op.
    if (entityIds.length === 0) {
      return Promise.resolve();
    }

    // Deliberately not `async`: an uninitialized diagram must throw at the call site,
    // not surface an unhandled rejection on a fire-and-forget call.
    return this.flowCore.trackMeasurements(entityIds);
  }

  /**
   * Re-observes the targeted elements and returns the prefixed entity IDs
   * (`node:<id>` / `edge:<id>`) that actually had observed elements.
   */
  private invalidateObservedElements(options?: InvalidateMeasurementsOptions): string[] {
    if (!options) {
      return this.batchResizeObserver.invalidateAll();
    }

    const entityIds: string[] = [];

    for (const { nodeId } of options.nodes ?? []) {
      entityIds.push(...this.batchResizeObserver.invalidateNode(nodeId));
    }

    for (const { edgeId } of options.edges ?? []) {
      entityIds.push(...this.batchResizeObserver.invalidateEdgeLabels(edgeId));
    }

    return entityIds;
  }
}
