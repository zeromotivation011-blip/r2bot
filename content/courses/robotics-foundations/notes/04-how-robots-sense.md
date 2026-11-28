---
updated: 2026-11-28
reviewed: 2026-11-28
---

## The idea in one sentence

A sensor turns something in the world, such as light, sound, distance, touch or motion, into a signal a robot's computer can read, and without sensors that look at the world a robot can only repeat moves blindly, like the first factory robots, which could not sense anything around them.

## From the world to a number

Your eyes turn light into nerve signals; your ears turn sound waves into nerve signals. A robot sensor does the same job with electronics: it turns something physical into a voltage, and the robot's computer turns that voltage into a number, many times a second.

That number is the robot's only contact with the world. A robot vacuum does not "see" a chair leg. It reads numbers from its sensors and its program decides that those numbers mean "something is in the way". Everything a robot knows comes in this way.

## Sensors that look outward

These sensors measure the world around the robot.

- **Touch.** The simplest sensor is a switch. A robot's front bumper presses a switch when it hits something, and the circuit closes. It cannot tell you how far away a wall is, only that the robot has already touched it.
- **Distance by sound.** An ultrasonic sensor sends a short burst of sound too high for people to hear and times how long the echo takes to come back. Sound travels about 343 metres a second in dry air at 20 °C, so the robot can work out the distance. The popular HC-SR04 hobby sensor uses 40 kHz sound and measures from about 2 cm to 4 m.
- **Distance by light.** Infrared distance sensors and lidar use light instead of sound. Lidar fires laser pulses and times their return, thousands to millions of times a second, often while it spins, to build a map of points around the robot. Many cheap infrared sensors instead work out distance from the angle of the reflected spot.
- **Cameras.** A camera captures a full picture: colour, shape, text, people. It holds far more information than a distance sensor, but the robot needs a lot of computing to make sense of it. NASA's Perseverance mission took 23 cameras to Mars, 19 of them on the rover itself.

## Sensors that look inward

Some sensors measure the robot itself, the way you can feel where your arm is with your eyes shut.

- **Encoders** count how far a wheel or joint has turned. From the wheel turns, a robot can estimate how far it has travelled.
- **An IMU** (inertial measurement unit) combines an accelerometer, which measures acceleration, including the steady pull of gravity that tells it which way is down, and a gyroscope, which measures how fast it is turning. Many IMUs add a magnetometer, a compass. It tells a drone or a walking robot whether it is tilting, so it can correct before it falls.
- **Battery and motor sensors** report charge, current and temperature, so the robot knows when to go back to its charger or ease off a hot motor.

## Every sensor has limits

No sensor is perfect, and knowing the limits matters as much as knowing what a sensor does.

- A **camera** struggles in the dark and in glare.
- An **ultrasonic** sensor can miss soft things that soak up sound, like curtains, and angled surfaces that bounce the echo away.
- **Lidar and infrared** can be fooled by glass, mirrors and black surfaces.
- An **IMU drifts**: small errors add up, so after a while the robot's idea of where it is pointing becomes wrong.

That is why robots usually carry several kinds of sensor and combine them. Many self-driving cars, such as Waymo's robotaxis, use cameras, radar and lidar together, so that one sensor covers another's blind spot (Tesla is a well-known exception that relies on cameras alone). Combining sensors this way is called **sensor fusion**.

## Going further

- **Two ways to classify a sensor.** A standard robotics textbook (Siegwart, Nourbakhsh and Scaramuzza) sorts sensors in two ways. *Proprioceptive* sensors measure the robot's own state (encoders, battery voltage); *exteroceptive* sensors measure the environment (cameras, distance sensors). *Passive* sensors only receive energy that is already there (a camera using daylight); *active* sensors send out energy and measure what comes back (ultrasonic, lidar). Active sensors work in the dark but can interfere with each other.
- **Time of flight.** Ultrasonic sensors and lidar both measure a round trip, so distance = speed × time ÷ 2. Light covers a metre in about 3.3 nanoseconds, so a lidar measuring a wall 1 m away must time a round trip of about 6.7 nanoseconds. This is why lidar needs very fast electronics while an ultrasonic sensor can be timed by a cheap microcontroller.
- **Noise and sampling.** Every reading has some random error (noise), and a sensor reports at a fixed rate (sampling). A robot filters readings, for example by averaging several, and the Kalman filter is the classic tool for combining a noisy measurement with a prediction from a model, weighting each by how uncertain it is.
- **Drift against noise.** Noise is random and shrinks when you average many readings; drift is a slow, steady error that does not. An IMU's gyroscope drifts, so drones and phones correct it with a sensor that does not drift in the same way: the accelerometer for tilt, a magnetometer or GPS for heading, or a camera.

## Try it

- See how combining two imperfect sensors gives a better answer: [Sensor Fusion simulator](/visualizer/fusion).
- Watch an echo become a distance: [How an ultrasonic sensor works](/shorts/ultrasonic-sensor), and see how an IMU feels tilt: [Gyroscope and IMU](/shorts/gyroscope-imu).
- Read more in the Atlas: [sensor](/atlas/concept/sensor), [ultrasonic sensor](/atlas/concept/ultrasonic-sensor), [lidar](/atlas/concept/lidar), [camera vision](/atlas/concept/camera-vision), [encoder](/atlas/concept/encoder), [IMU](/atlas/concept/imu), [tactile sensor](/atlas/concept/tactile-sensor) and [sensor fusion](/atlas/concept/sensor-fusion).

## Sources

1. R. Siegwart, I. R. Nourbakhsh and D. Scaramuzza, [*Introduction to Autonomous Mobile Robots*](https://mitpress.mit.edu/9780262015356/introduction-to-autonomous-mobile-robots/), 2nd edition, MIT Press, 2011, chapter 4 (sensor classification: proprioceptive and exteroceptive, passive and active).
2. SparkFun, [Ultrasonic Distance Sensor - 5V (HC-SR04)](https://www.sparkfun.com/products/13959), product page, and the [HC-SR04 ultrasonic ranging module datasheet](https://cdn.sparkfun.com/assets/a/8/9/c/a/HC-SR04-33_Datasheet.pdf) (40 kHz burst, 2–400 cm).
3. NASA JPL, ["Next Mars Rover Will Have 23 'Eyes'"](https://www.jpl.nasa.gov/news/next-mars-rover-will-have-23-eyes), 31 October 2017.
4. NOAA National Ocean Service, ["What is LIDAR?"](https://oceanservice.noaa.gov/facts/lidar.html).
5. TDK InvenSense, [Motion tracking devices](https://invensense.tdk.com/products/motion-tracking/) (accelerometer, gyroscope and IMU parts).
6. National Institute of Standards and Technology, [CODATA value: speed of light in vacuum](https://physics.nist.gov/cuu/Constants/Value/c.html).
7. W. Moebs, S. J. Ling and J. Sanny, [*University Physics Volume 1*, section 17.2 "Speed of Sound"](https://openstax.org/books/university-physics-volume-1/pages/17-2-speed-of-sound), OpenStax, 2016 (343 m/s at 20 °C).
