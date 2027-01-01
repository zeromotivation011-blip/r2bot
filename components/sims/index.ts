import { balance } from './balance'
import { battery } from './battery'
import { cleaning } from './cleaning'
import { distance } from './distance'
import { gears } from './gears'
import { gripper } from './gripper'
import { steering } from './steering'
import { swarm } from './swarm'
import { teach } from './teach'
import { vision } from './vision'

/** For the check script only. Pages import one simulator each, so they stay small. */
export const ALL = { balance, battery, cleaning, distance, gears, gripper, steering, swarm, teach, vision }
