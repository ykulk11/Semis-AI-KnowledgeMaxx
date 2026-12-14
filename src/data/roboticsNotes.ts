export const roboticsNotes: Record<string, [string, string, string, string]> = {
  'robotics-embodied-intelligence': [
    'Picture a chess program versus a chess-playing robot arm. The program can explore a million moves internally and take none of them. The arm gets one real move at a time, and if it knocks the king over, the position on the board has genuinely changed. That is the whole difference: a body turns predictions into commitments, and the world keeps the receipts.',
    'This is why robotics progress looks slower than chatbot progress even with the same underlying models. Every experiment costs hardware time, wears parts and risks breakage. Teams that structure the problem into fast reflex loops and slow thinking loops get reliable behavior out of imperfect models, which is exactly how animals manage it too.',
    'A smarter model does not remove the physics. Even a perfect planner must respect torque limits, friction and the half-second it takes to fall over. Intelligence helps choose good actions, but the body decides which actions exist.',
    'model-to-application',
  ],
  'robotics-sensors-perception': [
    'Close your eyes and touch your nose. You can do it because proprioception tells you where your arm is without looking. Now imagine picking a coin off a table with numb fingers: you can see it, but the final grab is guesswork. Robots need the same trio you use, vision for the scene, proprioception for the body, and touch for the moment of contact.',
    'Sensor choice quietly determines what tasks are even learnable. A policy trained without force feedback cannot learn to feel a part seat into a fixture, no matter how big the model is. When a demo fails at the last centimeter, the fix is often a sensor, not more training data.',
    'More cameras do not equal better perception. Extra viewpoints help with occlusion, but depth accuracy, latency and calibration matter just as much. A slightly blurry depth map delivered in 5 milliseconds can beat a gorgeous one that arrives after the grasp has already failed.',
    'multimodal-models',
  ],
  'robotics-actuators-torque': [
    'Think of a bicycle in a low gear climbing a hill. Your legs spin fast, the wheel turns slowly, and you can push hard without stalling. A robot gearbox does the same trade. The catch is the reverse trip: try pushing the bike backward in that low gear and your legs would have to spin wildly. High gear ratios make joints strong but stubborn, which is exactly what you do not want when the joint bumps into a person.',
    'Actuator sizing sets the robot weight, battery size, heat and price all at once, because bigger motors need bigger structure to carry them and bigger batteries to feed them. Engineers call this the mass spiral. Breaking it with torque-dense motors is worth more than most algorithmic wins.',
    'Peak torque on a datasheet is not the torque you can use all day. Motors overheat, so continuous torque, the level sustainable without cooking the windings, is the number that decides whether a robot can hold a box while waiting for an elevator.',
    'power-and-cooling',
  ],
  'robotics-harmonic-drives': [
    'Imagine a belt slightly too small for a pulley, stretched over it so it only grips at two opposite spots. As the grip points travel around, the belt creeps forward by a tiny amount each revolution. A harmonic drive is that idea in steel: a flexible ring, deliberately deformed, advancing two teeth at a time. Enormous reduction, almost no slack, in a package the size of a hockey puck.',
    'This one component explains a lot of humanoid strategy. If reducers are scarce and expensive, a design with fewer, cleverer joints beats a design that copies human anatomy joint for joint. It also explains why actuator startups raise serious money: owning the bottleneck part is owning the industry pace.',
    'Zero backlash does not mean zero flex. A harmonic drive twists measurably under load, like a stiff spring, and controllers must account for that wind-up or the arm will oscillate when it stops suddenly.',
    'metrology-defects',
  ],
  'robotics-physics-simulation': [
    'Flight simulators let pilots practice engine failures that would be insane to rehearse in a real plane. Robot simulation is the same bargain at larger scale: a humanoid can fall down a staircase ten thousand times overnight, in parallel, and nobody has to pick it up, recharge it or order new knees. The falls are the curriculum.',
    'Simulation converts robotics into a compute problem, which is why GPU companies build robotics platforms. Whoever sells the simulated experience, the physics engine, the synthetic data and the training cluster, takes a cut of every robot company learning curve, the same position chipmakers occupy in language models.',
    'A simulator is a model of physics, not physics itself. Contact, friction and soft materials are approximations, and policies are brilliant at exploiting approximation errors, learning tricks that only work inside the simulation. Pretty simulated behavior is a hypothesis, not a result.',
    'training-compute',
  ],
  'robotics-sim-to-real': [
    'Practice free throws on a hoop that is randomly a little higher, lower, or tilted, with balls of slightly different weight. On game day, the regulation hoop feels easy. Domain randomization is that training philosophy for robots: make practice harder and more varied than reality, so reality lands inside the comfort zone instead of outside it.',
    'The sim-to-real gap is where robotics timelines go to die. A demo in simulation proves the approach can work somewhere; the engineering months go into friction coefficients, latency budgets and sensor noise. Investors and customers who understand this ask one question: show me the same policy on the real robot, unedited, ten times in a row.',
    'Randomizing everything is not automatically better. Randomize too widely and the policy learns a timid average behavior that is mediocre everywhere. The art is randomizing the parameters that actually differ between your simulator and your robot, which requires measuring the real machine honestly.',
    'agent-evaluation',
  ],
  'robotics-vla-models': [
    'A VLA is like hiring someone who has read every cookbook and seen every kitchen photo, then teaching them to actually use your stove. The reading gives them concepts, ingredients, tools, what done looks like. The hands-on training is comparatively small but irreplaceable, because knowing what a mug is and closing fingers around one are different kinds of knowledge.',
    'VLAs are the main reason humanoid timelines compressed. Instead of hand-programming each task, teams fine-tune a general model with demonstrations, so capability scales with data and compute the way language models did. The open fight is over action representation and data, not over whether the recipe works at all.',
    'A VLA that follows instructions is not a robot that understands consequences. It can fluently execute put the cup on the edge of the table without any internal alarm about gravity. Guardrails, verification and recovery behavior have to be engineered around it.',
    'transformer-attention',
  ],
  'robotics-data-flywheel': [
    'Every Tesla on the road quietly teaches the fleet about weird intersections. Robot fleets promise the same compounding: each deployed humanoid meets the oddly shaped box, the slippery floor and the blocked aisle, and those encounters become training data no lab could have staged. The first fleet into a workplace learns things the second fleet cannot buy.',
    'This reframes early deployments. A pilot that barely breaks even can still be the right move if it returns exclusive real-world data, and a flashy demo with no data rights can be worthless. When evaluating robotics companies, ask who owns the deployment data and how fast it re-enters training.',
    'Data volume alone is not the flywheel. Unlabeled, unfiltered hours of a robot succeeding at easy tasks teach little. The valuable data is diverse, failure-rich and curated, which takes human review and good tooling, not just more robots.',
    'learning-from-examples',
  ],
  'robotics-humanoid-economics': [
    'Airlines do not buy planes, they buy seat-hours. A plane on the ground earns nothing, which is why utilization, turnaround time and maintenance dominate airline economics. Humanoids are the same asset class: the sticker price matters far less than how many productive hours the machine delivers between breakdowns and battery swaps.',
    'This is the lens for every humanoid headline. A cheaper robot that needs constant supervision can cost more per task than an expensive one that runs two shifts alone. The winning metric is cost per successful task, including the humans still in the loop, and honest companies report it that way.',
    'Matching a human wage is not the bar in a labor shortage. If the alternative is an unfilled shift and lost output, a robot can win at a higher hourly cost. Conversely, where labor is plentiful and cheap, even a good robot may not pencil out yet.',
    'economics-of-inference',
  ],
  'robotics-supply-chain-safety': [
    'The chip shortage taught every industry the same lesson: the part you cannot get is your production schedule. Humanoids stack several such parts, precision reducers, magnet motors, batteries, into one product, then add a requirement chips never faced: the product walks around next to people and must prove it will not hurt them.',
    'Safety certification is a moat disguised as paperwork. The first companies with certified, insurable humanoids working beside people get access to the largest labor markets, while uncertified rivals stay in cages and pilots. Expect safety cases, incident logs and standards work to feature in serious robotics diligence.',
    'A robot that has never hurt anyone in demos is not thereby safe. Safety is about failure modes: power loss mid-step, a sensor blinded by sunlight, a child running into the workspace. What the machine does on its worst day is the product.',
    'supply-commitments',
  ],
}
