import type { Lesson } from '../types'

type Source = [string, string]

const fabrication: Source = ['ASML · How microchips are made', 'https://www.asml.com/en/technology/all-about-microchips/how-microchips-are-made']
const process: Source = ['Chenming Hu · Device fabrication technology', 'https://www.chu.berkeley.edu/wp-content/uploads/2020/01/Chenming-Hu_ch3.pdf']
const intel: Source = ['Intel · Making of a chip, illustrated', 'https://download.intel.com/newsroom/kits/chipmaking/pdfs/Sand-to-Silicon_22nm-Version.pdf']
const gaa: Source = ['ASML · Gate-all-around transistors', 'https://www.asml.com/en/company/stories/2022/what-is-a-gate-all-around-transistor']
const metrology: Source = ['imec · In-fab metrology and inspection', 'https://www.imec-int.com/en/articles/four-decades-fab-metrology-and-inspection-pivotal-milestones-and-road-ahead']
const costModel: Source = ['Feng and Ma · Chiplet Actuary', 'https://arxiv.org/html/2203.12268v4']
const nvidia: Source = ['NVIDIA · FY2025 Form 10-K', 'https://www.sec.gov/Archives/edgar/data/1045810/000104581025000023/nvda-20250126.htm']
const micron: Source = ['Micron · FY2024 Form 10-K', 'https://www.sec.gov/Archives/edgar/data/723125/000072312524000027/mu-20240829.htm']
const tsmc: Source = ['TSMC · 2024 annual report', 'https://investor.tsmc.com/static/annualReports/2024/english/index.html']
const microsoft: Source = ['Microsoft · FY2025 Form 10-K', 'https://www.sec.gov/Archives/edgar/data/789019/000095017025100235/msft-20250630.htm']
const benchmark: Source = ['NVIDIA · Measuring LLM inference costs', 'https://developer.nvidia.com/blog/llm-inference-benchmarking-how-much-does-your-llm-inference-cost/']

