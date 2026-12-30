// lib/canonical-map.ts
//
// One page per query. This file is the record of which page owns which topic
// when two surfaces could both answer it.
//
// THE RULE:
//   • Atlas owns the definition query     — "what is SLAM"
//   • Quick Lessons own the video query   — "how does SLAM work" (60s + demo)
//   • /robots/<slug> owns a named robot   — "Boston Dynamics Spot"
//   • /compare/<slug> owns the structured head-to-head — "X vs Y" with a spec
//     table, verdict per aspect and "choose X when" (data: lib/compare/index.ts)
//   • Blog owns the narrative decision guide — "which board should I buy",
//     "how I chose". Where both exist for one pair (Arduino / ESP32 / Pi), the
//     compare page is the table and the post is the story; they cross-link and
//     carry different titles so they answer different intents.
//   • /ros2/fix/<slug> owns an exact ROS 2 error — "ros2: command not found",
//     "ros2 nodes not communicating". Atlas explains the concept (DDS, QoS),
//     the cheatsheet lists commands, the fix page gets a broken terminal working;
//     they cross-link (data: lib/ros2-fixes.ts).
//   • /tools/<name>-calculator owns the tool query — "motor torque calculator".
//     Atlas owns the concept ("what is torque"); they cross-link.
//
// Anything that breaks that rule is either redirected here or differentiated
// and cross-linked, so the two pages feed each other instead of competing.

import { SHORTS, isLive } from '@/lib/shorts'

/**
 * Atlas robot entries that are the same robot as a far richer /robots page.
 * Nine robots had two indexable URLs each and split their own ranking signal.
 * /robots/<slug> wins: it has specs, stats, comparisons and a deep dive, where
 * the Atlas entries averaged 203 words. These Atlas slugs 308 to /robots and
 * are excluded from the sitemap (see next.config.mjs and app/sitemap.ts).
 *
 * Atlas robot slug → canonical /robots slug.
 */
export const ATLAS_ROBOT_CANONICAL: Record<string, string> = {
  asimo: 'asimo',
  atlas: 'atlas',
  optimus: 'optimus',
  roomba: 'roomba',
  spot: 'spot',
  'curiosity-rover': 'curiosity',
  'da-vinci-surgical-system': 'da-vinci',
  'kiva-warehouse-robots': 'amazon-kiva',
  'perseverance-rover': 'perseverance',
  // 9 Nov 2026: six more robots got full /robots profiles.
  digit: 'digit',
  stretch: 'stretch',
  shakey: 'shakey',
  sojourner: 'sojourner',
  unimate: 'unimate',
  'ingenuity-helicopter': 'ingenuity',
}

export const ATLAS_ROBOTS_REDIRECTED: ReadonlySet<string> = new Set(
  Object.keys(ATLAS_ROBOT_CANONICAL),
)

/**
 * Blog posts that were a thinner copy of an Atlas concept.
 *
 * 11 Nov 2026: five posts of 282–337 words restated a concept the Atlas
 * already explains at 414–1,118 words, so each pair was competing for one
 * "what is X" query with the weaker page carrying the friendlier title. The
 * Atlas entry owns the query. The MDX files are deleted (lib/blog.ts simply
 * no longer finds them, so they leave the index and the sitemap) and
 * next.config.mjs 308s the old URL. Duplicated there because next.config.mjs
 * cannot import TypeScript; keep the two lists identical.
 *
 * Blog slug → Atlas concept slug.
 */
export const BLOG_TO_ATLAS: Record<string, string> = {
  'what-is-slam-in-plain-words': 'slam',
  'pid-controller-explained-simply': 'pid-controller',
  'computer-vision-for-robots-explained': 'computer-vision',
  'sim-to-real-gap-explained': 'sim-to-real',
  'large-language-models-and-robots': 'large-language-model-robotics',
}

