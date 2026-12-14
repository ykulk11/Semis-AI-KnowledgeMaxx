export const opticsNotes: Record<string, [string, string, string, string]> = {
  'optics-why-light': [
    'Think of copper as shouting down a hallway and fiber as a flashlight beam in a tube. Shouting works across a room, but the farther and faster you shout, the more the words blur, and you need repeaters to shout them again. The beam arrives almost unchanged. AI clusters outgrew the hallway when thousands of GPUs needed to talk across many racks at once.',
    'A cluster designer choosing link technology is really choosing how large the fast domain can grow. Copper keeps a rack cheap and simple. Optics lets the same conversation span a building, at higher cost per link. That trade decides whether a training job sees one giant machine or a set of islands that must coordinate carefully.',
    'Light is not faster than electricity in any useful sense here. Signals in fiber actually travel slower than in copper. Optics wins on loss and bandwidth over distance, not on raw propagation speed.',
    'gpu-links',
  ],
  'optics-fiber-and-wavelengths': [
    'Picture a wide water slide versus a narrow pipe. On the slide, riders take different lines and arrive spread out. In the pipe, everyone follows the same path and arrives in order. Multimode fiber is the slide, single-mode is the pipe. Colors add a second trick: several flashlights of different colors can share one pipe because the receiver can sort them by color.',
    'A data center operator counts fiber pairs the way an airline counts gates. Wavelength multiplexing packs more bandwidth into existing fiber plant, which matters when conduit space is full. Parallel fiber spends strands to keep optics simple. The right answer depends on whether the building or the module budget is the tighter constraint.',
    'More wavelengths do not multiply reach. Each color still suffers loss and still needs its own laser and receiver. WDM multiplies capacity per fiber, not distance per link.',
    'network-delay',
  ],
  'optics-lasers-and-modulators': [
    'Imagine a lighthouse with a shutter. You can blink the lamp itself, but a hot lamp takes time to brighten and dim, and its color shifts as it does. Keeping the lamp steady and working the shutter gives cleaner flashes. An EML builds lamp and shutter together. A CW laser is the steady lamp, and a silicon chip works the shutter.',
    'Whoever supplies the laser sits upstream of every module design. A switch vendor can change module assemblers more easily than it can replace a qualified 200 gigabit EML source. That is why laser capacity announcements move optics stocks: they change how many finished links the whole industry can ship.',
    'A brighter laser does not fix a bad modulator. Signal quality depends on how cleanly the light is switched, not just how much light arrives. Power and cleanliness are separate budgets.',
    'sand-to-silicon',
  ],
  'optics-silicon-photonics': [
    'Think of a city water system etched into a slab. Channels guide the flow, valves open and close, and sensors measure what passes. Silicon photonics does this with light in silicon channels, using the same lithography that prints chips. The one thing the slab cannot do is make the water, so a laser elsewhere supplies the flow.',
    'Integration changes who can compete. When modulators and detectors come from a CMOS-style fab, volume and yield improve with wafer scale. The scarce input moves upstream to lasers and to the packaging that aligns fiber to chip. Watching where alignment happens tells you where cost hides.',
    'Silicon photonics does not mean the laser is silicon. The name describes the waveguide platform. The light still comes from a III-V device in nearly every shipping design.',
    'wiring-the-die',
  ],
  'optics-transceiver-generations': [
    'Read a module name like a train timetable. The headline speed is the total passengers per hour, but the service pattern matters: how many trains, and how fast each one runs. Eight lanes at 200 and four lanes at 400 both claim 1.6 terabits, yet they demand very different lasers, DSPs and switch chips.',
    'A buyer comparing generations should ask what the switch port count does. One 1.6 terabit port replacing two 800 gigabit ports halves faceplate connections and fiber runs. If module pricing eats that saving, the generation waits. Adoption curves in optics are ratio curves in disguise.',
    'PAM4 does not make the light switch twice as fast. It sends two bits per symbol at a lower symbol rate, trading noise margin for bandwidth. The baud rate and bit rate are different numbers.',
    'leaf-spine',
  ],
  'optics-dsp-and-fec': [
    'Picture listening to a voice recording made through a wall. The words are smeared, but if you know how the wall distorts sound, you can partially undo it. A DSP does that arithmetic billions of times per second. FEC adds a second safety net: extra check information that lets the receiver repair the words it still mishears.',
    'Removing the DSP in LPO designs moves work and risk to the switch chip. Module power falls, but now the switch SerDes, the board traces and the module must all be clean together. Procurement teams should ask who owns the error budget when no single part cleans up the signal.',
    'FEC does not make errors impossible. It converts a measured raw error rate into a much lower delivered rate, within the correction strength of the code. A channel worse than the code can handle fails abruptly.',
    'timing-closure',
  ],
  'optics-co-packaged-optics': [
    'Imagine moving the loading dock from the street to inside the warehouse, right beside the shelves. Trucks, here fiber, load where the goods are, and forklifts stop crossing the whole building. The catch is repairs: a broken dock inside the building is a bigger job than swapping a trailer at the curb.',
    'CPO economics only close at scale. The power saving per link is small; multiplied by tens of thousands of links in an AI fabric, it becomes megawatts and rack space. Small deployments keep pluggables because serviceability is worth more than the watts saved.',
    'Co-packaged does not mean the laser is on the package. Many designs deliberately keep lasers external and replaceable. What moved onto the package is the conversion between electrical lanes and fiber.',
    'chiplet-package',
  ],
  'optics-optical-circuit-switching': [
    'Think of railway points versus a traffic roundabout. A roundabout decides for every car, which is flexible but slow at volume. Points set a route and let a whole train pass untouched. Optical circuit switching sets routes for light. It wins when the trains are long, scheduled and frequent.',
    'Topology becomes a software decision when circuits can be rewired in milliseconds. A scheduler can reshape the fabric around a failed rack or a new job shape without touching cables. The value depends on how predictable the traffic is, so job placement and network control have to be designed together.',
    'An optical circuit switch does not route packets. It holds a connection between fibers while a controller decides. Anything needing per-packet decisions still belongs in a packet switch.',
    'gradient-sync',
  ],
  'optics-supply-chain': [
    'Trace a transceiver backward like a recipe. The finished module is the plated dish, but the scarce ingredient is grown slowly in small batches: laser layers on indium phosphide wafers a few inches across. Every module eats several laser dies, so a small wafer upstream caps a huge market downstream.',
    'For diligence, ask three questions of any optics supplier: do they own epitaxy, what fraction of dies pass test, and which customers have qualified the part. Press releases quote capacity. Revenue follows qualified, yielding capacity, which is a smaller and slower number.',
    'Module assembly is not where the bottleneck usually sits. Assemblers can add lines faster than epitaxy can grow good laser wafers or customers can qualify new parts.',
    'chip-value-chain',
  ],
  'optics-roadmap-economics': [
    'Judge each optics generation the way you would judge a bigger truck. The sticker price rises, but what matters is cost per ton delivered and fuel per ton. A 1.6 terabit module that costs less than two 800 gigabit modules wins even at a higher price, because ports, fiber and power all shrink per gigabit.',
    'Copper defends the rack because it is genuinely better there: cheaper, simpler, lower power. Optics takes territory only as lane speeds shrink copper reach. Any forecast that puts optics everywhere immediately, or nowhere ever, is ignoring the crossover arithmetic.',
    'A roadmap date is not a shipment. Demonstrated parts, qualified parts and volume parts are three different milestones, often years apart in optics.',
    'economics-of-inference',
  ],
}
