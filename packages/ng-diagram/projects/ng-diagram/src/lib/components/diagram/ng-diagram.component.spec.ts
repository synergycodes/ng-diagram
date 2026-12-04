import { signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { FlowCore, Middleware, ModelAdapter } from '../../../core/src';

import { NgDiagramService } from '../../public-services/ng-diagram.service';
import {
  FlowCoreProviderService,
  FlowOffsetService,
  FlowResizeBatchProcessorService,
  PaletteService,
  RendererService,
} from '../../services';
import { CursorPositionTrackerService } from '../../services/cursor-position-tracker/cursor-position-tracker.service';
import { InputEventsRouterService } from '../../services/input-events/input-events-router.service';
import { MarkerRegistryService } from '../../services/marker-registry/marker-registry.service';
import { PanelRegistryService } from '../../services/panel-registry/panel-registry.service';
import { TemplateProviderService } from '../../services/template-provider/template-provider.service';
import { NgDiagramComponent } from './ng-diagram.component';

describe('AngularAdapterDiagramComponent', () => {
  let component: NgDiagramComponent;
  let fixture: ComponentFixture<NgDiagramComponent>;
  const mockModel: ModelAdapter = {
    destroy: vi.fn(),
    getNodes: vi.fn(),
    getEdges: vi.fn(),
    getMetadata: vi.fn(() => ({ viewport: { x: 0, y: 0, scale: 1 }, middlewaresConfig: {} })),
    updateNodes: vi.fn(),
    updateEdges: vi.fn(),
    updateMetadata: vi.fn(),
    onChange: vi.fn(),
    unregisterOnChange: vi.fn(),
    undo: vi.fn(),
    redo: vi.fn(),
    toJSON: vi.fn(),
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [NgDiagramComponent],
      providers: [
        {
          provide: RendererService,
          useValue: {
            clear: vi.fn(),
            nodes: vi.fn(),
            edges: vi.fn(),
            viewport: vi.fn(() => ({ x: 0, y: 0, scale: 1 })),
            draw: vi.fn(),
            isInitialized: signal(false),
            viewportPannable: signal(true),
          },
        },
        {
          provide: FlowResizeBatchProcessorService,
          useValue: {
            initialize: vi.fn(),
            watchResizeGestureEnd: vi.fn(),
          },
        },
        {
          provide: FlowOffsetService,
          useValue: {
            getFlowOffset: vi.fn().mockReturnValue({ x: 0, y: 0 }),
            initialize: vi.fn(),
            invalidateCache: vi.fn(),
            reset: vi.fn(),
          },
        },
        {
          provide: NgDiagramService,
          useValue: {
            isInitialized: vi.fn().mockReturnValue(true),
            // Drives the host's linking class; no gesture is in flight in these tests.
            actionState: signal({}),
          },
        },
        {
          provide: FlowCoreProviderService,
          useValue: {
            init: vi.fn(),
            destroy: vi.fn(),
            provide: vi.fn().mockReturnValue({
              getState: vi.fn().mockReturnValue({
                metadata: {
                  viewport: { x: 0, y: 0, scale: 1, width: 800, height: 600 },
                },
              }),
              applyUpdate: vi.fn(),
              eventManager: {
                on: vi.fn(),
                once: vi.fn(),
                off: vi.fn(),
                offAll: vi.fn(),
                emit: vi.fn(),
                isEnabled: vi.fn().mockReturnValue(true),
                setEnabled: vi.fn(),
                hasListeners: vi.fn(),
              },
              commandHandler: {
                emit: vi.fn(),
              },
              config: {
                debugMode: false,
                zoom: {
                  zoomToFit: {
                    padding: 20,
                    onInit: false,
                  },
                },
                viewportPanningEnabled: true,
              },
            }),
            isInitialized: vi.fn().mockReturnValue(true),
          },
        },
        {
          provide: PaletteService,
          useValue: {
            onMouseDown: vi.fn(),
            onDragStartFromPalette: vi.fn(),
          },
        },
        TemplateProviderService,
        CursorPositionTrackerService,
        InputEventsRouterService,
        MarkerRegistryService,
        PanelRegistryService,
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(NgDiagramComponent);
    fixture.componentRef.setInput('model', mockModel);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should initialize with empty node template map', () => {
    expect(component.nodeTemplateMap().size).toBe(0);
  });

  it('should call flowCoreProvider.init every time the model reference changes', () => {
    const spy = vi.spyOn(TestBed.inject(FlowCoreProviderService), 'init');

    fixture = TestBed.createComponent(NgDiagramComponent);
    fixture.componentRef.setInput('model', mockModel);
    fixture.detectChanges();

    expect(spy).toHaveBeenCalledTimes(1);

    fixture.componentRef.setInput('model', { ...mockModel });
    fixture.detectChanges();

    expect(spy).toHaveBeenCalledTimes(2);
  });

  it('should call flowCoreProvider.init only once with provided middlewares', () => {
    const spy = vi.spyOn(TestBed.inject(FlowCoreProviderService), 'init');
    const middlewares: Middleware[] = [{ name: 'test', execute: vi.fn().mockImplementation((state) => state) }];

    fixture = TestBed.createComponent(NgDiagramComponent);
    fixture.componentRef.setInput('model', mockModel);
    fixture.componentRef.setInput('middlewares', middlewares);
    fixture.detectChanges();

    expect(spy).toHaveBeenCalledTimes(1);
    const callArgs = spy.mock.calls[0];
    expect(callArgs[0]).toBe(mockModel);
    expect(callArgs[1]).toBe(middlewares);
    expect(typeof callArgs[2]).toBe('function');

    fixture.componentRef.setInput('middlewares', [...middlewares]);
    fixture.detectChanges();

    expect(spy).toHaveBeenCalledTimes(1);
  });

  it('should reset isInitialized when destroyed so services stop reading the destroyed engine', () => {
    const renderer = TestBed.inject(RendererService);
    renderer.isInitialized.set(true);

    fixture.destroy();

    expect(renderer.isInitialized()).toBe(false);
    expect(TestBed.inject(FlowCoreProviderService).destroy).toHaveBeenCalled();
  });

  describe('tabbable', () => {
    it('renders the host with tabindex="0" by default', () => {
      expect((fixture.nativeElement as HTMLElement).getAttribute('tabindex')).toBe('0');
    });

    it('renders the host with tabindex="-1" when tabbable is false', () => {
      fixture.componentRef.setInput('tabbable', false);
      fixture.detectChanges();

      expect((fixture.nativeElement as HTMLElement).getAttribute('tabindex')).toBe('-1');
    });

    it.each([
      { value: undefined, label: 'undefined (unset optional binding)', expected: '0' },
      { value: null, label: 'null', expected: '0' },
      { value: 'false', label: 'the string "false" (static attribute)', expected: '-1' },
      { value: '', label: 'an empty string (bare attribute)', expected: '0' },
    ])('resolves $label to tabindex="$expected"', ({ value, expected }) => {
      fixture.componentRef.setInput('tabbable', value);
      fixture.detectChanges();

      expect((fixture.nativeElement as HTMLElement).getAttribute('tabindex')).toBe(expected);
    });

    it('forwards tabbable=false to the watermark link', () => {
      fixture.componentRef.setInput('tabbable', false);
      fixture.detectChanges();

      const watermarkLink = (fixture.nativeElement as HTMLElement).querySelector('ng-diagram-watermark a');
      expect(watermarkLink?.getAttribute('tabindex')).toBe('-1');
    });

    it('leaves the watermark link without tabindex by default', () => {
      const watermarkLink = (fixture.nativeElement as HTMLElement).querySelector('ng-diagram-watermark a')!;
      expect(watermarkLink.getAttribute('tabindex')).toBeNull();
    });
  });

  describe('getNodeTemplate', () => {
    it('should return null for non-existent node template', () => {
      expect(component.getNodeTemplate('non-existent')).toBeNull();
    });

    it('should return correct template for existing node type', () => {
      const mockTemplate = { template: 'test' };
      const templateMap = new Map([['test-type', mockTemplate]]);

      fixture.componentRef.setInput('nodeTemplateMap', templateMap);
      fixture.detectChanges();

      expect(component.getNodeTemplate('test-type')).toBe(mockTemplate);
    });
  });

  describe('getEdgeTemplate', () => {
    it('should return null for non-existent edge template', () => {
      expect(component.getEdgeTemplate('non-existent')).toBeNull();
    });

    it('should return null if edge type is undefined', () => {
      expect(component.getEdgeTemplate(undefined)).toBeNull();
    });

    it('should return correct template for existing edge type', () => {
      const mockTemplate = { template: 'test' };
      const templateMap = new Map([['test-type', mockTemplate]]);

      fixture.componentRef.setInput('edgeTemplateMap', templateMap);
      fixture.detectChanges();

      expect(component.getEdgeTemplate('test-type')).toBe(mockTemplate);
    });
  });

  describe('getBoundingClientRect', () => {
    it('should return the element bounding client rect', () => {
      const mockRect = {
        left: 10,
        top: 20,
        right: 100,
        bottom: 80,
        width: 90,
        height: 60,
        x: 10,
        y: 20,
        toJSON: vi.fn(),
      };

      const getBoundingClientRectSpy = vi
        .spyOn(fixture.nativeElement, 'getBoundingClientRect')
        .mockReturnValue(mockRect);

      const result = component.getBoundingClientRect();

      expect(getBoundingClientRectSpy).toHaveBeenCalled();
      expect(result).toBe(mockRect);
    });

    it('should call getBoundingClientRect on the native element', () => {
      const getBoundingClientRectSpy = vi.spyOn(fixture.nativeElement, 'getBoundingClientRect');

      component.getBoundingClientRect();

      expect(getBoundingClientRectSpy).toHaveBeenCalledTimes(1);
    });
  });

  describe('Event Bridge', () => {
    it('should setup event bridge on initialization', () => {
      const flowCore = TestBed.inject(FlowCoreProviderService).provide();
      const eventManager = flowCore.eventManager;

      expect(eventManager.on).toHaveBeenCalledWith('diagramInit', expect.any(Function));
      expect(eventManager.on).toHaveBeenCalledWith('edgeDrawn', expect.any(Function));
      expect(eventManager.on).toHaveBeenCalledWith('selectionMoved', expect.any(Function));
      expect(eventManager.on).toHaveBeenCalledWith('selectionChanged', expect.any(Function));
      expect(eventManager.on).toHaveBeenCalledWith('viewportChanged', expect.any(Function));
    });

    it('should emit diagramInit output when eventManager emits diagramInit', () => {
      vi.useFakeTimers();

      const flowCore = TestBed.inject(FlowCoreProviderService).provide();
      const eventManager = flowCore.eventManager;
      const diagramInitSpy = vi.fn();
      component.diagramInit.subscribe(diagramInitSpy);

      // Get the callback that was registered for diagramInit
      const diagramInitCallback = (eventManager.on as ReturnType<typeof vi.fn>).mock.calls.find(
        (call) => call[0] === 'diagramInit'
      )?.[1];

      const event = { nodes: [], edges: [], viewport: { x: 0, y: 0, scale: 1 } };
      diagramInitCallback?.(event);

      vi.runAllTimers();

      expect(diagramInitSpy).toHaveBeenCalledWith(event);

      vi.useRealTimers();
    });

    it('should not set isInitialized when the engine is destroyed before the diagramInit timer runs', () => {
      vi.useFakeTimers();

      const flowCoreProvider = TestBed.inject(FlowCoreProviderService);
      const eventManager = flowCoreProvider.provide().eventManager;
      const renderer = TestBed.inject(RendererService);
      const diagramInitSpy = vi.fn();
      component.diagramInit.subscribe(diagramInitSpy);

      const diagramInitCallback = (eventManager.on as ReturnType<typeof vi.fn>).mock.calls.find(
        (call) => call[0] === 'diagramInit'
      )?.[1];

      diagramInitCallback?.({ nodes: [], edges: [], viewport: { x: 0, y: 0, scale: 1 } });
      vi.mocked(flowCoreProvider.isInitialized).mockReturnValue(false);

      vi.runAllTimers();

      expect(renderer.isInitialized()).toBe(false);
      expect(diagramInitSpy).not.toHaveBeenCalled();

      vi.useRealTimers();
    });

    it('should not set isInitialized when the model switches to a new engine before the diagramInit timer runs', () => {
      vi.useFakeTimers();

      const flowCoreProvider = TestBed.inject(FlowCoreProviderService);
      const eventManager = flowCoreProvider.provide().eventManager;
      const renderer = TestBed.inject(RendererService);
      const diagramInitSpy = vi.fn();
      component.diagramInit.subscribe(diagramInitSpy);

      const diagramInitCallback = (eventManager.on as ReturnType<typeof vi.fn>).mock.calls.find(
        (call) => call[0] === 'diagramInit'
      )?.[1];

      diagramInitCallback?.({ nodes: [], edges: [], viewport: { x: 0, y: 0, scale: 1 } });
      vi.mocked(flowCoreProvider.provide).mockReturnValue({} as FlowCore);

      vi.runAllTimers();

      expect(renderer.isInitialized()).toBe(false);
      expect(diagramInitSpy).not.toHaveBeenCalled();

      vi.useRealTimers();
    });

    it('should emit edgeDrawn output when eventManager emits edgeDrawn', () => {
      const flowCore = TestBed.inject(FlowCoreProviderService).provide();
      const eventManager = flowCore.eventManager;
      const edgeDrawnSpy = vi.fn();
      component.edgeDrawn.subscribe(edgeDrawnSpy);

      const edgeDrawnCallback = (eventManager.on as ReturnType<typeof vi.fn>).mock.calls.find(
        (call) => call[0] === 'edgeDrawn'
      )?.[1];

      const event = {
        edge: { id: 'edge1', source: 'node1', target: 'node2', data: {} },
        source: { id: 'node1', position: { x: 0, y: 0 }, data: {} },
        target: { id: 'node2', position: { x: 100, y: 100 }, data: {} },
        sourcePort: undefined,
        targetPort: undefined,
      };
      edgeDrawnCallback?.(event);

      expect(edgeDrawnSpy).toHaveBeenCalledWith(event);
    });

    it('should emit selectionMoved output when eventManager emits selectionMoved', () => {
      const flowCore = TestBed.inject(FlowCoreProviderService).provide();
      const eventManager = flowCore.eventManager;
      const selectionMovedSpy = vi.fn();
      component.selectionMoved.subscribe(selectionMovedSpy);

      const selectionMovedCallback = (eventManager.on as ReturnType<typeof vi.fn>).mock.calls.find(
        (call) => call[0] === 'selectionMoved'
      )?.[1];

      const event = {
        nodes: [{ id: 'node1', position: { x: 100, y: 100 }, data: {} }],
      };
      selectionMovedCallback?.(event);

      expect(selectionMovedSpy).toHaveBeenCalledWith(event);
    });

    it('should emit selectionChanged output when eventManager emits selectionChanged', () => {
      const flowCore = TestBed.inject(FlowCoreProviderService).provide();
      const eventManager = flowCore.eventManager;
      const selectionChangedSpy = vi.fn();
      component.selectionChanged.subscribe(selectionChangedSpy);

      const selectionChangedCallback = (eventManager.on as ReturnType<typeof vi.fn>).mock.calls.find(
        (call) => call[0] === 'selectionChanged'
      )?.[1];

      const event = {
        selectedNodes: [{ id: 'node1', selected: true, position: { x: 0, y: 0 }, data: {} }],
        selectedEdges: [],
        previousNodes: [],
        previousEdges: [],
      };
      selectionChangedCallback?.(event);

      expect(selectionChangedSpy).toHaveBeenCalledWith(event);
    });

    it('should emit viewportChanged output when eventManager emits viewportChanged', () => {
      const flowCore = TestBed.inject(FlowCoreProviderService).provide();
      const eventManager = flowCore.eventManager;
      const viewportChangedSpy = vi.fn();
      component.viewportChanged.subscribe(viewportChangedSpy);

      const viewportChangedCallback = (eventManager.on as ReturnType<typeof vi.fn>).mock.calls.find(
        (call) => call[0] === 'viewportChanged'
      )?.[1];

      const event = {
        viewport: { x: 100, y: 100, scale: 2, width: 800, height: 600 },
        previousViewport: { x: 0, y: 0, scale: 1, width: 800, height: 600 },
      };
      viewportChangedCallback?.(event);

      expect(viewportChangedSpy).toHaveBeenCalledWith(event);
    });
  });
});