/**
 * Atlas entries that could compete for the same query, and which one owns it.
 *
 * 22 Nov 2026 (Search Console): "moveit" ranked /atlas/concept/moveit (pos 9.7)
 * and "moveit2" ranked /atlas/concept/moveit2-stack (pos 7.9). They are kept
 * apart on purpose: moveit is the beginner overview ("what is MoveIt", MoveIt vs
 * MoveIt 2); moveit2-stack is the ROS 2 practitioner page (move_group,
 * planners, setup). Each links to the other in its first paragraph.
 * "lqr" / "lqr controller" is owned by lqr-controller; the duplicate
 * linear-quadratic-regulator entry was merged into it and 308s there
 * (next.config.mjs, lib/atlas-redirects.ts).
 * 25 Nov 2026: ten more duplicate pairs merged the same way — nav2-stack → nav2,
 * neural-networks-robotics → neural-network, reinforcement-learning-robotics →
 * reinforcement-learning, embedded-systems → embedded-system, behaviour-cloning
 * → behavior-cloning, tof-sensor → time-of-flight-sensor, light-curtain →
 * safety-light-curtain, warehouse-robot → warehouse-robotics, risk-assessment →
 * risk-assessment-robotics, last-mile-delivery → last-mile-delivery-robot.
 * 24 Nov 2026: "costmap" / "costmap ros2" / "what is a costmap" ranked
 * /atlas/concept/costmap (pos 4-9, 0 clicks). costmap owns the general and
 * Nav2 queries (cost scale, inflation, global vs local); costmap-layers goes
 * layer by layer and links back from its first paragraph.
 *
 * 25 Nov 2026 (Search Console, task 51): "fsm robotics" ranked
 * /atlas/concept/finite-state-machine at pos 3.3 with 0 clicks; it owns the FSM
 * queries and links to behavior-trees for the comparison. motor-driver owns
 * "motor driver"; h-bridge keeps the circuit-level explanation.
 *
 * 26 Nov 2026 (Search Console, task 51): /atlas/concept/chassis had ~6.4 average
 * position and 0 clicks, and pos 1 for "chassis on a humanoid robot". It owns the
 * robot-chassis queries, humanoid included; humanoid-robot keeps locomotion.
 *
 * 27 Nov 2026 (Search Console, task 51): /atlas/concept/colcon had ~6.2 average
 * position and ~0.9% CTR on ~110 impressions. It owns the colcon queries; the
 * ROS 2 cheat sheet lists the commands and links here for the explanation.
 *
 * 27 Nov 2026 (Search Console, task 51): /atlas/concept/depth-sensor had ~7.2
 * average position and 1 click on ~120 impressions. It owns "depth sensor" and
 * "depth camera" (RGB-D included); the thinner depth-camera entry was merged into
 * it and 308s there. stereo-vision, structured-light and time-of-flight-sensor
 * keep the per-technology detail and link back.
 *
 * 27 Nov 2026 (task 93): feedback, feedback-loop and closed-loop-control were
 * three entries on one idea; feedback-loop (pos ~3.3, 0 clicks) was rewritten and
 * owns all three queries; the other two 308 there. open-loop-control stays
 * separate and links back.
 *
 * 28 Nov 2026 (task 51): /atlas/concept/denavit-hartenberg had ~7.8 average
 * position and 1 click on ~156 impressions ("dh parameters", "denavit
 * hartenberg"). It owns the DH queries; forward-kinematics links to it.
 *
 * 28 Nov 2026 (task 93): gear-train (pos ~3.3) and gear-ratio overlapped. They
 * are differentiated, not merged: gear-train owns the mechanism (simple,
 * compound, planetary, idlers, types); gear-ratio owns the number (how to
 * calculate it, speed/torque/efficiency, choosing one). Each links the other.
 * /shorts/gears keeps the video "how do gears work" query.
 *
 * 29 Nov 2026 (task 51): /atlas/concept/4-bar-linkage had ~8.5 average position
 * and 2 clicks on ~164 impressions ("four bar linkage", "4 bar linkage gripper",
 * "four bar linkage robot arm"). It owns the four-bar and Grashof queries;
 * parallel-jaw-gripper and degrees-of-freedom link to it.
 *
 * 29 Nov 2026 (task 51): /atlas/concept/esp32-robotics had ~6.7 average position
 * and 4 clicks on ~129 impressions as a 289-word stub. It owns the "ESP32 for
 * robots" build queries (pins, motor PWM, encoders, micro-ROS on ESP32);
 * microcontroller owns the general term and /compare/arduino-vs-esp32-vs-raspberry-pi
 * owns the "vs" query.
 *
 * 30 Nov 2026 (task 51): /atlas/concept/timed-elastic-band sat at ~4-5 average
 * position for "timed elastic band" / "time elastic band" as a 391-word stub.
 * It owns the TEB queries; dynamic-window-approach keeps DWA and nav2 the stack.
 *
 * 30 Nov 2026 (task 51): /atlas/concept/a-star-algorithm had ~7.3 average
 * position and 2 clicks on ~97 impressions ("a* algorithm", "a star algorithm
 * robotics") as an ~890-word entry with one source. It owns the A* definition
 * and reference queries (heuristics, admissibility, A* vs Dijkstra); the
 * Quick Lesson /shorts/a-star keeps the 60-second video query, hybrid-a-star
 * and d-star own their variants, and each links back.
 *
 * 1 Dec 2026 (task 51): /atlas/concept/screw-theory held 32% of R2BOT's 28-day
 * impressions (6,244 for "screw theory" at ~8.2 average position, 1 click) as a
 * ~980-word entry. It owns the screw theory / twist / wrench / product of
 * exponentials queries; denavit-hartenberg keeps DH, forward-kinematics and
 * jacobian keep their own terms and link back.
 *
 * 3 Dec 2026 (task 51): /atlas/concept/ros2-topics had ~8.7 average position
 * and 1 click on ~59 impressions as a ~360-word stub, beside a second entry on
 * the same idea (ros-topic). It owns the ROS 2 topic queries (what a topic is,
 * ros2 topic commands, topic QoS, "subscriber not receiving"); ros-topic 308s
 * here, quality-of-service keeps every QoS policy in depth and the ROS 2 fix
 * page owns the exact "nodes can't see each other" error.
 *
 * 4 Dec 2026 (task 51): /atlas/concept/pwm-signal had ~5 average position and
 * 2 clicks on ~48 impressions as a ~370-word stub, beside a second entry on the
 * same idea (pwm). It owns "what is PWM", duty cycle and PWM frequency; pwm 308s
 * here. The Quick Lesson pwm-motor-speed keeps the video query, motor-driver
 * keeps driver choice and servo-motor keeps servo internals.
 *
 * 4 Dec 2026 (task 51): /atlas/concept/model-predictive-control had ~7 average
 * position and 1 click on ~47 impressions as a ~390-word stub with unsourced
 * claims. It owns "what is MPC", MPC vs PID and receding-horizon control.
 * lqr-controller keeps LQR, trajectory-optimization keeps whole-motion
 * optimisation and nav2 keeps the navigation stack (MPPI is described here).
 *
 * 5 Dec 2026 (task 51): /atlas/concept/kalman-filter was a ~1,300-word page with
 * one source, an unsourced space-mission list and sample code that did not run
 * (dt undefined). It owns "what is a Kalman filter", the Kalman gain and Q/R
 * tuning. extended-kalman-filter keeps EKF/Jacobian detail, complementary-filter
 * keeps the single-angle IMU blend, sensor-fusion keeps the general problem and
 * the Quick Lessons averaging-noise / sensor-fusion keep the video queries.
 *
 * 5 Dec 2026 (task 51): /atlas/concept/inverse-kinematics was a ~1,100-word page
 * with two loose sources and unsourced claims (an India-only example, humanoid
 * solve rates); Google showed it at ~35 average position with 0 clicks. It owns
 * "what is inverse kinematics", the two-link solution, numerical IK and damped
 * least squares. jacobian keeps the Jacobian itself, singularity and
 * redundant-manipulator keep their topics in depth, moveit keeps MoveIt, and
 * the Quick Lesson inverse-kinematics keeps the video query.
 *
 * Query → owning path.
 */
