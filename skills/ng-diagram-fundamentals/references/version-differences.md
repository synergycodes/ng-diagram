# Version differences

Behavior that the skills describe for the current version and that older versions do differently: check the rows newer than the installed version.

| Version | Change | Earlier versions |
| --- | --- | --- |
| 1.4.1 | Pointer drag and arrow-key moves: a `draggable: false` node stays in place, also when selected, unless a selected group that contains it moves; then it moves with that group, with its subtree. A selected `draggable: false` group keeps all its descendants in place, visible and hidden, also the selected ones, unless a selected group that contains it moves. | 1.4.0: every `draggable: false` node stays in place, also inside a moving group, and is left out of the `nodes` of `nodeDragStarted` / `nodeDragEnded`. The draggable visible descendants of a selected `draggable: false` group move, its hidden descendants stay. |
| 1.4.1 | Group membership on drop: only the selected nodes that moved join the group under the pointer or leave their group; a selected node that stayed in place keeps its group. | 1.4.0: every visible selected node joins or leaves a group on drop, also a `draggable: false` node that did not move. |
| 1.4.1 | Press on a node: a press on a selected node that stays in place because its selected `draggable: false` group stays does not drag it; with a mouse it pans the canvas. | 1.4.0: such a press drags that node and the other draggable visible selected nodes. |
