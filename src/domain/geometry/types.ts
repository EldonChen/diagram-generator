export interface Size {
  width: number
  height: number
}

export interface GeometrySegment {
  layerId: string
  path: string
  centroid: [number, number]
}

export interface Geometry {
  width: number
  height: number
  segments: GeometrySegment[]
  /** Applied when rendering cycle arcs (paths are relative to origin). */
  transform?: string
}