export const ATLAS_QUERY_OWNER: Record<string, string> = {
  'a* algorithm': '/atlas/concept/a-star-algorithm',
  'a star algorithm': '/atlas/concept/a-star-algorithm',
  'a* search algorithm': '/atlas/concept/a-star-algorithm',
  'a star algorithm robotics': '/atlas/concept/a-star-algorithm',
  'a* heuristic': '/atlas/concept/a-star-algorithm',
  'screw theory': '/atlas/concept/screw-theory',
  'screw theory robotics': '/atlas/concept/screw-theory',
  'screw motion': '/atlas/concept/screw-theory',
  'twist and wrench': '/atlas/concept/screw-theory',
  'product of exponentials': '/atlas/concept/screw-theory',
  'timed elastic band': '/atlas/concept/timed-elastic-band',
  'time elastic band': '/atlas/concept/timed-elastic-band',
  'timed elastic band algorithm': '/atlas/concept/timed-elastic-band',
  'teb local planner': '/atlas/concept/timed-elastic-band',
  'esp32 robotics': '/atlas/concept/esp32-robotics',
  'esp32 robot': '/atlas/concept/esp32-robotics',
  'esp32 motor control': '/atlas/concept/esp32-robotics',
  'esp32 encoder': '/atlas/concept/esp32-robotics',
  'esp32 micro-ros': '/atlas/concept/esp32-robotics',
  'c++ for robotics': '/atlas/concept/c-plus-plus-robotics',
  'c++ robotics': '/atlas/concept/c-plus-plus-robotics',
  'cpp robotics': '/atlas/concept/c-plus-plus-robotics',
  'c++ ros2': '/atlas/concept/c-plus-plus-robotics',
  'rclcpp': '/atlas/concept/c-plus-plus-robotics',
  'four bar linkage': '/atlas/concept/4-bar-linkage',
  '4 bar linkage': '/atlas/concept/4-bar-linkage',
  'four bar linkage gripper': '/atlas/concept/4-bar-linkage',
  'four bar linkage robot arm': '/atlas/concept/4-bar-linkage',
  'grashof condition': '/atlas/concept/4-bar-linkage',
  'denavit hartenberg': '/atlas/concept/denavit-hartenberg',
  'denavit-hartenberg parameters': '/atlas/concept/denavit-hartenberg',
  'dh parameters': '/atlas/concept/denavit-hartenberg',
  'what are dh parameters': '/atlas/concept/denavit-hartenberg',
  'gear train': '/atlas/concept/gear-train',
  'compound gear train': '/atlas/concept/gear-train',
  'idler gear': '/atlas/concept/gear-train',
  'gear ratio': '/atlas/concept/gear-ratio',
  'how to calculate gear ratio': '/atlas/concept/gear-ratio',
  'feedback loop': '/atlas/concept/feedback-loop',
  'feedback loop in robotics': '/atlas/concept/feedback-loop',
  'closed loop control': '/atlas/concept/feedback-loop',
  'closed-loop control': '/atlas/concept/feedback-loop',
  'feedback control': '/atlas/concept/feedback-loop',
  'depth sensor': '/atlas/concept/depth-sensor',
  'depth camera': '/atlas/concept/depth-sensor',
  'what is a depth camera': '/atlas/concept/depth-sensor',
  'rgb-d camera': '/atlas/concept/depth-sensor',
  lqr: '/atlas/concept/lqr-controller',
  'lqr controller': '/atlas/concept/lqr-controller',
  'linear quadratic regulator': '/atlas/concept/lqr-controller',
  'lqr control': '/atlas/concept/lqr-controller',
  'what is lqr': '/atlas/concept/lqr-controller',
  'lqr cart pole': '/atlas/concept/lqr-controller',
  'optical flow sensor': '/atlas/concept/optical-flow-sensor',
  'optical flow': '/atlas/concept/optical-flow',
  moveit: '/atlas/concept/moveit',
  moveit2: '/atlas/concept/moveit2-stack',
  'complementary filter': '/atlas/concept/complementary-filter',
  'pose graph optimization': '/atlas/concept/pose-graph-optimization',
  'pose graph': '/atlas/concept/pose-graph-optimization',
  'differential drive': '/atlas/concept/differential-drive',
  'differential drive robot': '/atlas/concept/differential-drive',
  'swerve drive': '/atlas/concept/swerve-drive',
  'swerve drive kinematics': '/atlas/concept/swerve-drive',
  'what is swerve drive': '/atlas/concept/swerve-drive',
  'physics engine': '/atlas/concept/physics-engine',
  'what is a physics engine': '/atlas/concept/physics-engine',
  'physics engine for robotics': '/atlas/concept/physics-engine',
  'vision language action model': '/atlas/concept/vision-language-action-model',
  'vision-language-action model': '/atlas/concept/vision-language-action-model',
  'vla model': '/atlas/concept/vision-language-action-model',
  'what is a vla model': '/atlas/concept/vision-language-action-model',
  'force control': '/atlas/concept/force-control',
  'force control robotics': '/atlas/concept/force-control',
  'hybrid position force control': '/atlas/concept/force-control',
  'finite state machine': '/atlas/concept/finite-state-machine',
  'fsm robotics': '/atlas/concept/finite-state-machine',
  'state machine robotics': '/atlas/concept/finite-state-machine',
  'motor driver': '/atlas/concept/motor-driver',
  'what is a motor driver': '/atlas/concept/motor-driver',
  'motor driver for robots': '/atlas/concept/motor-driver',
  'robot chassis': '/atlas/concept/chassis',
  'chassis on robot': '/atlas/concept/chassis',
  'chassis on a humanoid robot': '/atlas/concept/chassis',
  'robot chassis material': '/atlas/concept/chassis',
  colcon: '/atlas/concept/colcon',
  'what is colcon': '/atlas/concept/colcon',
  'colcon build': '/atlas/concept/colcon',
  'colcon ros2': '/atlas/concept/colcon',
  'ros2 topic': '/atlas/concept/ros2-topics',
  'ros2 topics': '/atlas/concept/ros2-topics',
  'ros 2 topics': '/atlas/concept/ros2-topics',
  'ros topic': '/atlas/concept/ros2-topics',
  'what is a ros topic': '/atlas/concept/ros2-topics',
  'ros2 topic list': '/atlas/concept/ros2-topics',
  'ros2 topic echo': '/atlas/concept/ros2-topics',
  pwm: '/atlas/concept/pwm-signal',
  'what is pwm': '/atlas/concept/pwm-signal',
  'pwm signal': '/atlas/concept/pwm-signal',
  'pulse width modulation': '/atlas/concept/pwm-signal',
  'pwm duty cycle': '/atlas/concept/pwm-signal',
  'pwm frequency for motor': '/atlas/concept/pwm-signal',
  'model predictive control': '/atlas/concept/model-predictive-control',
  mpc: '/atlas/concept/model-predictive-control',
  'what is model predictive control': '/atlas/concept/model-predictive-control',
  'mpc vs pid': '/atlas/concept/model-predictive-control',
  'mpc robotics': '/atlas/concept/model-predictive-control',
  'receding horizon control': '/atlas/concept/model-predictive-control',
  'kalman filter': '/atlas/concept/kalman-filter',
  'what is a kalman filter': '/atlas/concept/kalman-filter',
  'kalman filter explained': '/atlas/concept/kalman-filter',
  'kalman filter robotics': '/atlas/concept/kalman-filter',
  'kalman gain': '/atlas/concept/kalman-filter',
  'kalman filter q and r tuning': '/atlas/concept/kalman-filter',
  'inverse kinematics': '/atlas/concept/inverse-kinematics',
  'what is inverse kinematics': '/atlas/concept/inverse-kinematics',
  'inverse kinematics explained': '/atlas/concept/inverse-kinematics',
  '2d inverse kinematics': '/atlas/concept/inverse-kinematics',
  'is inverse kinematics hard': '/atlas/concept/inverse-kinematics',
  'damped least squares ik': '/atlas/concept/inverse-kinematics',
  costmap: '/atlas/concept/costmap',
  'what is a costmap': '/atlas/concept/costmap',
  'costmap ros2': '/atlas/concept/costmap',
  'nav2 costmap': '/atlas/concept/costmap',
  'cost map robotics': '/atlas/concept/costmap',
  'costmap layers': '/atlas/concept/costmap-layers',
  'layered costmap': '/atlas/concept/costmap-layers',
  'robot link': '/atlas/concept/link-robot',
  'robot arm link': '/atlas/concept/link-robot',
  'link in robotics': '/atlas/concept/link-robot',
}

