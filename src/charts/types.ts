export type ControlFieldType =
  | 'text'
  | 'number'
  | 'color'
  | 'select'
  | 'layers'
  | 'palette'

export interface ControlPanelField {
  key: string
  label: string
  type: ControlFieldType
  description?: string
  required?: boolean
  options?: Array<{ value: string; label: string }>
}

export interface ControlPanelSchema {
  fields: ControlPanelField[]
}
