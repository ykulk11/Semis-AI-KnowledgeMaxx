import type {Lesson} from '../types'

/**
 * Robotics & Physical AI — "Servo Yards" (see src/districts.ts).
 * Palette: neon #ff5470 / light #ff8fa3 on deep #2e121c.
 * Landmark: The Atlas Arm, a giant articulated robot arm assembling
 * its own district. Arc: embodiment and sensors, actuators, simulation
 * and sim-to-real, vision-language-action models and data, then the
 * economics, supply chain and safety case for humanoids.
 */
export const robotics:Lesson[]=[
 {
  id:'robotics-embodied-intelligence',track:'robotics',rank:1,
  title:'Why a body changes the AI problem',
  summary:'A chatbot can retry a sentence for free. A robot that drops a glass cannot un-drop it, and that changes everything.',
  sections:[
   ['Actions have consequences','A language model produces tokens, and a bad token costs almost nothing: sample again, edit, or apologize. A robot produces forces in the physical world. If it grips too hard it crushes the part, too softly and the part falls. Actions are irreversible, they take real time, and they change the very scene the robot is looking at. Physical AI is therefore not just prediction, it is prediction coupled to a body that must live with its own mistakes.'],
   ['Degrees of freedom','A degree of freedom is one independent way a body can move, usually one joint rotating about one axis. A human arm has about seven from shoulder to wrist, a humanoid robot may have 30 to 50 across its whole body. Every added joint multiplies the space of possible poses, so planning every joint angle explicitly becomes hopeless. That explosion is why modern robotics leans on learned policies that map sensor input straight to joint commands, instead of searching pose space from scratch each second.'],
   ['The control loop','Robots run nested loops at different speeds. A balance controller may update joint torques 500 to 1000 times per second, a motion policy might pick new target poses 10 to 50 times per second, and a planner deciding which shelf to visit may run once every few seconds. Slow thinking is fine at the top, fatal at the bottom: a robot that deliberates for half a second before catching its balance has already fallen. Good architectures keep each decision at the fastest loop that actually needs it.'],
  ],
  terms:[
   ['Embodiment','Having a physical body whose shape, sensors and motors constrain what the intelligence can sense and do.'],
   ['Degree of freedom','One independent direction of motion, typically one joint rotating about one axis.'],
   ['Policy','The rule, often a neural network, that maps observations to actions.'],
   ['Control loop','The repeating cycle of sensing, deciding and actuating, run at a fixed rate.'],
  ],
  sources:[
   ['Figure · Humanoid robots','https://www.figure.ai/'],
   ['Boston Dynamics · Atlas','https://bostondynamics.com/'],
   ['arXiv · RT-1 robotics transformer','https://arxiv.org/abs/2212.06817'],
  ],
  quiz:[
   ['Why can a robot not simply retry a failed action the way a chatbot resamples text?','Physical actions are irreversible and change the scene itself.','Robots have no memory of previous actions.','Retry logic is banned by safety standards.','A dropped or crushed object stays dropped. The world, not just the output, has been changed.'],
   ['A humanoid has 40 joints. Why is explicitly planning every joint angle impractical?','The space of possible poses grows multiplicatively with each joint.','Joint angles cannot be measured accurately.','Forty is above the legal limit for actuators.','Each joint adds a dimension, so combinations explode. Learned policies shortcut the search.'],
   ['Which decision belongs in the fastest control loop?','Adjusting ankle torque to stay balanced','Choosing which warehouse aisle to visit next','Deciding what to say to a supervisor','Balance fails in fractions of a second, so torque correction must run hundreds of times per second.'],
  ],
 },
 {
  id:'robotics-sensors-perception',track:'robotics',rank:1,
  title:'Eyes, ears and a sense of its own joints',
  summary:'Cameras see the world, encoders feel the body, and force sensors notice contact. A robot needs all three.',
  sections:[
   ['Seeing depth, not just pictures','A normal camera records color on a flat grid, but grasping needs distance. Stereo cameras estimate depth from the shift between two viewpoints, the way your two eyes do. Time-of-flight sensors fire light pulses and time their return, while lidar sweeps laser beams to build a point cloud of distances. Each trades range, resolution, cost and robustness to sunlight differently, which is why humanoids often carry several kinds at once.'],
   ['Proprioception: feeling the body','Encoders on each joint report its angle, often thousands of times per second, and an inertial measurement unit (IMU) reports acceleration and rotation of the torso. This internal sense, proprioception, is what lets a robot know where its hand is even with its cameras covered. It is cheap, fast and never occluded, but it says nothing about the object in the hand, so it complements rather than replaces vision.'],
   ['Contact is information','Force and torque sensors in wrists and fingertips detect contact, slip and load. Vision alone struggles at the exact moment of grasping, because the fingers block the camera view of the object. A force spike says the fingers have landed; a sudden drop says the object is slipping. Tactile sensing turns the clumsiest part of manipulation, the last centimeter, into a measurable signal the policy can react to.'],
  ],
  terms:[
   ['Proprioception','Sensing the position and motion of your own body, here via joint encoders and IMUs.'],
   ['Point cloud','A set of measured 3D points describing surfaces around the robot.'],
   ['Encoder','A sensor that reports a joint or motor shaft angle.'],
   ['Occlusion','When one object blocks the sensor view of another, such as fingers hiding a grasped part.'],
  ],
  sources:[
   ['NVIDIA · Robotics','https://www.nvidia.com/'],
   ['IEEE · Robotics and automation','https://www.ieee.org/'],
   ['Stanford · Computer science','https://www.stanford.edu/'],
  ],
  quiz:[
   ['Why does a grasping robot need force sensing if it already has cameras?','Fingers occlude the object at contact, and force detects landing and slip.','Cameras cannot work indoors.','Force sensors are cheaper than any camera.','Vision is weakest exactly at the grasp moment. Contact signals fill that gap.'],
   ['Which sensor tells a robot where its own elbow is with cameras covered?','Joint encoders, its proprioception','A lidar sweep of the room','A microphone array','Encoders report joint angles directly, independent of the outside scene.'],
   ['A time-of-flight sensor measures distance by…','timing how long emitted light takes to return.','comparing two camera viewpoints.','weighing the object it touches.','Distance is half the round-trip time multiplied by the speed of light.'],
  ],
 },
 {
  id:'robotics-actuators-torque',track:'robotics',rank:2,
  title:'Motors, torque and the gearing trade-off',
  summary:'A joint needs torque, not just spin. Gearing multiplies torque but taxes speed, feel and backdrivability.',
  sections:[
   ['Torque is what lifts','Torque is rotational force, measured in newton-meters: force times lever arm. Holding a 5 kg box 0.5 m from the shoulder needs roughly 5 × 9.8 × 0.5, about 25 N·m at that joint, before counting the arm itself. Electric motors naturally spin fast with modest torque, so robot joints almost always add a gearbox to trade speed for torque. Sizing a humanoid starts from these worst-case static loads, then adds margin for acceleration and impacts.'],
   ['The gear ratio bargain','A 100:1 gearbox multiplies motor torque about a hundredfold and divides output speed by a hundred. The hidden costs are friction, backlash (slack between gear teeth) and reflected inertia: the rotor inertia the joint feels scales with the square of the ratio, so a 100:1 joint feels 10,000 times the rotor inertia. That makes high-ratio joints stiff, hard to push around, and poor at sensing external forces through the motor current.'],
   ['Quasi-direct drive','Modern humanoids and robot dogs often use large, torque-dense motors with low ratios, around 6:1 to 10:1, called quasi-direct drive. The joint stays backdrivable, meaning you can push it and the motor feels the push, so software can make it springy and safe around people. The price is a bigger, heavier, more expensive motor and more current, hence heat, for the same holding torque. Actuator choice is where mechanical design, control quality and safety all collide.'],
  ],
  terms:[
   ['Torque','Rotational force, in newton-meters; force multiplied by lever arm.'],
   ['Gear ratio','How many motor turns produce one output turn; torque scales up, speed scales down.'],
   ['Backlash','Slack or play between mating gear teeth when direction reverses.'],
   ['Backdrivable','A joint that external force can push backward through its gearbox.'],
  ],
  sources:[
   ['Boston Dynamics · Robots','https://bostondynamics.com/'],
   ['Figure · Figure 02 and beyond','https://www.figure.ai/'],
   ['Tesla · AI and robotics','https://www.tesla.com/'],
  ],
  quiz:[
   ['Holding a 10 kg load 0.4 m from a joint needs roughly how much torque, ignoring the arm?','About 39 N·m','About 4 N·m','About 400 N·m','Torque is mass × gravity × distance: 10 × 9.8 × 0.4 ≈ 39 N·m.'],
   ['Why does a 100:1 gearbox make a joint feel stiff and hard to backdrive?','Reflected rotor inertia scales with the square of the gear ratio.','The motor spins too slowly to generate torque.','Gear teeth lock whenever power is applied.','Inertia seen at the output is multiplied by ratio squared, here 10,000×.'],
   ['Quasi-direct-drive actuators mainly buy…','backdrivability and force transparency, at the cost of bigger motors.','free torque with no current draw.','elimination of all sensors.','Low ratios keep the joint pushable and compliant, but the motor must supply more torque itself.'],
  ],
 },
 {
  id:'robotics-harmonic-drives',track:'robotics',rank:2,
  title:'Harmonic drives and precision gearing',
  summary:'A flexing steel ring gives humanoids huge reduction ratios with almost no backlash, and one famous supplier bottleneck.',
  sections:[
   ['How a harmonic drive works','A harmonic drive, also called a strain-wave gear, has three parts: an elliptical wave generator, a flexible toothed ring called the flexspline, and a rigid outer ring with slightly more teeth. The ellipse deforms the flexspline so its teeth mesh with the outer ring at two opposite points. Each full turn of the generator advances the flexspline by only the tooth-count difference, often two teeth, giving reductions of 50:1 to 160:1 in one compact stage.'],
   ['Why humanoids love them','The design delivers high torque in a small, light package with near-zero backlash, which matters when a wrist must place a part within a millimeter and reverse direction without a dead zone. The costs are price, a springy torsional flex under load, and wear in the flexspline, whose steel fatigues after millions of flex cycles. Cycloidal reducers are the main rival: tougher under shock loads, generally bulkier. Choosing between them is a core humanoid design decision.'],
   ['A supply-chain chokepoint','Precision reducers are hard to manufacture: tooth profiles, materials and heat treatment all affect backlash and life, so capacity concentrates in a few Japanese and Chinese suppliers, with Harmonic Drive Systems the best-known name. A humanoid needs roughly one reducer per joint, so 30-plus per robot. If humanoid volumes reach hundreds of thousands, reducer capacity, not AI software, may set the production rate, exactly the kind of bottleneck that decides who captures value in a new industry.'],
  ],
  terms:[
   ['Flexspline','The flexible toothed ring in a harmonic drive, deformed by an elliptical wave generator.'],
   ['Strain-wave gear','Another name for a harmonic drive, from the elastic deformation that transmits motion.'],
   ['Torsional stiffness','How much a gearbox twists under applied torque; lower means springier.'],
   ['Cycloidal reducer','A rival precision gearbox using eccentric cycloidal discs, strong under shock loads.'],
  ],
  sources:[
   ['IEEE · Robotics and automation','https://www.ieee.org/'],
   ['Figure · Humanoid platform','https://www.figure.ai/'],
   ['Tesla · Optimus','https://www.tesla.com/'],
  ],
  quiz:[
   ['A harmonic drive achieves a large reduction in one stage because…','each input turn advances the flexspline by only the small tooth-count difference.','the motor is geared through five separate stages.','the flexspline spins faster than the input.','With, say, 100 versus 102 teeth, one turn gains two teeth of motion: about 50:1.'],
   ['Near-zero backlash matters most when a robot…','reverses direction while placing parts precisely.','charges its battery.','streams camera video.','Backlash is a dead zone on reversal; precision placement cannot tolerate it.'],
   ['Why could reducers bottleneck humanoid production?','Every joint needs one, and precision capacity sits with few suppliers.','Reducers contain rare earth magnets only.','They must be imported as finished robots.','Thirty-plus precision gearboxes per robot times large volumes strains concentrated capacity.'],
  ],
 },
 {
  id:'robotics-physics-simulation',track:'robotics',rank:3,
  title:'Training robots in simulated worlds',
  summary:'Physics engines let a robot fall a million times before breakfast. GPUs made that parallelism cheap.',
  sections:[
   ['What a physics simulator does','A simulator tracks bodies, joints, gravity, friction and collisions, integrating the equations of motion in small time steps, often 1/240 of a second or finer. Contact is the hard part: when a foot strikes the floor, the solver must decide how hard the floor pushes back without the foot sinking or bouncing unrealistically. Simulators such as MuJoCo, Isaac Sim and Gazebo differ in speed, contact models and rendering quality, and those differences show up later as sim-to-real gaps.'],
   ['Parallelism changes the economics','A real robot learns slowly: it falls, a human resets it, batteries drain. On a GPU, thousands of simulated copies of the same robot can train simultaneously, each trying slightly different actions. NVIDIA Isaac Gym showed that GPU-parallel physics plus reinforcement learning could teach dexterous manipulation and locomotion in hours of wall-clock time instead of months. Simulation turns robot experience from a hardware-bound trickle into a compute-bound flood, which is why chip companies care about robotics.'],
   ['What simulation cannot give you','Simulators simplify: cables do not snag, cardboard does not crumple quite right, sensors have no dust or glare, and motors do not overheat. Deformable objects, fluids and cloth remain expensive or crude. So simulation is best treated as a cheap first teacher for balance, locomotion and coarse manipulation, with real-world data still needed for the messy last mile. Knowing which skills transfer and which do not is the engineering judgment at the center of physical AI.'],
  ],
  terms:[
   ['Physics engine','Software that integrates motion, gravity, friction and contact for simulated bodies.'],
   ['Contact model','The rules deciding how simulated surfaces push on each other when they touch.'],
   ['Reinforcement learning','Learning by trial and error, maximizing a reward signal over many attempts.'],
   ['Time step','The simulated duration advanced in each integration step.'],
  ],
  sources:[
   ['arXiv · Isaac Gym','https://arxiv.org/abs/2108.10470'],
   ['NVIDIA · Isaac platform','https://www.nvidia.com/'],
   ['Stanford · Robotics research','https://www.stanford.edu/'],
  ],
  quiz:[
   ['Why does GPU-parallel simulation change robot learning economics?','Thousands of robot copies gain experience simultaneously, bounded by compute not hardware.','GPUs remove the need for physics equations.','Simulated robots never fall over.','Experience becomes a compute purchase instead of a fleet-and-reset operation.'],
   ['Which is typically hardest for physics simulators?','Contact and deformable objects like cloth and cables','Gravity on a rigid box','A joint rotating freely','Contact solving and soft-body behavior are where simplifications bite hardest.'],
   ['A simulator steps at 1/240 s. How many steps simulate one minute?','14,400','240','60','240 steps per second × 60 seconds = 14,400 steps.'],
  ],
 },
 {
  id:'robotics-sim-to-real',track:'robotics',rank:3,
  title:'Crossing the sim-to-real gap',
  summary:'Policies trained in simulation meet friction, latency and worn gears. Domain randomization and system ID bridge the gap.',
  sections:[
   ['Naming the gap','A policy that walks perfectly in simulation may stumble on the real robot because the real world differs in friction, mass distribution, motor strength, sensor noise and control latency. This mismatch is the sim-to-real gap. It is not one bug but a distribution shift: the policy overfitted to the exact physics it trained in. Legged robots crossed this gap first, because walking is mostly about the robot’s own body, which engineers can model well. Manipulation, full of varied objects, is harder.'],
   ['Domain randomization','Instead of perfecting one simulated world, train across thousands of randomized ones: vary friction, masses, motor gains, lighting, textures and camera angles. The policy that survives all of them treats the real world as just another variation. OpenAI used this to train a robotic hand to solve a Rubik cube entirely in simulation, and legged-robot teams randomize terrain and pushes so the real floor holds no surprises. Randomization trades peak simulated performance for robustness.'],
   ['System identification and adaptation','The complementary approach measures the real robot and tunes the simulator to match: weigh links, measure joint friction, record how motors respond to commands. That is system identification. Some policies also adapt online, inferring properties like ground friction or payload from recent sensor history and adjusting behavior on the fly. In practice teams stack all three: identify what you can, randomize what you cannot, and adapt to the rest.'],
  ],
  terms:[
   ['Sim-to-real gap','The performance drop when a policy trained in simulation runs on the real robot.'],
   ['Domain randomization','Training across randomized simulated conditions so reality looks like one more variation.'],
   ['System identification','Measuring the real system and fitting simulator parameters to match it.'],
   ['Distribution shift','When deployment conditions differ systematically from training conditions.'],
  ],
  sources:[
   ['arXiv · Domain randomization','https://arxiv.org/abs/1703.06907'],
   ['arXiv · Learning agile locomotion','https://arxiv.org/abs/1901.08652'],
   ['Boston Dynamics · Research','https://bostondynamics.com/'],
  ],
  quiz:[
   ['Domain randomization helps sim-to-real transfer because…','the policy learns robustness across varied physics, so reality is one more variation.','it makes the simulator perfectly accurate.','it removes friction from the real robot.','Robustness across a distribution beats overfitting one exact simulator.'],
   ['System identification means…','measuring the real robot and fitting simulator parameters to it.','giving each robot a serial number.','identifying objects with a camera.','It closes the gap from the measurement side, complementing randomization.'],
   ['Why did legged locomotion cross the sim-to-real gap before general manipulation?','Walking depends mostly on the robot own well-modeled body, not varied objects.','Legs need no sensors.','Manipulation is illegal to simulate.','Fewer unknown external objects means a smaller, more controllable gap.'],
  ],
 },
 {
  id:'robotics-vla-models',track:'robotics',rank:4,
  title:'Vision-language-action models',
  summary:'VLAs put a language model brain on a robot body: see the scene, read the instruction, output motion.',
  sections:[
   ['From words to actions','A vision-language-action (VLA) model takes camera images and a text instruction such as "put the mug in the sink" and outputs robot actions, typically target joint positions or end-effector movements. Architecturally it starts from a pretrained vision-language model, which already knows what mugs and sinks are, and adds an action head trained on robot demonstration data. Google RT-2 showed that this inheritance gives robots semantic generalization: asking for the "extinct animal" toy works because the language model knows which one that is.'],
   ['Action chunking and diffusion','Predicting one tiny motion step at a time is jittery and slow, so modern policies predict a chunk of future actions at once, often 10 to 50 steps, then replan. Diffusion policies generate those chunks by iteratively denoising random noise into a smooth trajectory, which handles multimodal choices, like grasping a handle from the left or the right, better than averaging them into a useless middle. Open models such as OpenVLA and Physical Intelligence pi-zero made these recipes public and comparable.'],
   ['The hierarchy around the VLA','A VLA running a few times per second cannot catch balance, so it sits atop fast low-level controllers that track its targets at hundreds of hertz. Above it, a planner or larger language model may break "clean the kitchen" into sub-tasks. The research frontier is the seams: how much reasoning lives in the VLA, how it recovers from its own errors, and how it knows when to ask for help instead of confidently making a mess.'],
  ],
  terms:[
   ['VLA model','A vision-language-action model mapping images plus instructions to robot actions.'],
   ['Action chunking','Predicting a short sequence of future actions at once instead of one step.'],
   ['Diffusion policy','A policy that generates action trajectories by iterative denoising.'],
   ['End effector','The tool at the end of an arm, such as a gripper or hand.'],
  ],
  sources:[
   ['arXiv · RT-2','https://arxiv.org/abs/2307.15818'],
   ['arXiv · OpenVLA','https://arxiv.org/abs/2406.09246'],
   ['arXiv · Diffusion Policy','https://arxiv.org/abs/2303.04137'],
   ['Figure · Helix VLA','https://www.figure.ai/'],
  ],
  quiz:[
   ['What does a VLA inherit from its pretrained vision-language backbone?','Semantic knowledge of objects and language, enabling generalization to new instructions.','Perfect joint torque control','A complete physics simulator','The backbone knows what things are; robot data teaches how to move toward them.'],
   ['Why predict action chunks instead of single steps?','Smoother, faster execution with replanning, avoiding jittery step-by-step control.','Chunks use less electricity per joint.','Single steps are impossible to represent.','A short horizon of actions executes smoothly while the model thinks again.'],
   ['Why can a VLA not directly run the balance controller?','It runs a few times per second; balance needs corrections hundreds of times per second.','Language models refuse balance tasks.','Balance requires no sensors.','Fast loops stay in classical control; the VLA supplies targets above them.'],
  ],
 },
 {
  id:'robotics-data-flywheel',track:'robotics',rank:4,
  title:'Teleoperation and the robot data flywheel',
  summary:'Robot data cannot be scraped from the web. It is collected by humans driving robots, then compounded by fleets.',
  sections:[
   ['Demonstrations are the bottleneck','Language models trained on the internet text. No equivalent corpus of robot actions exists, so teams collect demonstrations: a human teleoperates the robot, wearing a VR headset or moving leader arms that mirror the robot joints, while cameras and joint angles record every second. Stanford ALOHA showed two low-cost leader arms could gather high-quality bimanual data, and its ACT policy learned tasks like slotting a battery from a few hundred demonstrations. Data quality and diversity beat raw hours.'],
   ['The flywheel logic','Deployed robots generate the scarcest asset in the field: real interaction data from real environments, including failures. Each failure, once labeled and trained on, makes the next policy better, which wins more deployments, which gather more data. That compounding loop is the data flywheel, and it is why companies race to place robots in warehouses and factories even at thin margins. The fleet is not just revenue, it is a data-collection instrument competitors cannot download.'],
   ['Filling the gaps synthetically','Because teleoperation is slow and expensive, teams augment it: simulation generates synthetic demonstrations, video models imagine new scenes, and human egocentric video from headsets teaches visual priors even without robot actions. Cross-embodiment datasets pool demonstrations from many different robot bodies so a policy can learn general manipulation rather than one arm’s quirks. The open question is the exchange rate: how many simulated or borrowed hours equal one real hour on your own robot.'],
  ],
  terms:[
   ['Teleoperation','A human remotely driving a robot while its sensors and actions are recorded.'],
   ['Demonstration','A recorded example of a task performed successfully, used for imitation learning.'],
   ['Imitation learning','Training a policy to copy demonstrated behavior rather than from reward alone.'],
   ['Data flywheel','A loop where deployments generate data that improves the product and wins more deployments.'],
  ],
  sources:[
   ['arXiv · ALOHA and ACT','https://arxiv.org/abs/2304.13705'],
   ['arXiv · pi-zero','https://arxiv.org/abs/2410.24164'],
   ['Tesla · AI data engine','https://www.tesla.com/'],
  ],
  quiz:[
   ['Why is robot training data scarcer than language-model data?','Actions must be physically performed and recorded; there is no web corpus of them.','Robots refuse to be recorded.','Text data is illegal to use.','Every demonstration costs human time and hardware time.'],
   ['In the data flywheel, early deployments matter beyond revenue because…','they generate real failure and interaction data that improves the policy.','they impress investors only.','robots get cheaper when idle.','Fleet data compounds into capability competitors cannot scrape.'],
   ['Cross-embodiment datasets pool data from…','many different robot bodies to learn general manipulation.','only identical robots in one lab.','simulated robots exclusively.','Varied bodies teach skills that transfer instead of one arm’s quirks.'],
  ],
 },
 {
  id:'robotics-humanoid-economics',track:'robotics',rank:5,
  title:'Humanoid economics: cost per useful hour',
  summary:'A humanoid wins when its cost per productive hour beats the wage for the task, after downtime and supervision.',
  sections:[
   ['The bill of materials','A humanoid cost stack is dominated by actuators: 30-plus motor-plus-reducer units, each with drivers and encoders, plus batteries, compute, cameras and structure. Early units cost well into six figures; volume manufacturing targets tens of thousands of dollars, borrowing motors, batteries and cameras from the EV and consumer-electronics supply chains. The learning curve question is whether humanoids ride those existing curves or need bespoke parts at every joint.'],
   ['Cost per task, not sticker price','Buyers compare against labor. Suppose a robot costs $60,000, works 4,000 hours a year for three years, and needs $15,000 a year in maintenance and supervision. That is $105,000 over 12,000 hours, under $9 per hour before downtime. If it runs at half human speed or needs a human watching every move, the effective cost doubles or worse. Utilization is the silent variable: a robot working two shifts beats the same robot working one, with no engineering change at all.'],
   ['Where humanoids win first','The earliest wins are dull, dirty and dangerous jobs with labor shortages: moving totes in warehouses, tending machines, inspecting facilities. These settings are structured, measurable and tolerant of a robot that does three tasks well instead of everything adequately. General-purpose home robots face unstructured chaos and consumer price expectations, so they come later. The form factor question, humanoid versus wheeled arm on a cart, is really a question about whether the environment was built for legs and hands.'],
  ],
  terms:[
   ['Bill of materials','The itemized cost of all components in a product.'],
   ['Utilization','The fraction of time an asset is doing productive work.'],
   ['Cost per productive hour','Total ownership cost divided by hours of useful work delivered.'],
   ['Learning curve','The pattern of unit cost falling as cumulative production volume grows.'],
  ],
  sources:[
   ['Figure · Commercial deployments','https://www.figure.ai/'],
   ['Tesla · Optimus program','https://www.tesla.com/'],
   ['Boston Dynamics · Commercial robots','https://bostondynamics.com/'],
  ],
  quiz:[
   ['A $60,000 robot works 12,000 hours over its life with $45,000 total upkeep. Cost per hour is about…','$8.75','$5.00','$60.00','Total $105,000 divided by 12,000 hours is $8.75 per hour.'],
   ['Why does utilization dominate humanoid economics?','Fixed costs spread over more productive hours with no hardware change.','Robots charge by the hour.','Utilization reduces gravity loads.','Two shifts halve cost per hour versus one shift on identical hardware.'],
   ['Humanoids are likely to win first in…','structured, shortage-hit jobs like warehouse tote moving and machine tending.','unstructured homes at consumer prices.','jobs requiring licensed professional judgment.','Measurable, structured environments forgive narrow capability.'],
  ],
 },
 {
  id:'robotics-supply-chain-safety',track:'robotics',rank:5,
  title:'Supply chains and safety for physical AI',
  summary:'Reducers, magnets and batteries decide how fast humanoids scale. Safety standards decide where they may work.',
  sections:[
   ['The physical supply chain','Scaling humanoids means scaling precision reducers, torque-dense motors with rare-earth magnets, batteries, force sensors and onboard compute. Several of these chains concentrate in China and Japan, so tariffs, export controls and capacity reservations become robotics strategy, not procurement trivia. Vertical integration, making actuators in-house, trades capital and time for control over the bottleneck part. The chip industry lesson applies: whoever owns the scarce component captures the margin and sets the pace.'],
   ['Safety is a system property','A 60 kg humanoid moving at walking speed carries real kinetic energy, so safety cannot be a software patch. It layers: torque limits and compliant control so contact forces stay low, speed limits near people, redundant sensing, emergency stops, and fall behavior that protects bystanders. Standards such as ISO 10218 for industrial robots and ISO/TS 15066 for collaborative operation define force and pressure limits for contact with people, and humanoid-specific standards are being written as deployments grow.'],
   ['Certification gates the market','Enterprises buy robots through safety reviews, insurance and liability analysis. A robot that cannot be certified for working near people is confined to cages, which destroys the humanoid pitch of working in human spaces. So safety engineering is market access: documented risk assessment, tested failure modes, and logged behavior after incidents. The companies that treat safety as a product feature, not paperwork, will be allowed into the most valuable environments first.'],
  ],
  terms:[
   ['Rare-earth magnets','Strong permanent magnets, typically neodymium-based, central to compact motors.'],
   ['Collaborative robot','A robot designed to share workspace with people under force and speed limits.'],
   ['Risk assessment','Systematic identification of hazards, severity and mitigations before deployment.'],
   ['Vertical integration','Making key components in-house instead of buying them from suppliers.'],
  ],
  sources:[
   ['IEEE · Standards and safety','https://www.ieee.org/'],
   ['Boston Dynamics · Safety','https://bostondynamics.com/'],
   ['Figure · Deployment safety','https://www.figure.ai/'],
  ],
  quiz:[
   ['Why is actuator supply a strategic issue for humanoid makers?','Reducers and magnet motors concentrate in few suppliers and every joint needs one.','Actuators are software licenses.','Motors are banned from export everywhere.','Bottleneck components set production pace and capture margin.'],
   ['Safety for a humanoid near people is best described as…','layered: compliant control, speed and force limits, redundancy and standards compliance.','a single emergency-stop button.','purely a matter of slower walking.','No single measure suffices; the layers combine into a certifiable system.'],
   ['Why does certification decide market access?','Uncertified robots get caged, losing the human-space advantage humanoids promise.','Certification lowers motor torque.','Insurers require robots to be humanoid-shaped.','Working near people is the value proposition, and it must be provably safe.'],
  ],
 },
]
