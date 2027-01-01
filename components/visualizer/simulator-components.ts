import dynamic from 'next/dynamic'

import type { SimulatorId } from '@/lib/simulators'

// Each simulator is a heavy client component (Three.js, Monaco, canvas loops).
// They are dynamically imported so a visitor landing on the PID page never
// downloads the 3D viewer — this page exists to be linked to from Reddit and
// Hacker News, so first paint matters more here than anywhere else on the site.
export const COMPONENTS: Record<SimulatorId, React.ComponentType> = {
  pid: dynamic(() => import('@/components/visuals/PIDSimulator').then((m) => m.PIDSimulator)),
  astar: dynamic(() => import('@/components/visuals/AStarVisual').then((m) => m.AStarVisual)),
  slam: dynamic(() => import('@/components/visuals/SLAMVisual').then((m) => m.SLAMVisual)),
  ik: dynamic(() =>
    import('@/components/visuals/InverseKinematicsVisual').then((m) => m.InverseKinematicsVisual),
  ),
  fusion: dynamic(() =>
    import('@/components/visuals/SensorFusionVisual').then((m) => m.SensorFusionVisual),
  ),
  motor: dynamic(() =>
    import('@/components/visuals/MotorControlVisual').then((m) => m.MotorControlVisual),
  ),
  playground: dynamic(() =>
    import('@/components/visuals/RobotPlayground').then((m) => m.RobotPlayground),
  ),
  robots: dynamic(() =>
    import('@/components/visuals/URDFViewerWrapper').then((m) => m.URDFViewerWrapper),
  ),
  'sense-think-act': dynamic(() =>
    import('@/components/visuals/SenseThinkActVisual').then((m) => m.SenseThinkActVisual),
  ),
  'robot-types': dynamic(() =>
    import('@/components/visuals/RobotTypesVisual').then((m) => m.RobotTypesVisual),
  ),
  'line-follower': dynamic(() =>
    import('@/components/visuals/LineFollowerVisual').then((m) => m.LineFollowerVisual),
  ),
}
