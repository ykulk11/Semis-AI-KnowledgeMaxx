export const packagingNotes: Record<string, [string, string, string, string]> = {
  'packaging-why-bottleneck': [
    'Think of a city that keeps building taller office towers but never widens the bridges. Eventually the bridges, not the buildings, decide how much business the city can do. Chips hit the same wall: arithmetic got cheap, but feeding the arithmetic with data did not. Packaging is bridge building, moving memory and logic close enough that the wires between them stop being the limit.',
    'When an accelerator launch slips, the cause is often not the design or the wafers but booked-out assembly lines and substrates. Investors and customers who only track wafer starts miss the real constraint. Watching packaging capacity announcements, prepayments and substrate orders tells you how many finished accelerators can actually ship next year.',
    'Packaging is not just putting a finished chip in a protective shell anymore. In an AI accelerator the package contains much of the architecture: where memory sits, how wide the interfaces are and how much energy each byte costs.',
    'chiplet-package',
  ],
  'packaging-package-anatomy': [
    'Picture a wedding cake in reverse: the finest detail is at the top, where the die connects through bumps a tenth of a millimeter apart, and each layer below spreads those connections wider until solder balls a millimeter apart meet the board. Every layer exists because the layer above is too dense for the layer below to handle directly.',
    'A cracked joint under one corner of a big package can kill a server that cost more than a house. That is why underfill recipes, lid design and substrate stiffness get engineering attention out of proportion to their glamour. Reliability at the package level is what lets a data center run a hundred thousand accelerators without constant replacements.',
    'The substrate inside the package is not the same as the circuit board. It is a precision component built with semiconductor-style processes, and it can cost more than the board it eventually solders onto.',
    'wiring-the-die',
  ],
  'packaging-chiplets-interposers': [
    'Imagine two office buildings that need a thousand conversations a day between them. You can build a full shared floor connecting them, a few enclosed skybridges where the traffic is, or stack one building on top of the other. Interposers, bridges and 3D stacking are those three choices, trading construction cost against walking distance and how hard the building is to air-condition.',
    'Choosing CoWoS-L over CoWoS-S is a business decision as much as a technical one: less silicon in the interposer, more capacity from the same line, slightly different wiring limits. As packages grow past one reticle field, bridge-based designs stop being an optimization and become the only way to build the product at all.',
    'Chiplets do not automatically make a chip cheaper. They trade die yield savings against assembly cost, test cost and the energy of crossing die boundaries. The split only pays when the boundary is chosen where traffic is naturally thin.',
    'hbm-bandwidth',
  ],
  'packaging-hbm-stacking': [
    'Think of a parking garage where every floor needs its own elevator shafts down to the lobby. The TSVs are those shafts, drilled through each DRAM floor so data never has to drive around the outside of the building. Thinning the dies is like lowering each ceiling so twelve floors still fit under the height limit.',
    'The bonding recipe is a genuine competitive weapon. A supplier whose stacking method yields better at 12-high or 16-high ships more stacks from the same wafers, which is why HBM market share can swing on process details that never appear in a spec sheet. Qualification by accelerator customers then locks that advantage in for a generation.',
    'An HBM stack is not one memory chip. It is a dozen dies plus a base die that must all work together, and its price reflects the yield of the whole tower, not just the silicon area.',
    'kv-cache',
  ],
  'packaging-hbm-generations': [
    'Bandwidth is a doorway problem: total flow equals how wide the doorway is times how fast people walk through it. HBM generations widened the doorway to 1,024 pins, then made everyone walk faster, and HBM4 doubles the doorway again. Capacity is a separate question, answered by how many floors of storage sit behind the door.',
    'A model that fits in memory but starves for bandwidth wastes the arithmetic it paid for, while extra capacity with no bandwidth just holds a bigger model that answers slowly. Matching stack count, capacity and bandwidth to the workload is why accelerator lineups differ by memory configuration as much as by logic.',
    'Twice the pins does not mean twice the product for free. The logic die needs shoreline to land those pins, the package needs wiring to route them, and both compete with everything else trying to live at the die edge.',
    'roofline',
  ],
  'packaging-substrates': [
    'A substrate is a layer cake where each layer is icing spread flat, holes poked through, and copper piped into patterns. Ten or twenty layers later you have a board precise enough to fan out thousands of connections. The icing, ABF film, comes from a seasoning company, which tells you how strange this supply chain is.',
    'Substrate capacity is ordered years ahead and qualified per design, so a sudden demand surge cannot be answered quickly. That rigidity is why substrate makers signed long-term agreements with prepayments during the shortage, and why accelerator roadmaps now lock substrate sizes early.',
    'A bigger package is not just a scaled-up small one. Warpage, power delivery and signal routing all get harder with size, which is why substrate technology, not logic design, often sets the maximum package a generation can ship.',
    'ai-supply-chain',
  ],
  'packaging-osat-supply-chain': [
    'Think of wafer fabs as farms and OSATs as the packing plants that clean, box and inspect the produce. For ordinary chips that split works fine. For AI accelerators, the packing plant had to move inside the farm, because the packaging recipe and the crop were designed together and the finished product is worth too much to hand off casually.',
    'Where advanced packaging capacity gets built is now industrial policy. New OSAT and foundry packaging plants in the United States, Vietnam and elsewhere are about supply security as much as cost, and customers qualify second sources even at higher prices to avoid a single point of failure.',
    'Assembly and test are not one step. A line can have idle bonders while final test is saturated, so capacity headlines that do not name the step can mislead you about how fast supply can respond.',
    'supply-commitments',
  ],
  'packaging-yield-cost': [
    'Imagine assembling a watch from ten handmade parts, where dropping any one part ruins all ten. Your real cost is not the parts list, it is the parts list divided by how often the watch survives assembly. Multi-die packages work the same way, except the parts cost thousands of dollars and the drop happens invisibly, inside a bond you cannot undo.',
    'This math explains supplier behavior that looks stubborn from outside: refusing design tweaks, charging for capacity reservations, and pricing HBM stacks by tested yield rather than wafer cost. It also explains why a few points of assembly yield can be worth more than a process node improvement.',
    'A 99 percent step sounds excellent and still compounds badly. Ten such steps pass only about 90 percent of packages, so yield claims always need the number of required steps attached.',
    'defect-density',
  ],
  'packaging-hybrid-bonding': [
    'Solder bumps are like connecting two buildings with rope bridges: fine at a distance, hopeless when you need a doorway every few meters. Hybrid bonding presses the buildings together so the walls themselves join, with copper pads meeting copper pads. The connection stops looking like packaging and starts looking like one continuous structure.',
    'Cache stacked on a processor was the proof of concept. Logic stacked on logic, and memory stacked directly on compute, are the larger prize, because they attack the data movement cost that limits AI hardware. Whoever makes hybrid bonding cheap at volume changes what chip architectures are practical.',
    'Finer pitch is not free density. Alignment, flatness and particle control all tighten together, and a process that works in a lab can still lose money in a factory until its yield matures.',
    'transistor-switch',
  ],
  'packaging-hbm4-glass': [
    'The package used to be the frame around the painting. Now the frame holds memory, optics, power delivery and pieces of logic, and the painting is one component among several. HBM4 base dies and glass substrates are the frame getting smarter and stronger at the same time.',
    'Each integration trend pulls a different industry into the package: memory makers, optics vendors, substrate chemists, glass manufacturers. Competitive advantage shifts toward whoever coordinates that coalition and secures assembly capacity, which is why packaging partnerships now headline product launches.',
    'Roadmap slides make every trend arrive on schedule and work together. In practice they compete for shoreline, heat budget and factory capacity, so real products adopt them one painful step at a time.',
    'optical-link',
  ],
}
