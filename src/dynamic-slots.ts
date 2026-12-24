// Slots whose names are built at runtime (`cell-${col.key}`, `item-${n}`, slots forwarded with `$slots`) never appear
// in api.json. check_template accepts them through `re`; get_api lists them in the Slots table under `name`.
// Each entry cites the code that names the slot at run time: check-coverage pins those lines (refs.lock.json), so a
// library update that renames or drops such a slot shows up as "ref-drift" instead of a silent false negative.
// tests/server/dynamic-slots.test.ts fails when a library update adds a component like this without an entry here.

export interface DynamicSlot {
  /** Shown in the Slots table: `cell-<key>`. */
  name: string
  re: RegExp
  bindings: string
  description: string
}

const cell = (bindings: string): DynamicSlot => ({
  name: 'cell-<key>',
  re: /^cell-.+$/,
  bindings,
  description: 'One slot per column: `#cell-<column key>` replaces the cells of that column (e.g. `#cell-status`).',
})

export const DYNAMIC_SLOTS: Record<string, DynamicSlot[]> = {
  MDataTable: [cell('{ row, value, col }')], // source: pkg:src/components/MDataTable.vue:738
  MTable: [cell('{ row, value, col }')], // source: pkg:src/components/MTable.vue:541
  MTreeTable: [cell('{ row, value, depth }')], // source: pkg:src/components/MTreeTable.vue:176,181
  MVirtualTable: [cell('{ row, value }')], // source: pkg:src/components/MVirtualTable.vue:166
  MGantt: [cell('{ task, value }')], // source: pkg:src/components/MGantt.vue:1432
  // source: pkg:src/components/MFormRenderer.vue:265
  MFormRenderer: [{ name: 'field-<name>', re: /^field-.+$/, bindings: '{ field, value, update }', description: 'One slot per field: `#field-<field name>` replaces the control of that field; call `update(value)` to change it.' }],
  // source: pkg:src/components/MTimeline.vue:95
  MTimeline: [{ name: 'item-<index>', re: /^item-\d+$/, bindings: '{ item, index }', description: 'Replaces the item at that index only (`#item-0`).' }],
  // source: pkg:src/components/MStepper.vue:54; pkg:src/components/MStepper.vue:169-170
  MStepper: [{ name: 'step-<index>', re: /^step-\d+$/, bindings: '', description: 'Content of the step at that index (`#step-0`), shown under the active step. Only with `direction="vertical"`: the horizontal stepper renders no step slots, so put the content below it with `v-if` on the current step.' }],
  // source: pkg:src/components/MFlow.vue:41-42
  MFlow: [
    { name: 'node-<type>', re: /^node-.+$/, bindings: '{ node, data, selected, dragging }', description: 'Renders the nodes of that type.' },
    { name: 'edge-<type>', re: /^edge-.+$/, bindings: '{ edge, path, labelX, labelY, selected, highlighted, … }', description: 'Renders the edges of that type (SVG inside a `<g>`).' },
  ],
  // MTree forwards every slot to its recursive nodes (_MTreeNode renders `label` and `trailing`); api.json lists none.
  // source: pkg:src/components/_MTreeNode.vue:134; pkg:src/components/_MTreeNode.vue:146
  MTree: [
    { name: 'label', re: /^label$/, bindings: '{ node }', description: 'The label of every node (default: `node.label`).' },
    { name: 'trailing', re: /^trailing$/, bindings: '{ node }', description: 'Content after the label of every node.' },
  ],
  // source: pkg:src/components/MDockLayout.vue:95
  MDockLayout: [
    { name: 'default', re: /^default$/, bindings: '{ panel }', description: 'The content of every panel without a slot of its own.' },
    { name: '<panel id>', re: /^.+$/, bindings: '{ panel }', description: 'The content of the panel with that id (`#explorer`).' },
  ],
  // source: pkg:src/components/_MPropertyRows.vue:204-205
  MPropertyGrid: [{ name: 'field-<path>', re: /^field-.+$/, bindings: 'PropertyFieldScope', description: 'Replaces the field of the property at that path (`#field-rating`).' }],
  // source: pkg:src/components/MRouteTransition.vue:101-105
  MRouteTransition: [{ name: 'default', re: /^default$/, bindings: '', description: 'The page to animate, usually `<component :is="Component" />` of a RouterView.' }],
  // source: pkg:src/components/MPullToRefresh.vue:195
  MPullToRefresh: [{ name: 'indicator', re: /^indicator$/, bindings: '{ progress, refreshing }', description: 'Replaces the indicator.' }],
  // MTourHost hands its slots to the MTour it renders; api.json lists them already.
  // source: pkg:src/components/MTourHost.vue:121-122
  MTourHost: [],
}
