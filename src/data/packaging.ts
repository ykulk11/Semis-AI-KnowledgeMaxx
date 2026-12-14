import type { Lesson } from '../types'

export const packaging: Lesson[] = [
  {
    id: 'packaging-why-bottleneck', track: 'packaging', rank: 1,
    title: 'Why packaging became the bottleneck',
    summary: 'See why the step that used to just protect a finished chip now decides how fast AI accelerators can ship.',
    sections: [
      ['The chip outgrew the printer', 'A lithography scanner exposes one field at a time, at most about 858 square millimeters, roughly 33 by 26 millimeters. That ceiling is the reticle limit. A leading AI accelerator wants more logic and far more memory bandwidth than fits in one field, and even a die near the limit yields poorly, because one random defect anywhere on a huge die can kill the whole thing. Splitting the design into several smaller dies only works if something reconnects them with wires nearly as dense as the wires inside a chip. That something is the package.'],
      ['Wires got expensive, transistors got cheap', 'Shrinking transistors made arithmetic cheap, but moving data did not shrink at the same rate. Sending a bit across a circuit board costs far more energy than sending it a millimeter inside a package, and DRAM bandwidth grew much more slowly than processor arithmetic. So designers pulled memory stacks into the package, millimeters from the logic, and connected them with thousands of parallel wires. Packaging stopped being a plastic shell and became part of the computer architecture.'],
      ['Capacity, not design, set the shipping rate', 'Advanced packaging lines, especially TSMC CoWoS capacity for AI accelerators, take years and billions of dollars to expand: cleanrooms, bonders, testers and large substrates all have to arrive together. When demand for accelerators surged, wafers could be ready while packages were not, so customers booked packaging capacity far in advance and sometimes prepaid for it. The bottleneck moved from printing transistors to assembling dies. That is why a district about glue, bumps and substrates sits next to the foundry in Neon City.'],
    ],
    terms: [
      ['Reticle limit', 'The largest area a lithography scanner can expose in one field, about 858 square millimeters.'],
      ['Die', 'One piece of processed semiconductor cut from a wafer.'],
      ['Advanced packaging', 'Assembly methods that connect multiple dies with dense wiring inside one package.'],
      ['Memory wall', 'The growing gap between how fast processors compute and how fast memory can feed them.'],
    ],
    sources: [
      ['TSMC · CoWoS packaging', 'https://3dfabric.tsmc.com/english/dedicatedFoundry/technology/cowos.htm'],
      ['NVIDIA', 'https://www.nvidia.com/en-us/'],
    ],
    quiz: [
      ['Why can a single die not simply grow to hold an entire large AI accelerator?', 'The scanner field caps die size near the reticle limit, and huge dies yield poorly.', 'Silicon wafers are too small to cut one large die from.', 'Large dies cannot be cooled at any power level.', 'Exposure fields top out around 858 square millimeters, and defect risk rises with die area, so designers split the chip and reconnect the pieces in the package.'],
      ['What problem does putting HBM stacks millimeters from the logic mainly solve?', 'Data movement energy and bandwidth between logic and memory', 'The logic die running out of transistors', 'The circuit board having too many layers', 'Short, wide in-package wiring moves far more bytes per joule than board-level connections to distant memory.'],
      ['Wafers for an accelerator are finished but units cannot ship. Which shortage best fits the recent AI supply crunch?', 'Advanced packaging capacity such as CoWoS lines and substrates', 'A shortage of plastic shipping trays', 'Too few customers willing to prepay', 'Assembly and test capacity expanded more slowly than wafer capacity, so packaging slots, not designs, set the shipping rate.'],
    ],
  },
  {
    id: 'packaging-package-anatomy', track: 'packaging', rank: 1,
    title: 'Anatomy of a package, die to board',
    summary: 'Walk a signal from a transistor out through bumps, substrate and solder balls to the circuit board.',
    sections: [
      ['Start at the bumps', 'A modern logic die flips face down and connects through an array of solder bumps, often called C4 bumps, spaced roughly 100 micrometers apart. Finer microbumps, around 25 to 50 micrometers apart, join stacked dies to each other. After bonding, liquid underfill is drawn into the gap and cured. It matters because silicon and organic packaging materials expand at different rates when heated; underfill spreads that stress so the tiny joints do not crack over thousands of power cycles.'],
      ['Cross the substrate', 'Under the dies sits the package substrate, a small multilayer board, often 50 to 100 millimeters across on AI parts. Its top layers fan the dense bump pattern out to a coarser grid, carry power in thick copper planes, and route signals that leave the package. The substrate is also mechanical: it stiffens the assembly and sets how flat the whole package stays. A metal lid or stiffener ring on top protects the dies and spreads heat into the heatsink through thermal interface material.'],
      ['Land on the board', 'The bottom of the substrate carries a ball grid array, or BGA: hundreds to thousands of solder balls at pitches near 0.8 to 1 millimeter. In the factory the package is placed on the circuit board and heated until the balls melt and freeze into joints. Notice the staircase: connections get coarser at every step from transistor to board, and each step adds delay, energy cost and a chance to fail. Good packaging design is mostly about managing that staircase.'],
    ],
    terms: [
      ['Underfill', 'A cured resin in the gap under a flipped die that spreads thermal-expansion stress across the joints.'],
      ['Package substrate', 'The multilayer board inside a package that fans die connections out to the board and carries power.'],
      ['BGA', 'Ball grid array, the grid of solder balls that joins a package to a circuit board.'],
      ['Thermal interface material', 'A compound that fills microscopic gaps between a die or lid and its heatsink.'],
    ],
    sources: [
      ['Intel', 'https://www.intel.com/'],
      ['TSMC', 'https://www.tsmc.com/english'],
    ],
    quiz: [
      ['Which order does a signal cross leaving a flipped logic die?', 'Bumps, package substrate, BGA balls, circuit board', 'BGA balls, bumps, circuit board, substrate', 'Substrate, BGA balls, bumps, circuit board', 'The die connects through its bumps into the substrate, then out through the ball grid array into the board.'],
      ['What does underfill protect against?', 'Joints cracking as silicon and organic materials expand at different rates', 'The die absorbing moisture from the air', 'Signals leaking between neighboring bumps', 'Underfill mechanically couples the die to the substrate so thermal cycling stress is shared instead of concentrating in the solder joints.'],
      ['Which connection pitch is the coarsest in a typical AI package?', 'BGA balls at about 1 millimeter', 'Microbumps at about 40 micrometers', 'C4 bumps at about 100 micrometers', 'Pitches widen at every level of the hierarchy, and the board-level ball grid is the coarsest step.'],
    ],
  },
  {
    id: 'packaging-chiplets-interposers', track: 'packaging', rank: 2,
    title: 'Chiplets, interposers and bridges',
    summary: 'Compare CoWoS, InFO, EMIB and Foveros, four ways to wire dies together inside one package.',
    sections: [
      ['Lay dies side by side', 'In 2.5D packaging, dies sit next to each other on a wiring layer. TSMC CoWoS-S uses a silicon interposer, a slab of silicon carrying sub-micrometer wires and vertical connections down to the substrate. It gives the densest wiring but the interposer is a big, expensive piece of processed silicon. CoWoS-R swaps it for organic redistribution layers, cheaper but coarser. CoWoS-L keeps organic layers and embeds small silicon bridges only where dense die-to-die wiring is needed, which is where most AI accelerators have landed.'],
      ['Skip the interposer, or embed a bridge', 'TSMC InFO, integrated fan-out, molds dies in epoxy and builds redistribution wiring directly over them, with no interposer and often no substrate. It is thin and cheap, and powers phone processors and some networking chips. Intel EMIB takes the bridge idea further: small silicon bridges are embedded inside cavities in the organic substrate itself, and dies bump down onto them. Both approaches spend silicon only where the wiring density demands it.'],
      ['Stack dies in 3D', 'Intel Foveros and TSMC SoIC stack active dies vertically, so signals travel micrometers instead of millimeters and connection counts explode. The price is heat: a logic die buried under another die is hard to cool, and every die in the stack must work. A useful rule of thumb: 2.5D spends area to buy bandwidth, 3D spends thermal headroom to buy bandwidth. Standards such as UCIe try to make die-to-die interfaces interchangeable so chiplets from different vendors can share a package.'],
    ],
    terms: [
      ['Interposer', 'A wiring layer under side-by-side dies that routes dense connections between them.'],
      ['Redistribution layer', 'Metal wiring built over a die or mold compound to reroute connections to a coarser pitch.'],
      ['EMIB', 'Intel embedded multi-die interconnect bridge, a silicon bridge inside the substrate.'],
      ['UCIe', 'Universal Chiplet Interconnect Express, a standard for die-to-die interfaces.'],
    ],
    sources: [
      ['TSMC · CoWoS packaging', 'https://3dfabric.tsmc.com/english/dedicatedFoundry/technology/cowos.htm'],
      ['Intel', 'https://www.intel.com/'],
    ],
    quiz: [
      ['A design needs dense wiring only along the edges where dies meet. Which approach spends the least silicon on wiring?', 'Silicon bridges embedded in organic layers, as in CoWoS-L or EMIB', 'A full silicon interposer under every die', 'A larger circuit board with more layers', 'Bridges put expensive silicon wiring only where density is required and let cheaper organic layers handle the rest.'],
      ['What distinguishes Foveros-style 3D stacking from CoWoS-style 2.5D?', 'Dies are stacked vertically instead of sitting side by side on a wiring layer.', 'It uses no substrate at all in every product.', 'It connects dies with wires bonded to the circuit board.', 'Vertical stacking shortens connections further but traps heat and requires every die in the stack to be good.'],
      ['Why is a full silicon interposer expensive at AI accelerator sizes?', 'It is a large piece of processed silicon that itself must yield and be tested.', 'Silicon cannot carry electrical signals.', 'It has to be made of the same material as the heatsink.', 'Interposers near reticle size consume wafer capacity and add their own defect risk, which is why bridge variants gained ground.'],
    ],
  },
  {
    id: 'packaging-hbm-stacking', track: 'packaging', rank: 2,
    title: 'How an HBM stack is built',
    summary: 'Thin DRAM dies, drill them with vertical wires, and stack a dozen into one memory tower.',
    sections: [
      ['Drill the dies', 'High bandwidth memory is a tower of DRAM dies, 8, 12 or 16 high, sitting on a base die that handles the interface to the processor. Each DRAM die is thinned to a few tens of micrometers, thinner than a sheet of paper, and pierced by through-silicon vias, or TSVs: copper-filled holes that carry signals and power vertically through the stack. Thousands of TSVs let every layer talk to the base die without routing around the edges.'],
      ['Bond the tower', 'Dies join with microbumps, and the gaps must be filled. SK hynix uses MR-MUF, mass reflow with molded underfill, flowing resin through the whole stack at once. Samsung has used TC-NCF, thermal compression with non-conductive film, pressing each die down through a film layer. The methods trade warpage control, throughput and void risk differently, and the choice is one reason HBM suppliers are not interchangeable overnight. The finished stack must fit a height budget near 720 micrometers for HBM3-class parts, so taller stacks force thinner dies.'],
      ['Test before it meets the GPU', 'A stack is tested as a known good stack before assembly, because once it is bonded beside an expensive logic die, a bad stack scraps the whole package. DRAM also carries repair features: spare rows and columns can replace defective cells, and error correction handles marginal bits. Even so, HBM yield is a first-order cost driver, since a 12-high stack needs twelve good dies plus a good base die plus eleven good bonds.'],
    ],
    terms: [
      ['TSV', 'Through-silicon via, a vertical copper connection drilled through a thinned die.'],
      ['Base die', 'The logic die at the bottom of an HBM stack that interfaces with the processor.'],
      ['MR-MUF', 'Mass reflow molded underfill, SK hynix method of filling gaps in an HBM stack.'],
      ['TC-NCF', 'Thermal compression non-conductive film, a die-stacking method used by Samsung.'],
    ],
    sources: [
      ['Micron · HBM3E', 'https://www.micron.com/products/memory/hbm/hbm3e'],
      ['SK hynix', 'https://www.skhynix.com/'],
    ],
    quiz: [
      ['What do through-silicon vias do in an HBM stack?', 'Carry signals and power vertically through thinned DRAM dies to the base die', 'Cool the stack by pumping liquid through the dies', 'Hold the stack together mechanically instead of solder', 'TSVs are the vertical wiring that makes a tall stack act like one wide memory.'],
      ['Each of 12 dies plus its bond layer adds 55 micrometers. How tall is the DRAM portion?', '660 micrometers', '605 micrometers', '720 micrometers', 'Twelve layers at 55 micrometers each give 660, inside a roughly 720 micrometer height budget before the base die and tolerances.'],
      ['Why is an HBM stack fully tested before package assembly?', 'A bad stack bonded beside a good logic die can scrap the entire expensive package.', 'Testing makes the DRAM dies faster.', 'Untested stacks cannot be shipped legally.', 'There is no practical rework once stacks are bonded, so suppliers ship known good stacks and price their yield into the part.'],
    ],
  },
  {
    id: 'packaging-hbm-generations', track: 'packaging', rank: 3,
    title: 'HBM generations: wider, faster, taller',
    summary: 'Read the HBM spec sheet like an engineer: pins times pin speed gives bandwidth, dies times density gives capacity.',
    sections: [
      ['Two numbers run everything', 'Every HBM generation is defined by interface width and per-pin speed. HBM2 used 1,024 data pins at about 2 gigabits per second each, for roughly 256 gigabytes per second per stack. HBM2E raised pin speed toward 3.6, HBM3 toward 6.4, and HBM3E toward 9.2 gigabits per second and beyond, pushing one stack past 1.1 terabytes per second. Multiply pins by pin speed, divide by eight bits per byte, and you can check any vendor claim in seconds.'],
      ['Capacity comes from stacking', 'Capacity is die density times stack height. A 24-gigabit DRAM die in a 12-high stack gives 288 gigabits, or 36 gigabytes per stack, the HBM3E configuration on flagship AI accelerators. Six or eight stacks around a logic die set the total memory a model can hold. Taller stacks, 16-high in the HBM4 era, raise capacity without widening the package, but each added die is another yield risk and another layer of heat to remove.'],
      ['HBM4 doubles the doorway', 'HBM4 widens the interface to 2,048 pins per stack. Even at a similar per-pin speed, bandwidth per stack roughly doubles, toward 2 terabytes per second. The catch is physical: twice the pins need twice the shoreline on the logic die edge and far denser package wiring, which is why HBM4 arrives together with new packaging. Wider and slower per pin can also save energy, since driving each pin gently costs less than pushing fewer pins to extreme speeds.'],
    ],
    terms: [
      ['Interface width', 'The number of data pins between a memory stack and the processor.'],
      ['Pin speed', 'Bits per second carried by one data pin.'],
      ['Stack height', 'The number of DRAM dies in an HBM tower, written 8-Hi, 12-Hi or 16-Hi.'],
      ['Shoreline', 'The die edge length available for connections to neighboring dies.'],
    ],
    sources: [
      ['Micron · HBM3E', 'https://www.micron.com/products/memory/hbm/hbm3e'],
      ['Samsung Semiconductor', 'https://semiconductor.samsung.com/'],
    ],
    quiz: [
      ['An HBM3 stack has 1,024 data pins at 6.4 gigabits per second each. What is its raw bandwidth?', 'About 819 gigabytes per second', 'About 6,554 gigabytes per second', 'About 102 gigabytes per second', 'Multiply 1,024 by 6.4 to get gigabits per second, then divide by eight for gigabytes: roughly 819.'],
      ['A stack uses twelve 24-gigabit DRAM dies. What capacity does it provide?', '36 gigabytes', '288 gigabytes', '24 gigabytes', 'Twelve times 24 gigabits is 288 gigabits, and dividing by eight bits per byte gives 36 gigabytes.'],
      ['HBM4 doubles interface width to 2,048 pins. What new pressure does that create?', 'Logic die shoreline and package wiring density must grow to land twice the connections.', 'The DRAM cells must store twice as many bits each.', 'The circuit board needs twice as many BGA balls for memory.', 'Bandwidth doubles, but every extra pin needs a physical landing site and a wire in the package.'],
    ],
  },
  {
    id: 'packaging-substrates', track: 'packaging', rank: 3,
    title: 'Substrates, the quiet constraint',
    summary: 'Meet the ABF substrate, the unglamorous board inside the package that has repeatedly capped chip supply.',
    sections: [
      ['A board built like a layer cake', 'Advanced package substrates are built up layer by layer on a core. Each build-up layer is a film of Ajinomoto build-up film, or ABF, laminated, laser-drilled with tiny vias, and plated with copper traces. Repeating this ten or more times on each side creates the routing that fans thousands of die bumps out to the ball grid. ABF comes essentially from one supplier, Ajinomoto, a food company whose amino-acid chemistry turned out to be perfect for insulating fine wiring.'],
      ['Why substrates cannot do the interposer job', 'Organic substrate wiring is coarse by silicon standards: line widths around 10 micrometers versus well under 1 micrometer on a silicon interposer. That is fine for power and board-bound signals, but far too coarse for the thousand-plus wires between a GPU and each HBM stack. Hence the division of labor: silicon or bridge wiring for die-to-die traffic, organic substrate for everything leaving the package. Substrate size still grows with every accelerator generation, and large substrates warp as materials expand unevenly.'],
      ['Capacity arrives slowly', 'Substrate makers such as Ibiden, Shinko, Unimicron and AT&S must build cleanrooms and qualify lines years ahead of demand. During the 2021 to 2022 shortage, ABF substrate capacity capped shipments of processors and networking chips even when wafers were available. The lesson repeats with AI packages: the least glamorous component, ordered latest, can set the production rate for the whole system.'],
    ],
    terms: [
      ['ABF', 'Ajinomoto build-up film, the insulating film used in advanced package substrates.'],
      ['Build-up layer', 'One laminated, drilled and plated wiring layer added to a substrate core.'],
      ['Warpage', 'Bending of a package or substrate caused by uneven thermal expansion.'],
      ['Fan-out', 'Spreading dense die connections to a coarser pitch that the next level can handle.'],
    ],
    sources: [
      ['TSMC', 'https://www.tsmc.com/english'],
      ['Intel', 'https://www.intel.com/'],
    ],
    quiz: [
      ['What is ABF in a package substrate?', 'The build-up insulating film that separates and supports fine copper wiring layers', 'A solder alloy used for BGA balls', 'A cooling fluid circulated through the substrate', 'ABF layers are laminated, laser-drilled and plated to build the substrate routing one layer at a time.'],
      ['Why can an organic substrate not replace a silicon interposer between a GPU and HBM?', 'Its wiring is around 10 micrometers wide, far too coarse for thousands of die-to-die wires.', 'Organic materials cannot conduct electricity at all.', 'Substrates melt at GPU operating temperatures.', 'Density is the issue: die-to-die interfaces need sub-micrometer silicon wiring, while substrates handle coarser fan-out and power.'],
      ['What caused warpage risk to grow with AI accelerator packages?', 'Larger substrates made of materials that expand at different rates when heated', 'Heavier heatsinks pressing on the lid', 'Too many BGA balls on the board', 'Bigger organic substrates bonded to silicon bend more across temperature swings, threatening joints at the corners.'],
    ],
  },
  {
    id: 'packaging-osat-supply-chain', track: 'packaging', rank: 4,
    title: 'Who packages what: foundries and OSATs',
    summary: 'Map the assembly supply chain, from TSMC keeping CoWoS in-house to OSAT giants testing billions of chips.',
    sections: [
      ['The traditional split', 'For decades, wafer fabrication and packaging were separate businesses. Outsourced semiconductor assembly and test companies, or OSATs, such as ASE, Amkor, JCET and SPIL, took finished wafers, diced them, packaged the dies and tested the results. OSATs compete on cost, scale and breadth: wire bonding, flip chip, fan-out wafer-level packaging and final test for everything from phone chips to automotive controllers.'],
      ['Why foundries grabbed the high end', 'Advanced packaging broke the split. CoWoS and SoIC are tightly coupled to TSMC wafer processes, die designs and customer roadmaps, so TSMC kept them in-house and sells wafer plus package as one product. Intel similarly treats Foveros and EMIB as foundry offerings. That vertical integration is a moat: a rival can buy similar bonders, but not the co-optimized process, yield learning and customer trust. OSATs are answering with their own advanced lines, including new plants in the United States and Vietnam, often in partnership with foundries.'],
      ['Test is half the business', 'Assembly without test is scrap with extra steps. Parts are probed on the wafer, tested after packaging, sometimes burned in at high temperature to weed out early failures, and system-level tested running real workloads. For AI accelerators, final test capacity and test time per unit are real constraints, because a package worth tens of thousands of dollars deserves minutes of expensive tester time. When you read that packaging is sold out, ask which step: bonding, substrates or test.'],
    ],
    terms: [
      ['OSAT', 'Outsourced semiconductor assembly and test company.'],
      ['Turnkey', 'A service where one supplier handles assembly and test end to end.'],
      ['Burn-in', 'Running parts hot and powered to force early-life failures before shipment.'],
      ['System-level test', 'Testing a packaged chip running realistic software workloads.'],
    ],
    sources: [
      ['TSMC · CoWoS packaging', 'https://3dfabric.tsmc.com/english/dedicatedFoundry/technology/cowos.htm'],
      ['AMD', 'https://www.amd.com/en.html'],
    ],
    quiz: [
      ['What does an OSAT do?', 'Assembles and tests chips for customers who fabricate wafers elsewhere', 'Designs processors and licenses the designs', 'Manufactures lithography scanners', 'OSATs are the outsourced assembly and test specialists, handling packaging and final test at scale.'],
      ['Why does TSMC keep CoWoS inside its foundry business instead of handing it to OSATs?', 'The packaging process is co-optimized with its wafer processes and customer designs, making it a competitive moat.', 'OSATs are legally barred from advanced packaging.', 'CoWoS packages are too small for OSAT equipment.', 'Integration with wafer fabrication, yield learning and customer roadmaps is exactly what customers pay for.'],
      ['A headline says AI packaging capacity is sold out. Which follow-up question separates the real constraint?', 'Which step is full: bonding, substrates or final test?', 'How many logos are printed on the lid?', 'What color are the shipping trays?', 'Each step has different suppliers, lead times and expansion costs, so the binding step decides how fast supply can grow.'],
    ],
  },
  {
    id: 'packaging-yield-cost', track: 'packaging', rank: 4,
    title: 'Yield and cost math of a big package',
    summary: 'Multiply small failure rates across many expensive parts and see why assembly yield runs the business.',
    sections: [
      ['Failures multiply', 'A flagship AI package might join two logic dies and eight HBM stacks on one substrate. Every attachment must work. If each of six required attachments independently succeeds 99 percent of the time, the package pass rate is 0.99 to the sixth power, about 94.1 percent. That sounds good until you price it: the roughly 6 percent that fail contain good logic dies and good memory stacks that generally cannot be recovered, because bonded HBM and underfilled dies do not come apart cleanly.'],
      ['Cost per good unit', 'The number that matters is cost per good package, not cost per attempt. Spend 2,000 dollars of dies, substrate and assembly per attempt at an 80 percent pass rate, and each good unit carries 2,500 dollars of cost. This is why known good die testing, where every chiplet and stack is proven before assembly, is worth paying for: it moves failures earlier, when they scrap one part instead of ten. It is also why suppliers resist last-minute design changes that reset yield learning.'],
      ['Design for partial credit', 'Engineers soften the math with redundancy and repair. DRAM stacks carry spare rows and error correction. Logic dies can disable a defective core and sell as a lower tier. Some interfaces train around a dead lane. But an HBM stack that fails outright usually cannot be bypassed, because the memory map and bandwidth assume it exists. The economic art is deciding where redundancy is cheap, in transistors, and where it is ruinous, in extra stacks.'],
    ],
    terms: [
      ['Known good die', 'A die tested and proven before assembly into a multi-die package.'],
      ['Assembly yield', 'The share of assembled packages that meet specification.'],
      ['Cost per good unit', 'Total spending per attempt divided by the fraction of attempts that pass.'],
      ['Binning', 'Sorting finished parts into performance tiers, including partially disabled dies.'],
    ],
    sources: [
      ['Micron', 'https://www.micron.com/'],
      ['NVIDIA', 'https://www.nvidia.com/en-us/'],
    ],
    quiz: [
      ['Six required attachments each succeed independently 99 percent of the time. What share of packages pass all six?', 'About 94.1 percent', 'About 99 percent', 'About 94 percent of the attachments, so all packages pass', 'Multiply the success rates: 0.99 to the sixth power is about 0.941, so roughly 6 percent of packages fail somewhere.'],
      ['Each assembly attempt consumes 3,000 dollars of parts and labor, and 75 percent pass. What is the cost per good package?', '4,000 dollars', '2,250 dollars', '3,750 dollars', 'Divide spending per attempt by the pass rate: 3,000 divided by 0.75 is 4,000 dollars carried by each good unit.'],
      ['Why pay for known good die testing before assembly?', 'It catches failures while they scrap one part instead of a package full of good parts.', 'It makes the final package smaller.', 'It removes the need for final test entirely.', 'Early testing moves the failure point upstream, where the value destroyed is smallest.'],
    ],
  },
  {
    id: 'packaging-hybrid-bonding', track: 'packaging', rank: 5,
    title: 'Hybrid bonding and the 3D roadmap',
    summary: 'Replace solder bumps with direct copper-to-copper bonds and pack ten times the connections into the same area.',
    sections: [
      ['Bond copper to copper', 'Microbumps hit a wall: below roughly 25 micrometer pitch, solder joints bridge, void and waste energy. Hybrid bonding removes the solder. Two die surfaces are polished flat, with copper pads embedded in dielectric, aligned, and pressed together so the dielectric bonds first and the copper pads fuse during an anneal. TSMC SoIC and Intel Foveros Direct use this approach. AMD 3D V-Cache, an SRAM die hybrid-bonded onto a processor, is the famous shipping example.'],
      ['Pitch is destiny', 'Connection count per area scales with the square of pitch. Halving pitch from 20 to 10 micrometers quadruples connections per square millimeter, and roadmaps push below 5 micrometers, with research parts finer still. That density is what lets a stacked cache or a logic-on-logic design behave almost like one die: thousands of short vertical wires with tiny energy per bit. The same density is unforgiving, since alignment must hold to a fraction of the pad size across the whole wafer.'],
      ['Cleanliness becomes yield', 'A single particle on a bonding surface can hold the dies apart and kill a region of connections, so hybrid bonding demands near-fab cleanliness inside the packaging line, plus chemical-mechanical polishing to keep copper pads exactly flush. There is no rework: a misbonded stack is scrap. Heat is the other tax, since active dies stacked together concentrate power. The roadmap question is never whether hybrid bonding works, it is how cheaply it can work at volume.'],
    ],
    terms: [
      ['Hybrid bonding', 'Joining dies by fusing copper pads and dielectric surfaces directly, without solder.'],
      ['Bond pitch', 'Center-to-center spacing of connections between two dies.'],
      ['SoIC', 'TSMC system on integrated chips, its 3D stacking technology using hybrid bonding.'],
      ['Anneal', 'A controlled heating step that completes a bond or repairs crystal damage.'],
    ],
    sources: [
      ['TSMC', 'https://www.tsmc.com/english'],
      ['AMD', 'https://www.amd.com/en.html'],
    ],
    quiz: [
      ['Bond pitch shrinks from 20 micrometers to 10 micrometers. How do connections per square millimeter change?', 'They quadruple.', 'They double.', 'They stay the same, only the wires get thinner.', 'Connections per area scale with one over pitch squared, so halving pitch gives four times the density.'],
      ['Which shipping product made hybrid bonding famous?', 'AMD 3D V-Cache, an SRAM die bonded onto a processor', 'A phone processor using wire bonding', 'An HBM stack joined with microbumps', 'V-Cache stacked cache silicon directly on the CPU using TSMC hybrid bonding, adding capacity without a bigger logic die.'],
      ['Why does a single particle matter so much in hybrid bonding?', 'It can hold the polished surfaces apart and break connections around it, with no rework possible.', 'Particles attract solder and cause shorts.', 'It changes the color of the finished package.', 'Direct surface bonding needs intimate contact everywhere, so cleanliness and flatness become yield variables.'],
    ],
  },
  {
    id: 'packaging-hbm4-glass', track: 'packaging', rank: 5,
    title: 'HBM4, glass substrates and what breaks next',
    summary: 'Look ahead: custom base dies, glass cores, panel-level lines and optics moving into the package.',
    sections: [
      ['The base die becomes a product', 'In HBM4, the base die at the bottom of the stack is built on a logic process and can carry customer-specific functions, such as memory controllers or preprocessing, instead of being a passive interface. That blurs the line between memory vendor and foundry: SK hynix, Samsung and Micron must coordinate with logic foundries, and accelerator designers gain a new place to put silicon. It also raises the stakes on standards, since a custom base die ties a memory stack to one customer design.'],
      ['Glass replaces organic cores', 'Intel and others are developing glass core substrates. Glass is stiffer and flatter than organic laminate, expands closer to silicon, and allows finer wiring and larger packages with less warpage. The problems are manufacturing problems: drilling millions of vias in glass, handling brittle panels, and building capacity from zero. Panel-level packaging, processing large rectangular panels instead of round wafers, attacks cost from the other side, using area more efficiently for fan-out products.'],
      ['Everything wants into the package', 'Co-packaged optics puts laser and modulator dies beside the switch or accelerator die, shortening electrical links that burn power at high data rates. Backside power delivery moves power wiring under the transistors. Each trend competes for the same package shoreline, thermal budget and assembly capacity. The pattern to remember: as transistors stop getting much cheaper, value migrates to integration, and the package becomes the product. Whoever controls advanced packaging capacity controls the roadmap.'],
    ],
    terms: [
      ['Custom base die', 'An HBM4 base die built on a logic process with customer-specific functions.'],
      ['Glass core substrate', 'A package substrate using glass instead of organic laminate for stiffness and flatness.'],
      ['Panel-level packaging', 'Processing packages on large rectangular panels rather than round wafers.'],
      ['Co-packaged optics', 'Placing optical transceiver dies inside the same package as a switch or accelerator.'],
    ],
    sources: [
      ['SK hynix', 'https://www.skhynix.com/'],
      ['Samsung Semiconductor', 'https://semiconductor.samsung.com/'],
      ['Intel', 'https://www.intel.com/'],
    ],
    quiz: [
      ['What changes when the HBM4 base die moves to a logic process?', 'It can carry customer-specific logic, tying memory vendors to foundries and accelerator designs.', 'The DRAM dies no longer need TSVs.', 'The stack can be assembled without testing.', 'A logic base die turns part of the memory stack into customizable silicon, with new supply-chain coordination to match.'],
      ['Which problem do glass core substrates mainly attack?', 'Warpage and wiring density limits of large organic substrates', 'The cost of DRAM wafers', 'Laser reliability in optical modules', 'Glass is stiffer, flatter and expands closer to silicon, enabling larger, finer-wired packages if manufacturing matures.'],
      ['Why do co-packaged optics and HBM compete even though they do different jobs?', 'Both want package shoreline, thermal budget and scarce assembly capacity.', 'Optics and memory use the same DRAM cells.', 'Lasers erase data stored in nearby memory.', 'Integration trends share physical and manufacturing resources inside the package, so roadmaps trade off against each other.'],
    ],
  },
]
