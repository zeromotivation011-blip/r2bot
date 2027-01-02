// The picture words: the thirty words in lib/ai-robotics, each with a flat icon
// and, where there is one, something to try. Shown as a game and a picture wall.
import type { GlyphName } from '@/components/icons/Icon'
import { GLOSSARY } from '@/lib/ai-robotics'
import { HI_GLOSSARY } from '@/lib/ai-robotics-hi'

const LOOK: Record<string, [icon: GlyphName, atlas?: string, sim?: string]> = {
  Actuator: ['gear', 'actuator', 'motor'], Algorithm: ['doc', 'robot-programming-basics'], Autonomous: ['car', 'autonomy', 'sense-think-act'], Classification: ['box', 'machine-learning', 'teach-a-robot'], 'Computer vision': ['eye', 'computer-vision', 'line-detection'],
  Dataset: ['grain', 'synthetic-data'], 'Deep learning': ['brain', 'deep-learning'], 'Edge AI': ['phone', 'edge-ai'], 'End effector': ['gripper', 'end-effector', 'robot-gripper'], 'Imitation learning': ['hands', 'imitation-learning', 'teach-a-robot'],
  Inference: ['bulb', 'edge-ai'], 'Kalman filter': ['sliders', 'kalman-filter', 'fusion'], Lidar: ['echo', 'lidar', 'distance-sensor'], Localisation: ['compass', 'localisation', 'slam'], LLM: ['chat', 'large-language-model-robotics'],
  'Machine learning': ['cap', 'machine-learning', 'teach-a-robot'], Model: ['puzzle', 'neural-network'], 'Neural network': ['swarm', 'neural-network'], 'Object detection': ['target', 'object-detection'], 'Path planning': ['route', 'path-planning', 'astar'],
  Perception: ['lens', 'sensor'], Quantisation: ['scale', 'edge-ai'], 'Reinforcement learning': ['loop', 'reinforcement-learning'], Reward: ['star', 'reward-shaping'], 'ROS 2': ['laptop', 'ros2'], 'Sensor fusion': ['link', 'sensor-fusion', 'fusion'],
  'Sim-to-real': ['door', 'sim-to-real'], SLAM: ['map', 'slam', 'slam'], Training: ['clock', 'machine-learning', 'teach-a-robot'], 'Training data': ['camera', 'synthetic-data', 'teach-a-robot'],
}
export interface Word { key: string; name: string; also?: string; plain: string; icon: GlyphName; more?: string; sim?: string }
const key = (s: string) => s.replace(/\s*\(.*\)$/, '')
export function words(lang: 'en' | 'hi'): Word[] {
  const list = lang === 'hi' ? HI_GLOSSARY.map((t) => ({ k: key(t.en), name: t.term, also: t.en === t.term ? undefined : t.en, plain: t.plain })) : GLOSSARY.map((t) => ({ k: key(t.term), name: t.term, also: undefined, plain: t.plain }))
  return list.map(({ k, name, also, plain }) => {
    const [icon, atlas, sim] = LOOK[k] ?? ['bulb']
    return { key: k, name, also, plain, icon, more: lang === 'en' && atlas ? `/atlas/concept/${atlas}` : undefined, sim: sim ? `${lang === 'hi' ? '/hi' : ''}/visualizer/${sim}` : undefined }
  })
}
