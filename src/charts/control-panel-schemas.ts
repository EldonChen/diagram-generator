import type { ControlPanelSchema } from './types.ts'

export const pyramidControlPanelSchema: ControlPanelSchema = {
  fields: [
    { key: 'name', label: 'Title', type: 'text', required: true },
    {
      key: 'layers',
      label: 'Layers',
      type: 'layers',
      description: 'Bottom-to-top stack; optional value weights segment height',
    },
    {
      key: 'style.palette',
      label: 'Color palette',
      type: 'palette',
      description: 'Overrides per-layer colors when set',
    },
  ],
}

export const funnelControlPanelSchema: ControlPanelSchema = {
  fields: [
    { key: 'name', label: 'Title', type: 'text', required: true },
    {
      key: 'layers',
      label: 'Stages',
      type: 'layers',
      required: true,
      description: 'Each stage requires a positive value for stage width',
    },
    {
      key: 'style.fontFamily',
      label: 'Label font',
      type: 'text',
    },
  ],
}

export const cycleControlPanelSchema: ControlPanelSchema = {
  fields: [
    { key: 'name', label: 'Title', type: 'text', required: true },
    {
      key: 'layers',
      label: 'Segments',
      type: 'layers',
      description: 'Equal-angle segments; labels only, no numeric values',
    },
    {
      key: 'style.palette',
      label: 'Segment colors',
      type: 'palette',
    },
  ],
}