export const silicon: Lesson[] = [
  {
    id: 'sand-to-silicon', track: 'silicon', rank: 1,
    title: 'From sand to silicon',
    summary: 'Follow silicon from raw quartz to the polished disc that carries hundreds of future chips.',
    sections: [
      ['Start with the right atoms', 'Pick up a grain of quartz sand and you have silicon bonded to oxygen. A wafer supplier starts with specially selected silica, removes the oxygen and purifies the resulting silicon. The goal is control. A chipmaker will later add tiny amounts of selected elements to change how current flows. Unwanted impurities make the result harder to predict.'],
      ['Grow a single crystal', 'The supplier melts the purified silicon. One common method dips a small seed crystal into the melt and slowly pulls it upward as silicon solidifies in the same orderly pattern. The result is a cylindrical crystal called an ingot. The supplier slices it into thin discs and polishes each surface until it reflects like a mirror.'],
      ['Count the future chips', 'Each disc is a wafer. A factory called a fab builds the same circuit in many places across it. One rectangular copy is a die. Imagine drawing squares on a dinner plate. The center fills neatly, while the rim cuts through some squares. Even a flawless round wafer loses space at the edges. After processing, the fab cuts the wafer apart to separate the finished dies.'],
    ],
    terms: [
      ['Semiconductor', 'A material whose electrical conductivity can be controlled, for example by adding impurities or applying an electric field.'],
      ['Ingot', 'The large crystal from which a supplier cuts wafers.'],
      ['Wafer', 'A thin, flat disc that supports many circuits during manufacturing.'],
      ['Die', 'One individual piece of silicon carrying a circuit. A package can hold several dies.'],
    ],
    sources: [
      ['Shin-Etsu · Silicon wafers', 'https://www.shinetsu.co.jp/en/products/electronics-materials/silicon-wafers/'],
      ['SUMCO · Wafer manufacturing', 'https://www.sumcosi.com/english/products/process/'],
      fabrication,
    ],
    quiz: [
      ['A fab receives a polished 300 mm disc. What arrived?', 'A wafer', 'An ingot', 'A packaged processor', 'The supplier sliced and polished an ingot. The disc is ready for the fab to add circuits.'],
      ['Why purify silicon if the fab later adds impurities?', 'To control which atoms go where', 'To prevent current in every part of the die', 'To turn the silicon back into quartz', 'Known additions let the fab tune electrical behavior in selected areas. Random contamination undermines that control.'],
      ['Why might 100 square dies fail to fit on a wafer with exactly 100 times their area?', 'Some squares cross the curved edge', 'The wafer has too many crystal layers', 'Every die needs its own ingot', 'A square grid leaves partial squares at the rim. Total area alone gives an upper bound.'],
    ],
  },
  {
    id: 'transistor-switch', track: 'silicon', rank: 1,
    title: 'How a transistor flips a bit',
    summary: 'Trace a voltage through two tiny switches to see how silicon performs a logical operation.',
    sections: [
      ['Make a path for charge', 'A digital circuit uses low and high voltage ranges to represent 0 and 1. A common transistor has a source and a drain with a potential path between them. A third terminal, the gate, sits across a thin insulator. Changing the gate voltage creates an electric field that controls whether the path conducts.'],
      ['Pair opposite switches', 'Imagine a wire called the output. An upper switch connects it to the high supply. A lower switch connects it to ground. Both gates receive the same input. In a CMOS inverter, the upper device is a p-type switch that conducts for a low input. The lower n-type switch conducts for a high input.'],
      ['Run the circuit', 'Set the input high. The lower switch conducts, the upper one turns off and the output settles near ground. Set the input low and the upper switch pulls the output high. This pair computes NOT. Connect its output to another inverter and you recover the original bit after two small switching delays.'],
    ],
    terms: [
      ['Gate', 'The control terminal of a field-effect transistor.'],
      ['Channel', 'The conducting path between source and drain when the transistor turns on.'],
      ['CMOS', 'Complementary metal-oxide-semiconductor technology pairs n-type and p-type devices.'],
      ['Inverter', 'A circuit whose output represents the opposite of its input.'],
    ],
    sources: [
      ['Computation Structures · CMOS technology', 'https://computationstructures.org/notes/cmos/notes.html'],
      ['MIT OpenCourseWare · Combinational logic design', 'https://ocw.mit.edu/courses/6-111-introductory-digital-systems-laboratory-spring-2006/7f9cc6aef8c611b90a7f1a9b49d17f47_lec2.pdf'],
      gaa,
    ],
    quiz: [
      ['What carries the control signal across the insulating gate layer?', 'An electric field', 'A metal contact to the channel', 'A flow of dopant atoms', 'The field changes the charge available to conduct beneath the insulator.'],
      ['The input to a CMOS inverter is low. Which path conducts after settling?', 'The upper path to the supply', 'The lower path to ground', 'Both paths equally', 'The p-type pull-up conducts and charges the output toward the high supply.'],
      ['A 1 enters three inverters in series. What comes out after the delays?', '0', '1', 'An intermediate voltage by design', 'Each inverter reverses the bit. The sequence is 1 → 0 → 1 → 0.'],
    ],
  },
  {
    id: 'print-and-etch', track: 'silicon', rank: 2,
    title: 'Printing a circuit layer',
    summary: 'Separate the job of a lithography scanner from the jobs of etch and implant tools.',
    sections: [
      ['Choose what to expose', 'Suppose a fab wants narrow openings in a film of silicon dioxide. It coats the surface with a light-sensitive material called photoresist. A lithography scanner projects a reduced image of a pattern from a mask onto the resist, moving across the wafer to cover many copies of the design.'],
      ['Turn light into openings', 'In a positive-tone process, exposure makes the selected resist easier to dissolve during development. Developer washes those regions away. A microscope can now reveal a pattern even though the oxide underneath is still intact. A negative-tone process reverses which regions remain. The choice matters when you interpret a mask image.'],
      ['Change the material below', 'An etcher removes oxide through the openings while the remaining resist protects the rest. The fab strips the resist afterward. In another step, a patterned layer can shield chosen areas while an implant tool drives charged atoms into exposed silicon. That changes local electrical properties. A single pattern can guide different physical operations depending on the next tool in line.'],
    ],
    terms: [
      ['Photoresist', 'A temporary coating whose response to developer changes after exposure.'],
      ['Lithography', 'Transferring a design pattern to a sensitive layer on a wafer.'],
      ['Etch', 'Selective removal of material from the wafer.'],
      ['Doping', 'Adding controlled amounts of impurities to change semiconductor properties.'],
    ],
    sources: [fabrication, intel, process],
    quiz: [
      ['Positive resist has just been developed. Where are the openings?', 'Where light exposed the resist', 'Where the mask blocked light', 'Where the oxide already melted', 'In this process the exposed resist dissolves more readily. The underlying film still needs processing.'],
      ['The resist openings look right but the oxide remains intact after the transfer step. Which tool would you check first?', 'Oxide etcher', 'Wafer slicer', 'Ion implanter', 'The resist already carries the correct pattern. The etcher must transfer it into oxide.'],
      ['Which operation can change the local population of charge carriers by adding atoms?', 'Ion implantation', 'Resist development', 'Mask alignment', 'Implanted dopant atoms can supply carriers after activation. Alignment and development define geometry.'],
    ],
  },
  {
    id: 'wiring-the-die', track: 'silicon', rank: 2,
    title: 'Wiring billions of switches',
    summary: 'Follow a copper signal path across layers and diagnose an open circuit or a short.',
    sections: [
      ['Give wires room to cross', 'A transistor can switch perfectly and still serve no useful purpose until a wire connects it to another device. Above the transistors, a fab builds multiple levels of metal separated by insulating films. One wire can cross over another without touching it. To make a deliberate connection between levels, the designer specifies a vertical metal link called a via.'],
      ['Carve first, then fill', 'In one common copper process, the fab cuts shallow trenches for wires and deeper holes for vias into an insulating layer. It adds a thin barrier to keep copper from spreading into surrounding material, then fills the openings with metal. Filling every recess also leaves a blanket of extra copper over the surface.'],
      ['Polish away the shortcut', 'Chemical mechanical planarization removes the excess and leaves isolated metal paths in the recesses. A remaining strip of copper across two neighboring lines can connect signals that should stay independent. An unfilled via can instead leave one intended path broken. The two failures call for different inspections.'],
    ],
    terms: [
      ['Interconnect', 'A conducting path that moves a signal or supplies power between parts of a system.'],
      ['Via', 'A conductive connection between wiring levels.'],
      ['Dielectric', 'An insulating material separating conductors.'],
      ['CMP', 'Chemical mechanical planarization uses chemistry and abrasion to flatten a surface.'],
    ],
    sources: [intel, process, ['IBM Research · Copper interconnects', 'https://research.ibm.com/publications/a-90nm-dual-damascene-hybrid-organic-inorganic-low-k-copper-beol-integration-scheme']],
    quiz: [
      ['Two wires cross on different layers. What would intentionally join them?', 'A via at the crossing', 'A thicker dielectric', 'A second coat of resist', 'The via provides a conductive vertical path through the insulating layer.'],
      ['Two adjacent wires unexpectedly carry the same signal after polishing. Which defect could explain this?', 'A bridge of excess copper', 'An empty via on a different wire', 'A thicker insulator between the wires', 'A metal bridge creates an unintended short between the wires.'],
      ['Why fill trenches with more copper than the final wires require?', 'To fill the recesses before polishing', 'To leave all wires electrically connected', 'To make the insulating film conductive', 'Overfilling helps cover the recesses. Polishing removes the common layer above them.'],
    ],
  },
  {
    id: 'wafer-sort', track: 'silicon', rank: 3,
    title: 'How many dies can you sell?',
    summary: 'Calculate good-die cost and find the point where an extra test pays for itself.',
    sections: [
      ['Probe before assembly', 'A probe card makes temporary electrical contact with dies while they still sit on a wafer. Test equipment applies signals and measures the response. A map records which sites passed. Screening matters when one faulty die could waste a costly package or force the manufacturer to discard several other working parts.'],
      ['Price the passing sites', 'Take a hypothetical $12,000 processed wafer carrying 600 complete dies. At 80% electrical yield, 480 pass. The wafer cost per passing die is $25. Divide by all 600 and you get $20, a figure that leaves nobody paying for the failures. Test, assembly and final quality checks still add cost.'],
      ['Value one more test', 'Suppose an additional screen costs $1 per candidate and catches defects in 3% of candidates. Each catch saves $50 of otherwise wasted assembly. Expected savings are $1.50 per candidate before paying for the screen. That leaves $0.50 of benefit if the screen never rejects a good die. False rejects can erase that gain.'],
    ],
    terms: [
      ['Wafer sort', 'Electrical tests performed on individual dies before the wafer is diced.'],
      ['Yield', 'The fraction of attempted units meeting a stated acceptance criterion.'],
      ['False reject', 'A functional part that a test incorrectly classifies as defective.'],
    ],
    sources: [
      ['FormFactor · Wafer probe cards', 'https://www.formfactor.com/product/probe-cards/foundry-logic/altius/'],
      ['UCLA · Chiplets and die cost', 'https://nanocad.ee.ucla.edu/wp-content/papercite-data/pdf/c124.pdf'],
      intel,
    ],
    quiz: [
      ['A $12,000 wafer has 600 sites and 75% yield. What is the wafer cost per good die?', '$26.67', '$20.00', '$25.00', '600 × 0.75 gives 450 passes. Dividing $12,000 by 450 gives about $26.67.'],
      ['What defect catch rate breaks even for a $1 screen saving $50 per catch, with no false rejects?', '2%', '3%', '5%', 'The threshold is $1 divided by $50. At 2% the avoided losses match the test bill.'],
      ['A screen saves $0.50 net per candidate before false rejects. It now discards 1% of candidates incorrectly at a $60 loss each. What is the revised net?', 'A $0.10 loss', 'A $0.10 gain', 'A $0.50 gain', 'False rejects cost 0.01 × $60, or $0.60 per candidate. This exceeds the original benefit.'],
    ],
  },
  {
    id: 'nanosheet-gates', track: 'silicon', rank: 3,
    title: 'Why gates wrap around channels',
    summary: 'Compare a planar transistor, a FinFET and a nanosheet device by tracing where the gate touches the insulator.',
    sections: [
      ['Short channels leak', 'An ideal digital switch carries substantial current when on and none when off. Real devices leak. As the source and drain get closer, the drain can influence the electrical barrier that the gate is trying to maintain in the off state. A planar gate above the channel has only one side from which to exert control.'],
      ['Put silicon on edge', 'A FinFET raises a thin silicon fin. The gate covers the top and both sidewalls, separated from the silicon by an insulator. A taller fin offers more surface along which current can flow without taking up much more floor space. Adding another fin also boosts drive current, but costs lateral space.'],
      ['Stack sheets instead', 'In a gate-all-around nanosheet device, the gate surrounds each thin sheet, even underneath. Several horizontal sheets can share one gate. Their combined width helps the device drive a load while the surrounding gate suppresses leakage. When comparing two devices, hold supply voltage and allowable off-state current fixed before comparing how much current they deliver when on.'],
    ],
    terms: [
      ['FinFET', 'A field-effect transistor built around a raised silicon fin.'],
      ['GAA', 'Gate-all-around geometry surrounds the channel on every side.'],
      ['Leakage current', 'Unwanted current that still flows when a device should block conduction.'],
      ['Drive current', 'The current an on-state device can deliver under specified conditions.'],
    ],
    sources: [gaa, intel],
    quiz: [
      ['What changes going from a three-sided fin gate to a nanosheet gate?', 'Gate control extends under each channel', 'The gate directly contacts silicon', 'The source and drain become one terminal', 'The wrapped gate controls the bottom surface too. A dielectric still separates it from the channel.'],
      ['Why stack several sheets under one gate?', 'To add parallel current paths in a small footprint', 'To run several unrelated logic operations', 'To remove the need for a drain', 'The sheets conduct together. One control signal reaches several channels.'],
      ['Device A delivers more current but leaks ten times as much as B. What comparison would isolate drive capability better?', 'Match off-state current and supply voltage', 'Match the marketing node name', 'Compare transistor counts per package', 'A high drive figure may reflect a willingness to tolerate more leakage or raise supply voltage.'],
    ],
  },
  {
    id: 'high-na-euv', track: 'silicon', rank: 4,
    title: 'What High NA buys a fab',
    summary: 'Use the Rayleigh equation to estimate how much finer an EUV scanner can print.',
    sections: [
      ['Separate three levers', 'The Rayleigh relation estimates a printable critical dimension as CD = k₁ × λ / NA. Here λ is the wavelength of light. Numerical aperture, or NA, describes the range of light angles the optics can collect. The process factor k₁ captures how effectively the mask, illumination and resist process exploit those optics. Smaller CD means finer detail.'],
      ['Keep the light source fixed', 'Extreme ultraviolet lithography uses 13.5 nm light. Hold k₁ at an illustrative 0.33. A scanner with NA of 0.33 gives a CD of 13.5 nm. Raising NA to 0.55 lowers that estimate to 8.1 nm. That is a 40% reduction in this linear dimension. A whole chip contains many features that scale differently.'],
      ['Check the production trade', 'ASML’s High NA system uses different magnification along two axes. One exposure covers half the area of the previous EUV field. More exposures put pressure on stage speed. Finer resolution can also let a fab replace several patterning steps with one. Compare the complete route through the fab when judging cost.'],
    ],
    terms: [
      ['EUV', 'Extreme ultraviolet light. Production EUV lithography uses a wavelength near 13.5 nanometers.'],
      ['Numerical aperture', 'An optical measure of the range of angles collected by a system.'],
      ['Exposure field', 'The area a scanner can pattern in one exposure.'],
    ],
    sources: [
      ['ASML · The Rayleigh criterion', 'https://www.asml.com/en/technology/lithography-principles/rayleigh-criterion'],
      ['ASML · High NA optics and stages', 'https://www.asml.com/en/company/stories/2024/5-things-high-na-euv'],
      metrology,
    ],
    quiz: [
      ['At fixed wavelength and k₁, what fraction of the original CD remains when NA rises from 0.33 to 0.55?', '60%', '40%', '167%', 'CD varies inversely with NA. The new value is 0.33 / 0.55 times the old one.'],
      ['If λ = 13.5 nm, NA = 0.45 and k₁ = 0.30, what is CD?', '9 nm', '4.05 nm', '20.25 nm', 'Multiply 13.5 by 0.30 and divide by 0.45.'],
      ['Why does half the field area fail to establish half the wafer throughput?', 'Time per exposure can change too', 'The wavelength doubles automatically', 'The number of exposures stays fixed', 'Faster stage motion can offset part of the increase in the number of exposures.'],
    ],
  },
  {
    id: 'metrology-defects', track: 'silicon', rank: 4,
    title: 'When a perfect average hides defects',
    summary: 'Tell a systematic alignment error from rare random failures in EUV patterning.',
    sections: [
      ['Measure position and width separately', 'Suppose a contact hole must land on a metal pad. A width measurement tells you whether the hole is the right size. Overlay tells you how well this pattern lines up with a previous layer. A perfectly sized contact can miss its pad. A repeated shift in one direction across many sites points toward a systematic alignment problem.'],
      ['Look beyond the mean', 'At small dimensions the number and placement of absorbed photons vary from site to site. Local resist chemistry also varies. Some holes can disappear while others merge into their neighbors. Measurements on the surviving holes might still report the exact target diameter. A count of missing and merged holes answers a different question.'],
      ['Size the inspection', 'Imagine an independent failure probability of one per million contacts. Inspecting ten thousand contacts gives only 0.01 expected failures. A clean sample would be unsurprising even if a large die contained several failures. A fab can survey wide areas for suspicious regions, then use a slower high-resolution electron beam to investigate selected sites.'],
    ],
    terms: [
      ['Overlay', 'The relative alignment of patterns made in different processing steps.'],
      ['Stochastic defect', 'An intermittent local failure caused by random variation.'],
      ['Metrology', 'The science of measuring quantities such as feature width, thickness and position.'],
    ],
    sources: [
      metrology,
      ['imec · Counting EUV printing failures', 'https://www.imec-int.com/en/imec-magazine/imec-magazine-march-2018/imec-pushes-the-limits-of-euv-lithography-single-exposure-for-future-logic-and-memory-applications'],
    ],
    quiz: [
      ['Every measured hole has the proper diameter but sits 4 nm east of its pad. Which measurement is most revealing?', 'Overlay', 'Average hole width', 'Wafer thickness', 'Overlay compares the positions of corresponding structures across layers.'],
      ['A defect occurs twice per million sites on average. How many failures do you expect across five million sites?', '10', '2', '0.4', 'Multiply the per-site rate by the number of inspected sites. The actual count can fluctuate.'],
      ['A report measures only visible holes. Which problem could it miss entirely?', 'A fraction of holes never opened', 'Every visible diameter is too large', 'Visible diameters have large variance', 'The missing holes are excluded from the sample by construction. Count expected sites as well as measured features.'],
    ],
  },
  {
    id: 'defect-density', track: 'silicon', rank: 5,
    title: 'Model yield from defect density',
    summary: 'Build a first estimate of random defect losses and identify patterns that would break the model.',
    sections: [
      ['Normalize area first', 'Imagine a fab measures D = 0.10 fatal defects per square centimeter for a particular design family. A die covering 400 mm² spans 4 cm² because each centimeter contains ten millimeters along both axes. Its expected number of fatal defects is D × A = 0.4. This mean counts defects, including several that might land on one unlucky die.'],
      ['Ask for zero hits', 'Assume defects fall independently and uniformly, and one hit kills a die. A Poisson model gives yield Y = exp(−D × A), the probability of zero hits. For the 4 cm² die that is about 67%. For 2 cm² it rises to about 82%. Halving the area gives the square root of the original yield under these assumptions.'],
      ['Test the assumptions', 'Plot failed dies on a wafer map. A ring of bad sites near the edge suggests position matters. Clusters can leave broad areas untouched. A memory array may also repair some faults with spare rows. Use the simple estimate as a baseline and separate fatal defects from repairable ones before fitting production data.'],
    ],
    terms: [
      ['Defect density', 'Average defect count per unit area for a defined defect population.'],
      ['Poisson model', 'A model for independent events occurring at a constant average rate over a given interval or area.'],
      ['Critical area', 'The region where a defect of a specified type and size causes a circuit failure.'],
    ],
    sources: [
      ['NIST · Poisson distribution', 'https://www.itl.nist.gov/div898/handbook/eda/section3/eda366j.htm'],
      costModel,
      metrology,
    ],
    quiz: [
      ['A 600 mm² die faces 0.05 fatal defects per cm². What is the expected defect count?', '0.30', '3.00', '0.03', '600 mm² equals 6 cm². Multiply by 0.05 defects per cm².'],
      ['At fixed defect density, a die yields 80%. What yield does this model predict at twice its area?', '64%', '60%', '40%', 'Doubling the exponent squares the original probability. 0.80 × 0.80 gives 0.64.'],
      ['What observation most directly challenges the assumption of uniform defect density?', 'An outer ring fails on wafer after wafer', 'Some dies have two defects', 'Larger dies fail more often', 'A persistent spatial pattern suggests different failure rates in different regions. Multiple hits on one die are allowed.'],
    ],
  },
  {
    id: 'chiplet-break-even', track: 'silicon', rank: 5,
    title: 'When do chiplets pay off?',
    summary: 'Find the package yield at which two screened chiplets beat one large die on cost.',
    sections: [
      ['Set the benchmark', 'Compare two hypothetical processor designs that deliver the same performance for the same task. A single large die costs $120 per fabrication attempt and yields 60%. Each good die therefore costs $200 on average. Add a $20 package and assume perfect assembly for this baseline. The delivered product costs $220.'],
      ['Pool the passing chiplets', 'The alternative uses two identical smaller dies called chiplets, each costing $60 per attempt with 80% yield. Screen them before assembly and pool the working pieces. Each good chiplet costs $75, so a pair costs $150. You can pair survivors from different wafer sites. Requiring a predetermined pair to survive together would waste good parts.'],
      ['Solve for assembly yield', 'Add $48 per advanced package attempt. Assume failures scrap the entire assembly with no recovery. At assembly yield q, delivered cost is $198 / q. Matching $220 requires q = 90%. At 95% the split design wins at about $208.42. Extra testing, chiplet interfaces or lower performance could reverse the result.'],
    ],
    terms: [
      ['Monolithic design', 'A design that integrates the circuit on one die.'],
      ['Known good die', 'A die that passed the specified preassembly checks, subject to the limits of test coverage.'],
      ['Assembly yield', 'The fraction of attempted assemblies that meet the final acceptance criteria.'],
    ],
    sources: [costModel, ['UCLA · Chiplets and die cost', 'https://nanocad.ee.ucla.edu/wp-content/papercite-data/pdf/c124.pdf']],
    quiz: [
      ['Each chiplet costs $60 per attempt and 80% pass. What do two screened chiplets cost on average before assembly?', '$150', '$187.50', '$120', 'Pooling means paying $60 / 0.8 for each working chiplet. Squaring yield assumes the pair was fixed before test.'],
      ['At $198 per package attempt and 80% assembly yield, what does each passing product cost?', '$247.50', '$220.00', '$237.60', 'Divide the total attempted cost by 0.8 to charge failed assemblies to the survivors.'],
      ['The package cost rises to $70 and the screened pair costs $150. When can this beat a $220 baseline?', 'It can only tie at perfect assembly yield', 'Any yield above 90% wins', 'Any yield above 80% wins', 'One attempt already costs $220. Losing any assemblies makes the average delivered cost higher.'],
    ],
  },
  {
    id: 'chip-value-chain', track: 'business', rank: 1,
    title: 'Who makes an AI chip?',
    summary: 'Trace an accelerator through its designer, foundry, equipment makers and memory suppliers.',
    sections: [
      ['Follow the design', 'Look at the name printed on an accelerator. It can tell you who designed the product while leaving the factories behind it invisible. NVIDIA describes itself as fabless. Its engineers design processors and the software that uses them. The company hires partners to manufacture the chips and assemble products.'],
      ['Find the factory', 'A foundry turns a customer’s design into physical circuits on wafers. In its fiscal 2025 report, NVIDIA identified TSMC and Samsung as foundry partners. These factories also need equipment. ASML supplies the lithography systems fabs use to print patterns. Its direct customer for a scanner can be the foundry, even when demand for AI processors motivated the purchase.'],
      ['Follow the other parts', 'An accelerator needs memory too. NVIDIA’s filing names SK hynix, Micron and Samsung as memory suppliers. The same company can occupy more than one position in this chain. To unpack a chip announcement, write down the exact product each company supplies and who pays it. A logo alone rarely answers either question.'],
    ],
    terms: [
      ['Fabless', 'A business model in which a chip designer contracts manufacturing to other companies.'],
      ['Foundry', 'A manufacturer that fabricates chips for customers.'],
      ['IDM', 'An integrated device manufacturer designs and fabricates chips. Some also offer foundry services.'],
      ['Accelerator', 'A specialized processor that speeds up a class of computation such as AI workloads.'],
    ],
    sources: [nvidia, tsmc, fabrication],
    quiz: [
      ['A designer pays another company to turn its circuit layout into wafers. What role does that company play?', 'Foundry', 'Software distributor', 'Equipment supplier', 'The foundry sells manufacturing services to the chip designer.'],
      ['Which transaction directly generates scanner revenue for ASML?', 'A fab buys a lithography machine', 'A developer rents a GPU', 'A customer orders a memory module', 'A scanner purchase creates equipment revenue. The other transactions can influence demand indirectly.'],
      ['Why can Samsung appear twice on a supplier map for NVIDIA?', 'It can manufacture wafers and sell memory', 'All foundries own their customers', 'Every memory supplier makes lithography tools', 'NVIDIA identified Samsung in both categories. Label each relationship by the product or service.'],
    ],
  },
  {
    id: 'trace-ai-demand', track: 'business', rank: 1,
    title: 'Who actually buys the GPU?',
    summary: 'Distinguish the buyer on an invoice from the organization that puts the hardware to work.',
    sections: [
      ['Trace a request backward', 'Imagine a student asks an app to summarize a paper. The app pays a model provider per unit of text. The model provider rents computing time from a cloud company. The cloud company orders servers from a system builder. The builder purchases accelerators directly from a chip vendor. Other arrangements exist, including cloud companies that design their own chips.'],
      ['Draw the invoices', 'From the chip vendor’s perspective, the builder in this example is a direct customer. The cloud operator is an indirect customer. NVIDIA’s fiscal 2025 report separates these views and explains how it estimates indirect purchases. Several builders can serve the same cloud company, so a list of direct customers can hide concentration downstream.'],
      ['Avoid double counting', 'Suppose a builder buys a $20,000 accelerator and sells a complete server containing it for $30,000. Both businesses can record sales. The cloud customer spent $30,000 on this server. Adding both sales produces $50,000 of transactions across the chain and counts the embedded accelerator twice when estimating final hardware demand.'],
    ],
    terms: [
      ['Direct customer', 'The buyer that purchases a product from the reporting company.'],
      ['Indirect customer', 'A buyer that obtains the product through an intermediary.'],
      ['Customer concentration', 'The extent to which a few customers account for a company’s sales.'],
    ],
    sources: [nvidia, microsoft],
    quiz: [
      ['A builder buys GPUs and resells servers to a cloud provider. Who is the GPU vendor’s direct customer here?', 'The server builder', 'The cloud provider', 'The app user', 'The builder places the purchase directly with the GPU vendor.'],
      ['Three server builders supply just one cloud operator. What can the direct customer count conceal?', 'Dependence on a single downstream buyer', 'Three independent cloud budgets', 'Guaranteed future sales', 'One cloud operator could reduce orders at all three builders at once.'],
      ['A $15,000 chip goes into a server sold for $40,000. How much did the final hardware buyer spend?', '$40,000', '$55,000', '$25,000', 'The server price already includes the chip. The difference also has to cover other parts, labor and margin.'],
    ],
  },
  {
    id: 'price-volume-mix', track: 'business', rank: 2,
    title: 'Read a foundry revenue surge',
    summary: 'Use TSMC’s 2024 results to separate shipment growth from changes in revenue per wafer.',
    sections: [
      ['Put two figures together', 'TSMC reported 12.9 million 12-inch equivalent wafer shipments in 2024, up from 12.0 million in 2023. Expressing different wafer sizes on one area basis makes them easier to compare. Shipment volume rose 7.5%, while consolidated revenue in US dollars grew 30%. Something besides the number of wafers changed.'],
      ['Divide the growth factors', 'Revenue equals units times average revenue per unit. The implied change in consolidated dollars per equivalent wafer is 1.30 / 1.075 − 1, or roughly 20.9%. Subtracting the percentage growth rates would give 22.5 percentage points. That shortcut misses the interaction between the two changes.'],
      ['Check the product mix', 'TSMC’s share of wafer revenue from 7 nm and more advanced technologies rose from 58% to 69%. A richer mix can raise the average even if every individual price stays fixed. Consolidated revenue includes services beyond wafer fabrication, and exchange rates can move dollar figures. This calculation alone cannot establish a price hike for a particular customer.'],
    ],
    terms: [
      ['Product mix', 'How a company’s sales are distributed across products with different prices or costs.'],
      ['Equivalent wafer', 'A unit that converts different wafer sizes to a common reference area.'],
      ['ASP', 'Average selling price, calculated as sales revenue for a product group divided by units sold.'],
    ],
    sources: [tsmc],
    quiz: [
      ['Shipments rise from 12.0 million to 12.9 million equivalent wafers. What is the growth rate?', '7.5%', '9.0%', '6.98%', 'Divide the increase of 0.9 million by the starting value of 12.0 million.'],
      ['Revenue rises 32% on 10% unit growth. What happened to revenue per unit?', 'It rose 20%', 'It rose 22%', 'It rose 42%', '1.32 / 1.10 equals 1.20. The changes compound multiplicatively.'],
      ['Average revenue per wafer rises while each process price stays fixed. What could explain this?', 'More shipments use higher-priced processes', 'Every customer paid higher unit prices', 'Every wafer earned exactly the old average', 'A higher weight on expensive processes lifts the blended figure even without repricing.'],
    ],
  },
  {
    id: 'memory-inventory-cycle', track: 'business', rank: 2,
    title: 'Why memory orders swing',
    summary: 'Reconstruct a memory buyer’s orders from consumption and inventory, then connect the result to Micron’s cycle.',
    sections: [
      ['Balance the stockroom', 'A server builder installs 100 memory modules a month. It starts January with 80 on hand and wants only 40 at month-end. It needs to order 60 for immediate delivery. Beginning inventory plus deliveries minus usage equals ending inventory. The supplier sees unusually weak sales even though the builder still installs 100 modules.'],
      ['Reverse the adjustment', 'By February the builder has its target stock. It buys 100 to replace the 100 it installs. Supplier shipments jump by two thirds from January while end usage stays flat. If the builder then wants 60 modules in reserve, March deliveries need to reach 120. This is why analysts look for inventory data alongside orders.'],
      ['Read through to a real cycle', 'Micron described customers reducing inventories during its fiscal 2023 downturn. It reported a 51% drop in DRAM sales that year, with lower selling prices accounting for much of the fall. In fiscal 2024 DRAM sales grew 60% as both bit shipments and pricing improved. To judge a recovery, track usage, stocking decisions and price per bit separately.'],
    ],
    terms: [
      ['DRAM', 'Dynamic random-access memory, widely used for temporary working data.'],
      ['Destocking', 'Reducing inventory by consuming or selling more units than arrive.'],
      ['Bit shipments', 'The total amount of memory capacity shipped, measured in bits.'],
    ],
    sources: [micron, ['Micron · FY2023 Form 10-K', 'https://www.sec.gov/Archives/edgar/data/723125/000072312523000054/mu-20230831.htm']],
    quiz: [
      ['Start with 70 modules, install 100 and aim to end with 50. How many must arrive?', '80', '100', '120', 'Required deliveries equal usage plus target stock minus starting stock.'],
      ['Deliveries jump from 60 to 100 while usage stays at 100. What change fits?', 'The buyer finished destocking', 'The buyer used 67% more modules', 'The buyer started drawing down stock faster', 'Replacing all usage keeps the stockroom stable after a period of inventory reduction.'],
      ['Sales fall 51% and then grow 60%. Where do they finish relative to the starting value?', '21.6% below', '9% above', '11% below', 'On an initial 100, the fall leaves 49. Multiplying by 1.60 gets back to only 78.4.'],
    ],
  },
  {
    id: 'fab-utilization', track: 'business', rank: 3,
    title: 'The cost of an idle fab',
    summary: 'Work out why cutting wafer starts can protect prices while raising cost per wafer.',
    sections: [
      ['Separate the spending clocks', 'A manufacturer buys tools and builds cleanrooms before a fab produces saleable wafers. Capital spending pays for assets used over many periods. Depreciation allocates their cost across their expected useful lives. In a simple straight-line model, that expense continues each month even when customers reduce orders.'],
      ['Run a hypothetical fab', 'A factory has $90 million in monthly fixed costs, including depreciation, and spends another $1,000 per wafer. At 30,000 wafers a month, fixed costs average $3,000 per wafer and total cost averages $4,000. At 20,000 wafers, average total cost rises to $5,500. Total monthly cost still falls by $10 million because fewer wafers consume materials.'],
      ['Connect cost to the cycle', 'Producing unwanted chips can build excess inventory and put further pressure on prices. Cutting output avoids some of that risk but leaves fixed costs spread over fewer wafers. Micron reported $382 million of facility underutilization costs in fiscal 2023. Its reported margin also reflected selling prices and inventory charges, so utilization explains only part of the change.'],
    ],
    terms: [
      ['Capex', 'Capital expenditure on assets such as buildings, manufacturing tools and servers.'],
      ['Depreciation', 'The allocation of an asset’s depreciable cost over its estimated useful life.'],
      ['Utilization', 'Actual output or activity as a share of available capacity over a stated period.'],
    ],
    sources: [micron, ['Micron · FY2023 Form 10-K', 'https://www.sec.gov/Archives/edgar/data/723125/000072312523000054/mu-20230831.htm']],
    quiz: [
      ['Fixed costs are $90 million per month and variable cost is $1,000 per wafer. What is average cost at 25,000 wafers?', '$4,600', '$3,600', '$5,500', 'Each wafer absorbs $3,600 of fixed cost plus $1,000 of variable cost.'],
      ['Output falls by 10,000 wafers at $1,000 variable cost each. Fixed costs hold. What happens to total cost?', 'It falls by $10 million', 'It rises by $10 million', 'It stays flat', 'The fab avoids variable costs on the missing volume even as cost per wafer rises.'],
      ['Why might management reduce starts while unit cost rises?', 'To avoid building stock that may lose value', 'To end depreciation on every tool immediately', 'To spread fixed cost over more wafers', 'A low average cost offers little comfort when excess production cannot sell at the expected price.'],
    ],
  },
  {
    id: 'packaging-bottleneck', track: 'business', rank: 3,
    title: 'Find the accelerator bottleneck',
    summary: 'Convert logic dies, memory stacks and packaging slots into one comparable unit of output.',
    sections: [
      ['Start with the parts list', 'A working processor die is one ingredient in an AI accelerator. A package can place logic and high-bandwidth memory (HBM) stacks side by side on a densely wired layer called an interposer. TSMC offers this capability through its CoWoS packaging family. NVIDIA identifies CoWoS among the technologies it uses.'],
      ['Normalize every capacity', 'Imagine a product using two good logic dies and six memory stacks per package. This month the factory can source 20,000 dies and 48,000 stacks. It has 9,000 assembly slots. The dies support 10,000 attempts, memory supports 8,000 and assembly supports 9,000. The lowest figure sets the ceiling. At 95% final yield, expect 7,600 passing packages.'],
      ['Buy the right increment', 'Another 2,000 assembly slots add no output while memory stays scarce. Adding 6,000 memory stacks instead supports 1,000 extra attempts, enough to fill all the original assembly slots. Buyers should ask how many complete products a proposed expansion adds and which part will constrain the next increment.'],
    ],
    terms: [
      ['Bill of materials', 'The list of parts and quantities required to build one product.'],
      ['Assembly slot', 'Capacity to attempt one package assembly during the stated period.'],
      ['CoWoS', 'Chip-on-Wafer-on-Substrate, a family of advanced packaging technologies from TSMC.'],
      ['Bottleneck', 'The stage or input that limits how many complete units a system can deliver.'],
    ],
    sources: [
      ['TSMC · CoWoS packaging', 'https://3dfabric.tsmc.com/english/dedicatedFoundry/technology/cowos.htm'],
      nvidia,
    ],
    quiz: [
      ['A package needs six memory stacks. How many attempts can 48,000 stacks support?', '8,000', '9,000', '48,000', 'Divide available stacks by stacks required per attempt.'],
      ['Logic supports 10,000 attempts, memory 8,000 and assembly 9,000. What does a 10% increase in logic alone add?', 'Zero attempts', '800 attempts', '1,000 attempts', 'Memory still limits the system to 8,000 attempts.'],
      ['Memory now supports 9,000 attempts. Logic supports 10,000 and assembly 9,000. At 95% yield, how many pass in expectation?', '8,550', '9,000', '9,500', 'The two tied constraints allow 9,000 attempts. Final test removes an expected 450 units.'],
    ],
  },
  {
    id: 'supply-commitments', track: 'business', rank: 4,
    title: 'What a supply commitment proves',
    summary: 'Read NVIDIA’s obligations from the right side of the transaction and stress-test a demand miss.',
    sections: [
      ['Identify the buyer', 'At January 26, 2025, NVIDIA reported $30.8 billion in outstanding inventory purchase and long-term supply and capacity obligations. Here NVIDIA is the buyer. It committed to suppliers as it prepared new products including Blackwell. A customer order book would describe what other companies agreed to buy from NVIDIA. The two figures answer different questions.'],
      ['Separate obligations from stock', 'The same filing showed about $10.1 billion of inventory on hand. Inventory records assets the company already holds. Outstanding obligations reflect commitments for future purchases or capacity. Dividing one by the other will not reveal months of demand. You need delivery dates, the rate of consumption and terms governing changes to each agreement.'],
      ['Stress a shortfall', 'Assume a designer must buy 100,000 parts for $200 each. Its revised plan uses 70,000. If it can resell the surplus for $120 each after expenses, the 30,000 excess units imply an economic shortfall of $2.4 million. Contract flexibility or reuse in another product can change the result. This example makes no estimate of NVIDIA’s losses.'],
    ],
    terms: [
      ['Purchase obligation', 'An agreement committing a buyer to future purchases under specified terms.'],
      ['Backlog', 'Orders a seller has received and has yet to fulfill, subject to the company’s reporting definition.'],
      ['Inventory', 'Goods and materials held for sale or production.'],
    ],
    sources: [nvidia],
    quiz: [
      ['A chip designer discloses a capacity purchase commitment. Whose spending does this describe?', 'The designer’s purchases from suppliers', 'Cloud customers buying from the designer', 'End users paying for an app', 'Follow the direction of payment. The designer has secured inputs.'],
      ['30,000 excess parts cost $200 each and recover $120 each. What is the modeled shortfall?', '$2.4 million', '$3.6 million', '$6.0 million', 'Each excess unit loses $80 after recovery. Multiply by 30,000 units.'],
      ['Which contract detail would most change downside exposure after a demand miss?', 'Rights to cancel or redirect the order', 'The product’s advertised peak compute', 'The designer’s fiscal year label', 'Cancellation or reuse can reduce the volume of stranded parts.'],
    ],
  },
  {
    id: 'memory-margin-bridge', track: 'business', rank: 4,
    title: 'Rebuild a memory margin rebound',
    summary: 'Measure how prior inventory write-downs affected the apparent size of Micron’s recovery.',
    sections: [
      ['Move the loss through time', 'Suppose memory with a recorded cost of $100 can now fetch only $65 after selling expenses. Writing it down to $65 records a $35 loss now. If the product later sells for $80 with no selling expense, gross profit on that sale is $15. Across both periods the result is still a $20 loss.'],
      ['Read the footnote', 'Micron’s fiscal 2024 filing shows a $1.831 billion inventory charge in fiscal 2023, partly offset that year by $844 million of lower cost on units already written down. Net effect on 2023 gross profit was negative $987 million. Selling the remaining affected inventory reduced fiscal 2024 cost by another $987 million.'],
      ['Use a different denominator each year', 'Divide by annual revenue of $15.540 billion and $25.111 billion respectively. The effects were about −6.35 and +3.93 percentage points of gross margin. Together they explain roughly 10.28 points of the swing between years. Pricing, production cost and utilization still mattered. To forecast future margins you would also need assumptions about those operating drivers.'],
    ],
    terms: [
      ['Gross margin', 'Revenue less cost of sales, divided by revenue.'],
      ['Net realizable value', 'Expected sale proceeds after estimated costs needed to complete and sell inventory.'],
      ['Write-down', 'A reduction in the recorded value of an asset, with a corresponding charge.'],
    ],
    sources: [micron],
    quiz: [
      ['A $100 item is written down to $65 and later sold for $80. What is the cumulative result before other costs?', 'A $20 loss', 'A $15 gain', 'A $35 loss', 'The $35 charge and the $15 subsequent gross profit combine to a $20 loss.'],
      ['Why do equal dollar effects move margin by different amounts across years?', 'Annual revenue differs', 'Gross margin always excludes inventory', 'The first charge never affected earnings', 'Margin is a ratio. The same dollar effect has less weight in the higher-revenue year.'],
      ['An effect shifts from −6.35 margin points to +3.93. How much of the year-to-year gain does this explain?', '10.28 percentage points', '2.42 percentage points', '3.93 percentage points', 'Subtract the earlier negative contribution from the later positive one.'],
    ],
  },
  {
    id: 'economics-of-inference', track: 'business', rank: 5,
    title: 'Price a million useful tokens',
    summary: 'Translate server throughput, occupancy and latency requirements into a comparable serving cost.',
    sections: [
      ['Define a billable unit', 'A language model processes input tokens and generates output tokens. Fix a model, accuracy target, typical input and output lengths, and a response deadline. Compare configurations on aggregate output tokens from requests that meet that deadline. A system can produce many tokens per second across users while keeping each user waiting.'],
      ['Charge the idle hours', 'Suppose a rented server costs $36 per hour whether busy or idle. During busy periods it produces 5,000 qualifying output tokens per second across requests. If demand keeps it busy 60% of the hour, it delivers 5,000 × 3,600 × 0.60 = 10.8 million qualifying tokens. Server cost comes to $3.33 per million.'],
      ['Challenge the benchmark', 'A second configuration advertises 8,000 tokens per second. With the same workload and occupancy, only half its output comes from requests meeting the deadline. That leaves 8.64 million qualifying tokens per hour and a cost of $4.17 per million at the same rent. A full service budget also needs storage, networking and operating staff.'],
    ],
    terms: [
      ['Aggregate throughput', 'Total work completed per unit of time across all users of the measured system.'],
      ['Time to first token', 'Elapsed time from a request until the first generated token arrives.'],
      ['Inter-token latency', 'The time between successive output tokens in a response.'],
      ['Occupancy', 'Here, the fraction of paid time spent serving the modeled workload.'],
    ],
    sources: [benchmark, ['MLCommons · Inference benchmarks', 'https://docs.mlcommons.org/inference/']],
    quiz: [
      ['At 5,000 qualifying tokens per busy second and 40% occupancy, how many does a paid hour deliver?', '7.2 million', '12 million', '18 million', '5,000 × 3,600 × 0.40 gives 7.2 million.'],
      ['A server costs $36 per hour and delivers 7.2 million qualifying tokens. What is the cost per million?', '$5.00', '$3.33', '$0.20', 'Divide $36 by 7.2 million-token units. The reciprocal measures million-token units per dollar.'],
      ['A faster benchmark uses much shorter prompts. What makes the comparison meaningful?', 'Run the same prompt distribution and deadline', 'Compare advertised output throughput alone', 'Ignore input work in both benchmarks', 'Input processing uses compute and memory. Holding the workload and service target fixed makes the outputs comparable.'],
    ],
  },
  {
    id: 'cloud-break-even', track: 'business', rank: 5,
    title: 'Can a GPU fleet earn its keep?',
    summary: 'Reverse a cloud operator’s cost structure into a minimum occupancy target and test a price cut.',
    sections: [
      ['Translate capex into time', 'A hypothetical cloud operator buys a server for $120,000. Assume four years of straight-line depreciation, zero residual value and 8,760 hours per year. That is about $3.42 per calendar hour before other costs. Microsoft’s fiscal 2025 filing gives a two-to-six-year range for computer equipment. Our four-year assumption belongs to this example alone.'],
      ['Solve for paid hours', 'Add $1.58 per calendar hour of fixed operating expense for about $5 total fixed cost. Customers pay $10 per occupied hour. Each occupied hour adds $2 of variable expense, leaving $8 to cover fixed costs. Break-even occupancy is $5 / $8 = 62.5%, using rounded inputs. At 75% occupancy this model earns $1 per calendar hour.'],
      ['Try a price cut', 'At a rental price of $8 the contribution falls to $6. The same server now needs about 83.3% occupancy to break even. If downtime caps occupancy at 80%, even a full booking calendar falls short. This operating model excludes financing costs and taxes. A capital decision also needs cash-flow timing and estimates of resale value.'],
    ],
    terms: [
      ['Contribution', 'The amount left from a sale after its incremental costs, available to cover fixed expenses.'],
      ['Residual value', 'Estimated asset value remaining at the end of its modeled useful life.'],
      ['Break-even occupancy', 'The paid fraction of total time needed to cover costs under a specified model.'],
    ],
    sources: [microsoft, benchmark],
    quiz: [
      ['Fixed cost is $5 per calendar hour. Rent is $12 and variable cost is $2 per paid hour. What occupancy breaks even?', '50%', '41.7%', '70%', 'Each paid hour contributes $10. Divide $5 fixed cost by that contribution.'],
      ['At $8 rent, $2 variable cost and 80% occupancy, what remains after $5 fixed cost per calendar hour?', 'A $0.20 loss', 'A $1.00 profit', 'A $1.40 profit', '0.80 × ($8 − $2) − $5 equals −$0.20.'],
      ['Extending the modeled life from four years to six reduces annual depreciation. What else changes automatically?', 'The modeled accounting break-even falls', 'The original cash purchase becomes cheaper', 'Demand for the hardware rises', 'A longer life spreads the same asset cost over more periods. Customers and the original cash payment are unaffected.'],
    ],
  },
  {
    id: 'silicon-cleanroom-particles', track: 'silicon', rank: 1,
    title: 'Why a fab fears a speck of dust',
    summary: 'Compare a particle with the features it can ruin, then read a cleanroom class as a particle budget.',
    sections: [
      ['Size is the whole problem', 'A human hair is roughly 70 micrometers across. The wires and gaps on an advanced chip are measured in tens of nanometers, about a thousand times smaller. A particle half a micrometer wide sounds like nothing in a kitchen. Landing across two neighboring lines, it can block an etch, leave a bridge of material behind, or cover a contact hole. One speck can kill the die it lands on.'],
      ['Read the class number', 'Cleanrooms are graded by how many airborne particles of a stated size may float in each cubic meter of air. Under the ISO 14644-1 scale, a lower class number means cleaner air, and each step down cuts the allowed count roughly tenfold. An ISO 5 room allows at most 3,520 particles of 0.5 micrometers or larger per cubic meter. Ordinary room air carries millions. The class is a budget, not a promise of zero.'],
      ['Keep the wafer in its own bubble', 'Filtered air flows downward through ceiling filters and sweeps particles toward the floor. Workers wear gowns because people shed skin and fibers constantly. Between tools, wafers travel inside sealed pods, so the air touching the wafer can be far cleaner than the room around the tool. That layering matters: the fab spends its cleanliness budget where the wafer actually sits, not on the whole building equally.'],
    ],
    terms: [
      ['Cleanroom class', 'A grade for air cleanliness based on the maximum particle concentration allowed at specified particle sizes.'],
      ['Particle', 'A tiny solid or liquid fragment that can land on a wafer and disturb a pattern or film.'],
      ['FOUP', 'A sealed front-opening unified pod that carries wafers between tools in a controlled mini-environment.'],
      ['Laminar flow', 'Smooth, directed airflow that carries particles away from the work surface instead of letting them swirl.'],
    ],
    sources: [
      ['ISO · ISO 14644-1 cleanroom classification', 'https://www.iso.org/standard/14644-1?browse=tc'],
      fabrication,
    ],
    quiz: [
      ['Which room has cleaner air under ISO 14644-1?', 'ISO 3', 'ISO 5', 'ISO 7', 'Lower class numbers allow fewer particles per cubic meter. Each step down is roughly a tenfold reduction.'],
      ['A 0.5 micrometer particle lands across two lines spaced 40 nanometers apart. Why is it dangerous?', 'It is more than ten times wider than the gap', 'It is smaller than the gap and falls through', 'It changes the wafer crystal orientation', 'Half a micrometer is 500 nanometers. It can bridge or block features far narrower than itself.'],
      ['Why do wafers travel between tools inside sealed pods?', 'The pod air can stay cleaner than the room air', 'The pod prints the next layer during transit', 'The pod removes the need for air filters', 'A small sealed volume is easier to keep clean than a whole room, so the wafer sees the cleanest air where it matters.'],
    ],
  },
  {
    id: 'silicon-atomic-layer-deposition', track: 'silicon', rank: 2,
    title: 'Grow a film one atomic layer at a time',
    summary: 'See how self-limiting chemistry coats the inside of a deep trench evenly, and what that control costs in time.',
    sections: [
      ['Split the reaction in two', 'Many films on a chip are deposited from gases. In ordinary chemical vapor deposition, precursor gases flow together and react continuously, so thickness depends on flow and timing. Atomic layer deposition, or ALD, separates the chemistry. First one precursor coats every exposed surface and stops when no reactive sites remain. A purge clears the excess. Then a second gas reacts with that layer and also stops on its own.'],
      ['Count the cycles', 'Each full cycle adds a fraction of a nanometer, often around a tenth of one. Suppose a process grows 0.1 nanometers per cycle and the target film is 5 nanometers thick. That takes 50 cycles of dose, purge, react and purge. Because each half-reaction saturates, adding extra precursor past saturation does not keep thickening the film. Thickness is set by counting cycles, which makes it unusually repeatable.'],
      ['Pay for conformality', 'The payoff shows up in three-dimensional structures. Gas reaches the bottom of a deep, narrow trench, and the self-limiting surface chemistry coats walls and floor at nearly the same thickness. A line-of-sight coating would shadow the bottom. The cost is speed: fifty slow cycles lose to a continuous process on a flat, forgiving layer. Fabs reserve ALD for films where uniformity inside a structure decides whether the device works.'],
    ],
    terms: [
      ['ALD', 'Atomic layer deposition builds a film through repeated, self-limiting surface reactions.'],
      ['Precursor', 'A chemical delivered to the wafer that supplies atoms for the growing film.'],
      ['Self-limiting', 'A reaction that stops once the available surface sites are consumed.'],
      ['Conformality', 'How evenly a film coats the top, walls and bottom of a three-dimensional feature.'],
    ],
    sources: [
      ['Lam Research · A look at atomic layer deposition', 'https://newsroom.lamresearch.com/Tech-Brief-A-Look-at-Atomic-Layer-Deposition-ALD'],
      process,
    ],
    quiz: [
      ['An ALD process grows 0.08 nanometers per cycle. How many cycles make a 4 nanometer film?', '50 cycles', '32 cycles', '500 cycles', 'Divide the target thickness by the growth per cycle: 4 / 0.08 = 50.'],
      ['In an ideal ALD half-reaction, what happens if the precursor dose doubles after the surface saturates?', 'Thickness barely changes', 'The film grows twice as thick', 'The film starts etching away', 'Saturation is the point of the method. Extra precursor has no free sites to attach to and is purged away.'],
      ['Why choose slow ALD for coating a deep narrow trench?', 'It coats walls and bottom at similar thickness', 'It needs no precursor gases', 'It deposits metal without any surface reaction', 'Self-limiting chemistry reaches every exposed surface, avoiding the shadowing that thins line-of-sight coatings at the bottom.'],
    ],
  },
  {
    id: 'silicon-backside-power', track: 'silicon', rank: 3,
    title: 'Move power to the back of the wafer',
    summary: 'Trace the voltage lost in frontside power wiring and see what changes when power arrives from behind.',
    sections: [
      ['Power and signals fight for the same streets', 'Transistors sit at the front of the wafer, and traditionally both signal wires and power wires stack above them. Power delivery needs wide, low-resistance metal because it carries the whole chip current. Signals need dense, fine wiring. As cells shrink, the two networks compete for the same layers, and power lines thread through a tall stack of thin wires and vias to reach each transistor.'],
      ['Price the voltage drop', 'Resistance in that path steals voltage: drop equals current times resistance. Suppose a block draws 2 amps through an effective 0.05 ohms of power wiring. The transistors see 0.10 volts less than the supply pin delivers. On a 0.8 volt supply that is an eighth of the budget gone before any switching happens. Halving the path resistance returns 50 millivolts, which can buy speed or lower supply voltage.'],
      ['Deliver from behind', 'A backside power delivery network moves the power grid to the rear of the wafer. After frontside processing, the wafer is thinned and connections are formed through the silicon to buried power rails near the transistors. Backside metal can be wider and less resistive, and the frontside layers are freed for signals. The trade is integration risk: thinning a finished wafer, aligning backside features to frontside cells, and testing a die whose power now arrives from underneath.'],
    ],
    terms: [
      ['IR drop', 'Voltage lost across a resistance carrying current, from V = I × R.'],
      ['BSPDN', 'A backside power delivery network that routes supply power through the rear of the wafer.'],
      ['Buried power rail', 'A metal line embedded below the transistors that carries supply voltage along a row of cells.'],
      ['Wafer thinning', 'Grinding or etching away most of the substrate so backside connections can reach the devices.'],
    ],
    sources: [
      ['imec · Front and backside wafer connectivity', 'https://www.imec-int.com/en/articles/path-high-density-front-and-backside-wafer-connectivity'],
      gaa,
    ],
    quiz: [
      ['A block draws 3 amps through 0.04 ohms of power wiring. How much voltage is lost?', '0.12 volts', '0.04 volts', '1.2 volts', 'Multiply current by resistance: 3 × 0.04 = 0.12 volts.'],
      ['Why does wider backside metal reduce IR drop?', 'Wider conductors have lower resistance', 'Wider metal raises the supply voltage', 'Wider metal stops transistors drawing current', 'For the same material and length, a larger cross-section lowers resistance, so less voltage is lost at a given current.'],
      ['What new manufacturing risk does backside power introduce?', 'Thinning and aligning to a finished frontside', 'Transistors must be built twice', 'Signal wires move into the substrate', 'The wafer is thinned after frontside processing, and backside vias must land accurately on structures made earlier.'],
    ],
  },
  {
    id: 'silicon-euv-layer-economics', track: 'silicon', rank: 4,
    title: 'Price an EUV layer, not a scanner',
    summary: 'Compare one expensive exposure against several cheaper passes by costing the finished patterning layer.',
    sections: [
      ['The unit is a finished layer', 'A scanner price tag tells you little by itself. What a fab buys is a patterned layer on a wafer. The cost of that layer spreads the tool purchase, service contract and consumables over every wafer the tool exposes in its life, then adds the mask cost shared across its uses, plus the resist, etch and inspection steps tied to that exposure. Throughput and uptime sit in the denominator, so a fast tool that is often down can lose to a slower reliable one.'],
      ['Count the passes you replace', 'The alternative to one EUV exposure is often multi-patterning: splitting a dense pattern across several exposures with a cheaper scanner, each with its own mask and process steps. Take a hypothetical layer. One EUV pass costs $160 all-in per wafer. A cheaper pass costs $55, but its tied etch and metrology add $20, so each pass really costs $75. Three passes total $225 and EUV wins by $65. If the pattern splits into only two passes, the cheaper route totals $150 and wins instead.'],
      ['Yield and cycle time break ties', 'Each extra pass is another chance to misalign or add a defect, and another loop through the fab that delays every wafer behind it. When the direct costs land close, those second-order terms decide. That is why adoption differs by layer: the densest layers, where one exposure replaces the most passes, justify EUV first, while looser layers stay on cheaper tools long after EUV exists in the same fab.'],
    ],
    terms: [
      ['Cost per layer', 'The full cost of patterning one layer on one wafer, including tool ownership, mask share and tied process steps.'],
      ['Multi-patterning', 'Splitting one dense pattern across several exposures and masks to print features a single pass cannot resolve.'],
      ['Uptime', 'The share of time a tool is available and producing, which spreads its fixed costs over more wafers.'],
      ['Mask amortization', 'Spreading a mask purchase price over the number of wafers it is used to print.'],
    ],
    sources: [
      ['ASML · High NA optics and stages', 'https://www.asml.com/en/company/stories/2024/5-things-high-na-euv'],
      fabrication,
    ],
    quiz: [
      ['One EUV pass costs $160 per wafer. A cheaper route needs passes at $75 all-in each. At how many passes does EUV start winning?', 'Three passes', 'Two passes', 'One pass', 'Two passes cost $150, still below $160. Three cost $225, so EUV wins once it replaces three passes.'],
      ['A scanner costs the same but its uptime falls from 90% to 60%. What happens to ownership cost per exposed wafer?', 'It rises by half', 'It falls by a third', 'It stays fixed', 'The same fixed cost spreads over two thirds as many wafers, so cost per wafer scales by 90/60, a 50% increase.'],
      ['Two routes tie on direct layer cost. Which factor can still favor the single exposure?', 'Fewer alignment and defect opportunities', 'A higher scanner purchase price', 'More masks to maintain', 'Extra passes add overlay risk, defect chances and cycle time even when their direct costs match.'],
    ],
  },
  {
    id: 'silicon-yield-learning-curve', track: 'silicon', rank: 5,
    title: 'Read a yield learning curve',
    summary: 'Follow defect density as a new process ramps and separate real learning from noise and excursions.',
    sections: [
      ['Yield is a moving target', 'A new process rarely starts at its mature yield. Early wafers expose problems the design team never saw: a film that peels at one temperature, a pattern that collapses at one pitch, a tool that drifts. Engineers find a cause, fix it, and defect density falls. Plotted over time or cumulative wafers, that decline is the learning curve, and its slope decides when a product can ship in volume at a sane cost.'],
      ['Halving defects buys less each time', 'Use the random-defect model on a 2 square centimeter die. At a fatal defect density of 0.4 per square centimeter, yield is about 45%. Halve density to 0.2 and yield rises to about 67%. Halve again to 0.1 and yield reaches about 82%. Each halving is as hard as the last, but the yield gain shrinks. Late in a ramp, the remaining losses are often systematic, tied to specific patterns or marginal timing, and they yield to design fixes rather than cleaner tools.'],
      ['Tell learning from an excursion', 'A single bad week does not break a learning curve. An excursion is a sudden, assignable event: a contaminated chemical lot, a miscalibrated tool, a maintenance error. It spikes defects, gets contained, and the trend resumes. Real trouble looks different: density stops falling while volume rises, or each fix reveals an equally large new failure mode. Compare defect density, not raw yield, when die sizes differ, or a smaller die will fake faster learning.'],
    ],
    terms: [
      ['Learning curve', 'The decline in defect density or cost as cumulative production experience grows.'],
      ['Excursion', 'A sudden, assignable spike in defects from a specific cause, distinct from the underlying trend.'],
      ['Ramp', 'The period of rising production volume while yield and capacity climb toward mature levels.'],
      ['Systematic defect', 'A failure tied to a specific design pattern or process condition rather than random particles.'],
    ],
    sources: [metrology, costModel],
    quiz: [
      ['A 2 cm² die has fatal defect density 0.2 per cm². What yield does the Poisson model predict?', 'About 67%', 'About 45%', 'About 82%', 'Expected defects are 0.4 per die. exp(−0.4) is about 0.67.'],
      ['Defect density halves twice, from 0.4 to 0.1 per cm², on the same die. What happens to yield gains?', 'Each halving adds fewer yield points', 'Each halving adds the same yield points', 'Yield doubles each time', 'Yield moves roughly 45% to 67% to 82%. Equal relative defect cuts buy shrinking absolute gains.'],
      ['Yield drops sharply for one week after a chemical lot change, then recovers. What is this most likely?', 'An excursion', 'The end of process learning', 'A systematic design defect', 'A sudden assignable cause with recovery fits an excursion. A broken learning trend stays down.'],
    ],
  },
  {
    id: 'business-capex-cycle', track: 'business', rank: 1,
    title: 'Why chip capacity arrives all at once',
    summary: 'Follow the lag from equipment order to saleable wafers and see how it turns shortages into gluts.',
    sections: [
      ['Capacity is ordered years early', 'A fab cannot be switched on like a laptop. The building, cleanroom and tools take years to order, install and qualify before the first saleable wafer ships. So the capacity that serves this year of demand was decided by forecasts made long ago. Equipment makers see the orders first, which is why their revenue leads wafer output: a scanner sale today is capacity that exists only after installation and process qualification.'],
      ['Everyone reads the same signal', 'Imagine demand of 100,000 wafers a month, exactly matched by existing capacity, and a shortage sends prices up. Three manufacturers each approve a fab adding 20,000 wafers a month. Each plan looks reasonable alone. But the fabs arrive in the same year, when demand has grown only to 115,000. Supply is now 160,000 against demand of 115,000. The shortage flipped to a glut without anyone making an arithmetic error.'],
      ['The cycle punishes both directions', 'In the glut, prices fall and the newest fabs run half empty while their depreciation runs at full speed. Companies slash equipment orders, which starves the next expansion. When demand recovers, capacity is short again and the loop repeats. Long lead times plus shared signals make this oscillation structural. To judge where the industry sits, compare capacity already under construction against demand growth, not against today shortage.'],
    ],
    terms: [
      ['Capex cycle', 'The recurring swing between capacity shortages and gluts driven by long investment lead times.'],
      ['Lead time', 'The delay between ordering equipment or capacity and having it produce saleable output.'],
      ['Qualification', 'Proving a new fab or tool meets yield and reliability requirements before volume production.'],
      ['Glut', 'Supply well above demand, pressuring prices and utilization.'],
    ],
    sources: [
      ['SEMI · 300mm fab equipment spending outlook', 'https://www.semi.org/en/semi-press-release/semi-projects-double-digit-growth-in-global-300mm-fab-equipment-spending-for-2026-and-2027'],
      tsmc,
    ],
    quiz: [
      ['Capacity is 100,000 wafers a month. Three new fabs add 20,000 each while demand grows to 115,000. What is the surplus?', '45,000 wafers a month', '15,000 wafers a month', '60,000 wafers a month', 'Supply reaches 160,000. Subtract demand of 115,000 to get a 45,000 surplus.'],
      ['Why do equipment makers feel a capacity expansion before chip buyers do?', 'Tools are ordered and installed before wafers ship', 'Equipment is sold after chips are delivered', 'Buyers order chips years before tools', 'Scanner and tool orders precede installation, qualification and only then saleable output.'],
      ['Prices are high today and every rival is building. What comparison best tests for a coming glut?', 'Capacity under construction versus demand growth', 'Today price versus last year price', 'One company order book versus its revenue', 'The risk is total arriving supply against future demand, not the current shortage signal everyone already sees.'],
    ],
  },
  {
    id: 'business-foundry-pricing-power', track: 'business', rank: 2,
    title: 'How a foundry prices a wafer',
    summary: 'Separate the cost of making a wafer from the price a customer will pay when alternatives are scarce.',
    sections: [
      ['Price is not cost plus a markup', 'A wafer price reflects what the capacity is worth to the buyer, not just what it cost to run. The same fab can charge far more for a leading-edge wafer than a mature one, because fewer factories can make it and the customer product earns more per die. Suppose a wafer sells for $15,000 and yields 500 good dies. That is $30 of wafer cost inside each chip, a number the customer compares against the chip selling price, not against the foundry electricity bill.'],
      ['Switching is slow, so pricing power lasts', 'Moving a design to another foundry is not like changing office suppliers. The design is built on one foundry process rules and libraries, and requalifying elsewhere can take many months with real yield risk. That lock-in gives the incumbent room to raise prices, especially when its capacity is fully booked and the customer alternative is missing a product launch. Pricing power fades when rival capacity sits idle and customers can credibly threaten to move the next design.'],
      ['Contracts trade price for certainty', 'Much leading-edge capacity is sold under long-term agreements rather than spot auctions. Customers may prepay or accept take-or-pay terms, owing money whether or not they use the wafers, in exchange for guaranteed slots. The foundry trades some upside pricing for demand visibility that justifies building the fab. When you read about a price increase, ask which wafers it covers: new contracts, renewals, or the small share sold at spot.'],
    ],
    terms: [
      ['Pricing power', 'The ability to raise prices without losing so much volume that profit falls.'],
      ['Take-or-pay', 'A contract term obliging the buyer to pay for capacity whether or not it is used.'],
      ['Switching cost', 'The time, expense and risk of moving a design to a different manufacturer.'],
      ['Spot price', 'The price for capacity bought for near-term delivery outside a long-term agreement.'],
    ],
    sources: [tsmc, nvidia],
    quiz: [
      ['A $15,000 wafer yields 500 good dies. Wafer price rises 10%. What is wafer cost per good die now?', '$33', '$30', '$36', 'The new wafer price is $16,500. Divided by 500 good dies, that is $33 per die.'],
      ['Why can a fully booked foundry raise prices more easily than one with idle capacity?', 'Customers face slow, risky switching and no spare slots elsewhere', 'Its electricity costs automatically rise', 'Contracts forbid customers from designing new chips', 'Lock-in plus scarcity removes the customer credible alternative, which is where pricing power comes from.'],
      ['What does a customer get in exchange for take-or-pay terms?', 'Guaranteed capacity slots', 'Ownership of the fab', 'A promise prices never change', 'The buyer accepts payment risk to secure scarce capacity; the foundry gets demand visibility.'],
    ],
  },
  {
    id: 'business-fab-subsidies', track: 'business', rank: 3,
    title: 'Subsidies move fabs, not physics',
    summary: 'Work out what a government grant can and cannot fix in the economics of a new fab location.',
    sections: [
      ['Grants attack the construction bill', 'Governments subsidize fabs to pull capacity inside their borders for supply security and jobs. The money usually targets capital spending: grants, loans or tax credits tied to building and equipping the plant. In the first US CHIPS funding opportunity, direct funding was generally expected to cover about 5 to 15 percent of project capital expenditure. That is real money on a plant costing tens of billions, and it can tip a location decision between two otherwise similar sites.'],
      ['Spread the grant over wafers', 'Put the subsidy in per-wafer terms. A $1 billion grant for a fab running 50,000 wafers a month over ten years spreads across 6 million wafers, about $167 per wafer. If the location carries a lasting operating disadvantage, say $500 per wafer in energy, labor and supplier distance, the grant covers only a third of it and the gap reopens when the money ends. Subsidies change the starting line; operating costs decide the race.'],
      ['Conditions come attached', 'Awards typically arrive in milestones as construction and production targets are met, with clawbacks if commitments are missed, plus conditions on expansion in rival countries, workforce plans or profit sharing. The fab also needs an ecosystem money cannot instantly buy: chemical and gas suppliers, maintenance engineers, reliable power and water, and customers willing to qualify the site. Judge a subsidy by whether the fab still makes sense the year after the last check.'],
    ],
    terms: [
      ['Subsidy', 'Government financial support, such as a grant, loan or tax credit, meant to influence where or whether investment happens.'],
      ['Clawback', 'A requirement to repay support if the recipient misses agreed conditions.'],
      ['Milestone payment', 'Funding released in stages as verified project targets are reached.'],
      ['Ecosystem', 'The surrounding suppliers, workforce, utilities and services a fab depends on daily.'],
    ],
    sources: [
      ['NIST · CHIPS for America fact sheet', 'https://www.nist.gov/document/chips-application-process-and-evaluation-fact-sheet'],
      tsmc,
    ],
    quiz: [
      ['A $1 billion grant supports 50,000 wafers a month for ten years. Roughly how much is that per wafer?', 'About $167', 'About $1,667', 'About $17', 'Ten years at 600,000 wafers a year is 6 million wafers. One billion divided by 6 million is about $167.'],
      ['Why might a subsidized fab still lose money after opening?', 'Operating disadvantages can outlast the one-time grant', 'Grants must be spent on advertising', 'Subsidies raise the wafer selling price', 'A capital grant does not fix recurring energy, labor, yield or supplier costs.'],
      ['What does a clawback clause do?', 'Requires repayment if commitments are missed', 'Raises the grant automatically each year', 'Lets the company skip construction milestones', 'Clawbacks protect the public money by tying it to delivered construction and production.'],
    ],
  },
  {
    id: 'business-export-controls', track: 'business', rank: 4,
    title: 'Export controls redraw the market',
    summary: 'See how licensing thresholds split one product line into served, redesigned and unreachable demand.',
    sections: [
      ['Controls draw lines through products', 'Export controls restrict which chips, tools or technology can be sold to which destinations and end users, usually through performance thresholds and license requirements. A single product family can split in three: versions that ship freely, versions that need a license that may or may not come, and demand that is simply unreachable. The line is drawn on measurable specs, so engineers and lawyers end up reading the same datasheet.'],
      ['Measure revenue actually at risk', 'Headline exposure overstates the hit. Suppose 20 percent of a company revenue comes from a restricted region. If half of that demand can be served by compliant redesigned products or approved licenses, the revenue truly at risk is about 10 percent, before counting customers elsewhere who buy more. The redesign path has its own costs: engineering time, a second product to qualify and support, and performance headroom deliberately left unused.'],
      ['Substitution cuts both ways', 'Controls also change rivals incentives. Buyers who cannot get the restricted product fund domestic alternatives and design around the controlled input, which can permanently shrink the market the control was meant to fence. Meanwhile the controlled supplier loses scale and the field feedback that comes with it. Judging a control means tracking three numbers over time: denied sales, compliant substitute sales, and how fast the substitute ecosystem improves.'],
    ],
    terms: [
      ['Export control', 'A government restriction on selling specified goods or technology to specified destinations or users.'],
      ['License requirement', 'A rule that a sale needs government approval before it can proceed.'],
      ['Compliant variant', 'A redesigned product kept below a control threshold so it can be sold without the restricted approval.'],
      ['End user', 'The party that ultimately uses the product, whose identity can trigger controls regardless of the shipping route.'],
    ],
    sources: [
      ['Federal Register · Addressing remote access to advanced semiconductors', 'https://www.federalregister.gov/documents/2026/11/19/2026-23529/addressing-remote-access-to-advanced-semiconductors'],
      nvidia,
    ],
    quiz: [
      ['A region is 20% of revenue. Half its demand can be served compliantly. What revenue share is at risk before offsets?', 'About 10%', 'About 20%', 'About 40%', 'Only the unservable half of the 20% is at risk, which is 10% of total revenue.'],
      ['Why do control thresholds end up in engineering discussions?', 'Product specs determine which side of the line a chip falls on', 'Engineers issue the export licenses', 'Thresholds set the chip selling price', 'Measurable performance decides licensing, so design choices carry legal consequences.'],
      ['Which long-term effect can shrink the controlled supplier market permanently?', 'Restricted buyers fund domestic substitutes', 'Licenses become faster to obtain', 'Compliant variants gain performance headroom', 'Substitution builds an alternative ecosystem that may not return even if rules loosen.'],
    ],
  },
  {
    id: 'business-chip-mergers', track: 'business', rank: 5,
    title: 'When chipmakers merge, what combines?',
    summary: 'Test a merger story against fab loading, customer conflicts and concentration math.',
    sections: [
      ['Name the synergy precisely', 'Merger announcements promise synergies, but each kind behaves differently. Cost synergies remove duplication: one sales team, combined purchasing, fuller fabs. Revenue synergies claim each side will sell the other products, which depends on customers cooperating. In chips, fab loading is concrete: two half-empty plants making compatible products can consolidate volume, spreading fixed costs over more wafers. Two plants on incompatible processes cannot, however good the slide looks.'],
      ['Customers may be the cost', 'A merger can also destroy value through the customer list. Buyers who deliberately split orders between the two companies to keep a second source now face one supplier, and some will qualify a rival instead. If the acquirer also competes with its target customers, those customers may leave before the deal closes. Count retained revenue, not just combined revenue, when testing the story.'],
      ['Run the concentration math', 'Regulators look at how much a merger concentrates a defined market. One measure, the Herfindahl-Hirschman Index, sums the squares of market shares. If firms with 30 percent and 20 percent shares merge, the index rises by 2 × 30 × 20 = 1,200 points, a large jump that invites scrutiny and possibly required divestitures. The relevant market definition does heavy lifting: the same deal looks different in all semiconductors versus one narrow product category where the two firms are the only qualified suppliers.'],
    ],
    terms: [
      ['Synergy', 'Value the combined company expects beyond what the two firms would create separately.'],
      ['Second source', 'An alternative qualified supplier a buyer keeps to reduce dependence on one vendor.'],
      ['HHI', 'The Herfindahl-Hirschman Index sums squared market shares to measure concentration.'],
      ['Divestiture', 'Selling part of a business, sometimes required by regulators to preserve competition after a merger.'],
    ],
    sources: [
      ['FTC and DOJ · Draft merger guidelines', 'https://www.ftc.gov/system/files/ftc_gov/pdf/p859910draftmergerguidelines2023.pdf'],
      micron,
    ],
    quiz: [
      ['Firms with 30% and 20% shares merge. By how much does HHI rise?', '1,200 points', '500 points', '2,500 points', 'The increase is 2 × 30 × 20 = 1,200, the cross term created by combining the shares.'],
      ['Which synergy is most concrete in a chip merger?', 'Consolidating volume into compatible fabs to raise loading', 'Each side selling the other products to unwilling customers', 'A combined logo attracting new buyers', 'Fab loading spreads fixed costs measurably, provided the processes are actually compatible.'],
      ['Why might combined revenue overstate the merged company sales?', 'Second-source customers may qualify a rival instead', 'Regulators set the merged company prices', 'Fabs stop depreciating after a merger', 'Buyers who split orders on purpose lose their alternative and may move volume away.'],
    ],
  },
]
