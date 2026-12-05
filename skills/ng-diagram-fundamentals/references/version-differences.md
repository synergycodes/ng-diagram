# Version differences

Behaviour that the skills describe for the current version and that older versions do differently: check the rows newer than the installed version.

| Version | Change | Earlier versions |
| --- | --- | --- |
| 1.4.1 | Pointer drag and arrow-key moves: a `draggable: false` node stays in place, also when selected, unless a selected group that contains it moves; then it moves with that group, with its subtree. A selected `draggable: false` group keeps all its descendants in place, visible and hidden, also the selected ones. | 1.4.0: every `draggable: false` node stays in place, also inside a moving group, and is left out of the `nodes` of `nodeDragStarted` / `nodeDragEnded`. The draggable visible descendants of a selected `draggable: false` group move, its hidden descendants stay. |
