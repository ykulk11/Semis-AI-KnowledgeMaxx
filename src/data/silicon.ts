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
]