/**
 * Atlas path → the Quick Lesson that teaches the same idea as a 60-second
 * video with an interactive demo.
 *
 * Derived, not hand-written: every Quick Lesson already declares the Atlas
 * entries it goes deeper into, so inverting that list gives the reverse link
 * for free and can never drift out of sync. Twelve Quick Lessons share a slug
 * with an Atlas concept (slam, lidar, pid-controller, inverse-kinematics…);
 * showing the video on the Atlas page is what makes two pages on one topic
 * useful rather than competing — different intent, mutually linked.
 */
const LESSON_BY_ATLAS_PATH: Map<string, { slug: string; title: string }[]> = (() => {
  const map = new Map<string, { slug: string; title: string }[]>()
  const add = (path: string, lesson: { slug: string; title: string }) => {
    const list = map.get(path) ?? []
    if (!list.some((l) => l.slug === lesson.slug)) list.push({ slug: lesson.slug, title: lesson.title })
    map.set(path, list)
  }
  for (const lesson of SHORTS) {
    // An exact slug match is the strongest possible signal of the same topic,
    // so it goes first; otherwise the first lesson to claim a concept keeps it.
    add(`/atlas/concept/${lesson.slug}`, lesson)
  }
  for (const lesson of SHORTS) {
    for (const link of lesson.atlas) add(link.href.split('?')[0].replace(/\/+$/, ''), lesson)
  }
  return map
})()

/** The Quick Lesson for an Atlas entry, if one teaches the same idea (and its Short is public). */
export function quickLessonForAtlas(
  type: string,
  slug: string,
): { slug: string; title: string; href: string } | null {
  const list = LESSON_BY_ATLAS_PATH.get(`/atlas/${type}/${slug}`) ?? []
  const hit = list.find((l) => {
    const full = SHORTS.find((x) => x.slug === l.slug)
    return full ? isLive(full) : false
  })
  if (!hit) return null
  return { ...hit, href: `/shorts/${hit.slug}` }
}
