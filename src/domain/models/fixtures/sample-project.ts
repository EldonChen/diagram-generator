import type { Project } from '../project.ts'

export const sampleProjectFixture: Project = {
  id: 'project-001',
  name: 'Demo Project',
  globalStyle: {
    fontFamily: 'Inter, sans-serif',
    palette: ['#2563eb', '#7c3aed', '#db2777', '#ea580c'],
  },
  createdAt: '2026-06-15T08:00:00.000Z',
  updatedAt: '2026-06-15T09:30:00.000Z',
  charts: [
    {
      id: 'chart-pyramid',
      name: 'Priority Pyramid',
      type: 'pyramid',
      createdAt: '2026-06-15T08:10:00.000Z',
      updatedAt: '2026-06-15T08:10:00.000Z',
      style: {
        fontFamily: 'Georgia, serif',
      },
      layers: [
        { id: 'layer-1', label: 'Foundation', value: 1, color: '#2563eb' },
        { id: 'layer-2', label: 'Growth', value: 2, color: '#7c3aed' },
        { id: 'layer-3', label: 'Vision', value: 3, color: '#db2777' },
      ],
    },
    {
      id: 'chart-funnel',
      name: 'Conversion Funnel',
      type: 'funnel',
      layers: [
        { id: 'layer-a', label: 'Awareness', value: 1000 },
        { id: 'layer-b', label: 'Interest', value: 400 },
        { id: 'layer-c', label: 'Decision', value: 120 },
      ],
    },
    {
      id: 'chart-cycle',
      name: 'Feedback Loop',
      type: 'cycle',
      layers: [
        { id: 'layer-x', label: 'Plan' },
        { id: 'layer-y', label: 'Build' },
        { id: 'layer-z', label: 'Measure' },
      ],
    },
  ],
}
