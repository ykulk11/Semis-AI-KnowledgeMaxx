import type { Lesson } from '../types'

export const optics: Lesson[] = [
  {
    id: 'optics-why-light', track: 'optics', rank: 1,
    title: 'Why AI clusters are switching to light',
    summary: 'Compare copper and fiber on bandwidth, reach and energy, and find the distance where light starts to win.',
    sections: [
      ['Copper runs out of road', 'An electrical signal on a copper cable loses strength and sharpness as frequency rises, an effect called insertion loss. At the lane speeds AI clusters now use, a passive copper cable that works across a rack may fail across a row of racks. Engineers can add retimers, chips that clean up and resend the signal, but each one adds cost, power and delay. Copper is cheap and simple at short reach. It gets expensive exactly where clusters need to grow.'],
      ['Light keeps its shape', 'A glass fiber guides light by total internal reflection, so the signal travels with very little loss over hundreds of meters or many kilometers. One fiber can also carry several colors of light at once, each color an independent channel. That combination, long reach plus many channels in one thin strand, is why data centers moved their longer links to optics years ago. AI training pushed the same problem inside the cluster, because thousands of GPUs must exchange data constantly.'],
      ['Count energy per bit', 'Compare links by picojoules per bit, the energy needed to move one bit. Suppose a link uses 15 watts to carry 800 gigabits per second. Divide 15 by 800 billion and you get about 19 picojoules per bit. A shorter copper link might use far less. A long copper link with retimers might use more. The honest comparison includes every chip on the path, not just the cable, and it changes with distance.'],
    ],
    terms: [
      ['Insertion loss', 'Signal strength lost as a signal travels through a cable or connector.'],
      ['Retimer', 'A chip that receives a degraded signal, cleans it up and resends it.'],
      ['Picojoule per bit', 'Energy used to move one bit, a standard way to compare link efficiency.'],
      ['Reach', 'The maximum distance a link can span while meeting its error target.'],
    ],
    sources: [
      ['NVIDIA · Networking', 'https://www.nvidia.com/en-us/networking/'],
      ['Corning · Optical communications', 'https://www.corning.com/'],
      ['IEEE · Standards and publications', 'https://www.ieee.org/'],
    ],
    quiz: [
      ['Why does passive copper get harder to use as lane speed and distance rise?', 'Insertion loss degrades the signal, so reach shrinks or retimers are needed.', 'Copper stops conducting above a fixed frequency.', 'Electrons travel too slowly for AI workloads.', 'Loss grows with frequency and length. Retimers fix the signal but add cost, power and delay.'],
      ['A link uses 12 watts to carry 800 Gb/s. About how much energy is that per bit?', '15 picojoules per bit', '1.5 picojoules per bit', '150 picojoules per bit', 'Divide 12 watts by 800 billion bits per second. The result is 15 trillionths of a joule per bit.'],
      ['What makes one fiber able to carry several independent channels?', 'Different colors of light can travel in the same fiber at once.', 'The glass splits into separate strands at each connector.', 'Each channel uses a different electrical voltage.', 'Wavelength channels share the fiber because the receiver can separate the colors.'],
    ],
  },
  {
    id: 'optics-fiber-and-wavelengths', track: 'optics', rank: 1,
    title: 'Fiber, wavelengths and the loss budget',
    summary: 'Tell single-mode from multimode fiber, place the common wavelengths, and spend a loss budget on paper.',
    sections: [
      ['Two kinds of glass road', 'Multimode fiber has a wide core, about 50 micrometers, and carries light along many paths. Those paths arrive at slightly different times, which smears fast signals over distance. Single-mode fiber has a core near 9 micrometers and carries one path, so signals stay sharp over kilometers. Short links inside a hall often use multimode fiber with 850 nanometer lasers. Longer AI cluster links increasingly use single-mode fiber at 1310 nanometers, where glass loss is low.'],
      ['Colors as extra lanes', 'Wavelength division multiplexing, or WDM, puts several colors on one fiber. A common 800 gigabit design uses four wavelengths near 1310 nanometers, each carrying 200 gigabits per second, over a single fiber pair. The alternative is parallel fiber, where each lane gets its own strand in a ribbon cable. WDM saves fiber and connectors. Parallel fiber keeps the optics simpler. Designers trade those costs against each other on every generation.'],
      ['Spend the budget', 'A link budget starts with transmitter power and subtracts every loss: fiber attenuation, connectors, splices and margin for aging. Suppose a transmitter launches 0 dBm and the receiver needs at least −6 dBm. The budget is 6 dB. If fiber and connectors consume 4 dB, 2 dB remains as margin. A dirty connector can eat that margin by itself, which is why fiber handling is an operations discipline, not just an installation step.'],
    ],
    terms: [
      ['Single-mode fiber', 'Fiber with a narrow core that carries one light path over long distances.'],
      ['Multimode fiber', 'Fiber with a wide core that carries many light paths over short distances.'],
      ['WDM', 'Wavelength division multiplexing, several colors sharing one fiber.'],
      ['Attenuation', 'Gradual loss of optical power as light travels through fiber.'],
    ],
    sources: [
      ['Corning · Fiber and connectivity', 'https://www.corning.com/'],
      ['Coherent · Optical components', 'https://www.coherent.com/'],
      ['OIF · Optical internetworking standards', 'https://www.oiforum.com/'],
    ],
    quiz: [
      ['Why does multimode fiber limit fast links to shorter distances?', 'Its many light paths arrive at different times and smear the signal.', 'Its core is too narrow for 850 nanometer light.', 'It cannot be used with lasers, only with LEDs.', 'Different path lengths mean different arrival times. The spread grows with distance and speed.'],
      ['A design sends four wavelengths at 200 Gb/s each on one fiber pair. What is the total rate?', '800 Gb/s', '200 Gb/s', '3.2 Tb/s', 'Four independent color channels add together: 4 × 200 gives 800 Gb/s.'],
      ['A transmitter launches +1 dBm, the receiver needs −5 dBm, and losses total 4 dB. How much margin remains?', '2 dB', '6 dB', '0 dB', 'The budget is 6 dB. Subtracting 4 dB of loss leaves 2 dB of margin.'],
    ],
  },
  {
    id: 'optics-lasers-and-modulators', track: 'optics', rank: 2,
    title: 'Lasers that blink: EML, CW and VCSEL',
    summary: 'Meet the light sources behind AI links and the modulators that stamp data onto their output.',
    sections: [
      ['Separate making light from encoding it', 'Every optical transmitter needs a light source and a way to encode data on it. One approach switches the laser itself on and off, called direct modulation. It is simple but the laser color shifts as it switches, which hurts at high speed and long reach. The alternative keeps the laser running steadily and passes its light through a separate modulator, a device whose transparency or phase changes with voltage. Separating the two jobs costs more parts and buys signal quality.'],
      ['EML and CW, the workhorses', 'An electro-absorption modulated laser, or EML, builds the laser and modulator on one indium phosphide chip. EMLs are the standard light source in high-speed single-mode transceivers, and 200 gigabit-per-lane EMLs are a key building block for 1.6 terabit modules. A continuous-wave, or CW, laser does the opposite job: it emits steady light and lets a silicon photonics chip do the modulating. CW lasers feed co-packaged optics and silicon photonics modules, sometimes from a separate laser box.'],
      ['VCSELs for the short hops', 'A vertical-cavity surface-emitting laser, or VCSEL, emits light from the surface of its wafer, so thousands can be tested before the wafer is cut apart. VCSELs at 850 nanometers pair with multimode fiber for short, cheap links. They are directly modulated and easy to array, which suits parallel-fiber designs. Their reach and per-lane speed trail EMLs, so the choice is really a choice about distance: VCSEL inside the row, EML and CW beyond it.'],
    ],
    terms: [
      ['EML', 'Electro-absorption modulated laser, a laser and modulator integrated on one chip.'],
      ['CW laser', 'A continuous-wave laser that emits steady light for a separate modulator.'],
      ['VCSEL', 'A surface-emitting laser used with multimode fiber on short links.'],
      ['Modulator', 'A device that encodes data onto light by changing its intensity or phase.'],
    ],
    sources: [
      ['Lumentum · Lasers and optical components', 'https://www.lumentum.com/'],
      ['Coherent · Lasers and transceivers', 'https://www.coherent.com/'],
      ['Broadcom · Fiber optic products', 'https://www.broadcom.com/'],
    ],
    quiz: [
      ['What distinguishes an EML from a CW laser feeding a silicon photonics chip?', 'The EML integrates its modulator; the CW laser emits steady light for a separate modulator.', 'The EML emits no light until a modulator is attached.', 'The CW laser switches on and off to encode data.', 'An EML combines laser and electro-absorption modulator on one chip. A CW source stays on.'],
      ['Why can VCSELs be tested cheaply in large numbers?', 'They emit from the wafer surface, so they can be probed before dicing.', 'They need no electrical contacts.', 'They are made of glass rather than semiconductor.', 'Surface emission allows wafer-level testing of thousands of devices at once.'],
      ['A cluster needs a 500 meter single-mode link at high lane speed. Which source fits best?', 'An EML or a CW laser with a modulator', 'An 850 nanometer VCSEL on multimode fiber', 'A directly modulated laser chosen for simplicity alone', 'Long single-mode reach at high speed is EML and CW territory. VCSELs serve short multimode hops.'],
    ],
  },
  {
    id: 'optics-silicon-photonics', track: 'optics', rank: 2,
    title: 'Silicon photonics: plumbing for light',
    summary: 'See how waveguides, modulators and detectors are built in a silicon fab, and why the laser still comes from elsewhere.',
    sections: [
      ['Waveguides are wires for photons', 'Silicon photonics etches channels called waveguides into a silicon layer on oxide. Light stays trapped in the high-index silicon core and follows bends, splitters and crossings laid out like a circuit. Because the process resembles CMOS manufacturing, a photonic chip can integrate modulators, filters and germanium photodetectors on one die, made on 200 or 300 millimeter wafers. The payoff is integration: many optical functions aligned by lithography instead of by hand.'],
      ['Modulators: Mach-Zehnder and ring', 'A Mach-Zehnder modulator splits light into two arms, shifts the phase in one arm with voltage, and recombines them so the waves add or cancel. It is large but stable and broadband. A microring modulator is a tiny loop coupled to a waveguide; voltage shifts its resonant color, switching light in and out of the ring. Rings are compact and efficient but sensitive to temperature, so they need control loops. Both convert an electrical signal into a change in light.'],
      ['The missing laser', 'Silicon is an indirect-bandgap material, which makes it a poor light emitter. Silicon photonics chips therefore import light from a III-V laser, either bonded onto the chip, attached beside it, or supplied by an external laser module through fiber. That dependency shapes the whole supply chain: whoever controls good lasers controls a bottleneck input to every silicon photonics design. Integration moved the modulator and detector into the fab. The light source stayed outside.'],
    ],
    terms: [
      ['Waveguide', 'An etched channel that confines and routes light on a chip.'],
      ['Mach-Zehnder modulator', 'A modulator that splits light into two arms and recombines them with a controlled phase shift.'],
      ['Microring modulator', 'A small resonant loop whose color shifts with voltage to switch light.'],
      ['Photodetector', 'A device, often germanium on silicon, that converts light back into current.'],
    ],
    sources: [
      ['Cisco · Silicon photonics in optics', 'https://www.cisco.com/c/en/us/products/collateral/interfaces-modules/transceiver-modules/silicon-photonics-wp.html'],
      ['Nature Photonics · Research journal', 'https://www.nature.com/nphoton/'],
      ['Ayar Labs · Optical interconnect', 'https://ayarlabs.com/'],
    ],
    quiz: [
      ['Why do silicon photonics chips need an external or bonded laser?', 'Silicon has an indirect bandgap and emits light poorly.', 'Waveguides block light from on-chip sources.', 'CMOS fabs forbid electrical contacts on photonic dies.', 'The modulator and detector integrate well in silicon. Efficient light emission still comes from III-V materials.'],
      ['How does a Mach-Zehnder modulator encode data?', 'It shifts phase in one arm so recombined waves add or cancel.', 'It heats the fiber until the glass changes color.', 'It switches the laser current on and off.', 'Interference between the two arms turns a phase shift into an intensity change.'],
      ['What is the main practical drawback of microring modulators?', 'Their resonance drifts with temperature, so they need control loops.', 'They only work at 850 nanometers.', 'They cannot be made with lithography.', 'Rings are compact and efficient, but holding resonance takes active tuning.'],
    ],
  },
  {
    id: 'optics-transceiver-generations', track: 'optics', rank: 3,
    title: '400G, 800G, 1.6T: reading a transceiver',
    summary: 'Decode module generations by lane count and lane speed, and see what actually changes between them.',
    sections: [
      ['Multiply lanes by lane speed', 'A transceiver generation is mostly arithmetic. A 400 gigabit module might run four lanes at 100 gigabits each. An 800 gigabit module commonly runs eight lanes at 100, or four at 200. A 1.6 terabit module runs eight lanes at 200. The electrical side mirrors this: the switch chip speaks the same lane speeds over copper traces to the module cage. When someone says a generation doubled, ask which factor doubled, because lanes and lane speed have very different costs.'],
      ['PAM4 packs two bits per symbol', 'Early links sent one bit per symbol with two light levels. PAM4 uses four levels, carrying two bits per symbol, so a 100 gigabit lane runs at about 53 gigabaud instead of 106. The trade is noise margin: four levels squeezed into the same range sit closer together, so the receiver needs better signal processing and error correction. PAM4 is why modern modules contain serious DSP silicon instead of simple amplifier chips.'],
      ['Form factors set the envelope', 'Modules plug into cages with standard shapes such as QSFP-DD and OSFP, which fix size, power and connector layout. OSFP gives more room and cooling for 800 gigabit and 1.6 terabit parts. Power per module rises with speed, so a switch faceplate becomes a thermal design problem: dozens of modules each drawing tens of watts. The generation race is therefore also a packaging race, fought over watts per gigabit and ports per rack unit.'],
    ],
    terms: [
      ['Lane', 'One serial channel within a link, with its own rated speed.'],
      ['PAM4', 'Four-level pulse amplitude modulation carrying two bits per symbol.'],
      ['Baud', 'Symbols per second, distinct from bits per second when symbols carry multiple bits.'],
      ['OSFP', 'A pluggable module form factor with room for high-power optics.'],
    ],
    sources: [
      ['Broadcom · Optical transceivers and DSPs', 'https://www.broadcom.com/'],
      ['Marvell · Optical DSPs', 'https://www.marvell.com/products/pam-dsp.html'],
      ['Ethernet Alliance · Ethernet roadmap', 'https://ethernetalliance.org/'],
    ],
    quiz: [
      ['A 1.6 Tb/s module uses eight lanes. What speed does each lane run?', '200 Gb/s', '100 Gb/s', '400 Gb/s', 'Divide 1,600 Gb/s by eight lanes. Each lane carries 200 Gb/s.'],
      ['Why does PAM4 need stronger error correction than two-level signaling?', 'Four levels sit closer together, leaving less noise margin.', 'PAM4 symbols travel slower through fiber.', 'PAM4 uses colors that glass absorbs.', 'Two bits per symbol halves the baud rate but quarters the spacing between levels.'],
      ['A switch has 64 ports of 800 Gb/s optics. What is its total optical bandwidth in one direction?', '51.2 Tb/s', '12.8 Tb/s', '6.4 Tb/s', 'Multiply 64 by 800 Gb/s to get 51,200 Gb/s, or 51.2 Tb/s.'],
    ],
  },
  {
    id: 'optics-dsp-and-fec', track: 'optics', rank: 3,
    title: 'The DSP inside the module',
    summary: 'Follow a PAM4 signal through equalization and forward error correction, and weigh removing the DSP entirely.',
    sections: [
      ['Recovering a smeared signal', 'By the time a 100 gigabit PAM4 lane crosses a circuit board, a connector and a fiber, its four levels have blurred together. A digital signal processor, or DSP, samples the incoming waveform and runs equalization algorithms that undo the blurring, compensating for loss that varies with frequency. On transmit, the DSP pre-shapes the signal so it arrives cleaner. This is the same mathematics used in high-speed copper links, moved inside the optical module.'],
      ['FEC trades overhead for reach', 'Forward error correction, or FEC, adds redundant bits so the receiver can fix errors without retransmission. Ethernet links use Reed-Solomon codes that can correct a burst of symbol errors, turning a raw error rate near one in ten thousand into a delivered rate below one in a trillion. The cost is overhead bandwidth, processing delay and power. Stronger FEC buys reach and cheaper optics. Weaker FEC saves power when the channel is already clean.'],
      ['LPO asks whether the DSP can leave', 'Linear-drive pluggable optics, or LPO, removes the DSP from the module and lets the switch chip drive the optics directly, relying on the switch SerDes for equalization. Removing the DSP can cut module power substantially. The catch is margin: the electrical channel from switch to module must be short and clean, and interoperability testing gets harder because the module no longer cleans up after itself. LPO is a bet that the host chip got good enough to absorb the module job.'],
    ],
    terms: [
      ['DSP', 'Digital signal processor that equalizes and recovers high-speed signals.'],
      ['Equalization', 'Filtering that compensates for frequency-dependent signal loss.'],
      ['FEC', 'Forward error correction, redundant bits that let the receiver fix errors.'],
      ['LPO', 'Linear-drive pluggable optics, modules without a DSP, driven by the host chip.'],
    ],
    sources: [
      ['Marvell · Optical DSPs', 'https://www.marvell.com/products/pam-dsp.html'],
      ['Broadcom · DSP and SerDes products', 'https://www.broadcom.com/'],
      ['OIF · Common electrical interfaces', 'https://www.oiforum.com/'],
    ],
    quiz: [
      ['What does equalization in a module DSP actually do?', 'It compensates for frequency-dependent loss that blurred the signal levels.', 'It increases the laser output power.', 'It converts wavelengths between colors.', 'The channel smears the waveform unevenly across frequencies. Equalization reverses that distortion.'],
      ['What does stronger FEC buy, and what does it cost?', 'It buys reach and cheaper optics, at the cost of overhead, delay and power.', 'It buys lower latency at the cost of more fiber.', 'It buys more wavelengths at the cost of laser lifetime.', 'Redundant bits correct errors, so worse channels become usable. The redundancy is not free.'],
      ['What is the central bet behind LPO modules?', 'The switch chip SerDes can drive the optics cleanly without a module DSP.', 'Fiber loss will fall enough to remove receivers.', 'PAM4 will be replaced by two-level signaling.', 'LPO deletes the module DSP and moves its work into the host, saving module power.'],
    ],
  },
  {
    id: 'optics-co-packaged-optics', track: 'optics', rank: 4,
    title: 'Co-packaged optics moves the shoreline',
    summary: 'Put the optics next to the switch chip, count the shoreline it frees, and price the serviceability it costs.',
    sections: [
      ['The shoreline problem', 'A switch chip talks to its front-panel modules over copper traces on a circuit board. At 200 gigabit lane speeds, those traces lose so much signal that reach across the board becomes a design constraint. The chip edge where signals escape, called the shoreline, also limits how many lanes fit. Co-packaged optics, or CPO, moves the optical engines onto the switch package itself, millimeters from the silicon. Electrical lanes become short and clean, and fiber leaves directly from the package.'],
      ['What CPO saves', 'Shorter electrical paths mean less equalization and lower power per bit, and the module DSP can shrink or disappear. CPO also packs more bandwidth around one chip than a faceplate of pluggable cages allows, which matters as switch capacity climbs past 100 terabits. NVIDIA and Broadcom have both shipped CPO switch systems aimed at AI scale-out networks, where thousands of links make watts per bit a first-order cost.'],
      ['What CPO risks', 'A pluggable module that fails gets swapped in minutes. A failed optical engine inside a co-packaged switch can mean replacing the whole switch, so reliability requirements jump. Lasers are the most failure-prone part, which is why many CPO designs keep lasers in separate replaceable external laser source modules and feed light in by fiber. CPO trades field serviceability for power and density, and the trade only pays at large scale with proven yields.'],
    ],
    terms: [
      ['CPO', 'Co-packaged optics, optical engines mounted on the same package as the switch chip.'],
      ['Shoreline', 'The chip edge available for high-speed signal escape.'],
      ['Optical engine', 'The photonic chip and electronics that convert between electrical lanes and fiber.'],
      ['External laser source', 'A replaceable module that supplies laser light to CPO engines by fiber.'],
    ],
    sources: [
      ['NVIDIA · Networking and CPO switches', 'https://www.nvidia.com/en-us/networking/'],
      ['Broadcom · Co-packaged optics', 'https://www.broadcom.com/'],
      ['Ayar Labs · Co-packaged optical interconnect', 'https://ayarlabs.com/'],
    ],
    quiz: [
      ['Which problem does co-packaged optics primarily solve?', 'Long, lossy electrical traces and limited shoreline between switch chip and modules.', 'Fiber attenuation over kilometer distances.', 'Laser wavelength drift with temperature.', 'Moving optics onto the package shortens electrical lanes and frees bandwidth density.'],
      ['Why do many CPO designs keep lasers in external replaceable modules?', 'Lasers fail most often, and a pluggable laser is far cheaper to swap than a switch.', 'Lasers cannot emit light near silicon.', 'External lasers need no electrical power.', 'Serviceability drives the choice. The fragile part stays field-replaceable.'],
      ['A CPO link saves 5 picojoules per bit versus pluggables at 800 Gb/s. How much power is saved per link?', '4 watts', '0.4 watts', '40 watts', 'Multiply 5 trillionths of a joule by 800 billion bits per second to get 4 watts.'],
    ],
  },
  {
    id: 'optics-optical-circuit-switching', track: 'optics', rank: 4,
    title: 'Optical circuit switching and topology',
    summary: 'Steer light with mirrors instead of packets, and decide which traffic patterns reward a reconfigurable fabric.',
    sections: [
      ['Switch the path, not the packet', 'A packet switch reads headers and forwards each packet, converting light to electricity and back at every hop. An optical circuit switch, or OCS, connects an input fiber to an output fiber and leaves the connection in place. MEMS mirrors or similar elements steer the beam, so data crosses as light with no conversion, no buffering and almost no added delay. The cost is flexibility: changing a connection takes milliseconds, an eternity next to packet timescales.'],
      ['Why AI traffic fits circuits', 'Training jobs exchange huge, predictable flows between fixed groups of GPUs, such as gradient synchronization steps that repeat every iteration. Predictable bulk traffic can hold a circuit busy long enough to amortize the setup time. Google has used optical circuit switches in its TPU data centers for years to rewire pods around failures and shifting job shapes. The controller, not the switch, holds the intelligence: it must predict demand and schedule reconfigurations.'],
      ['Scale-up versus scale-out', 'Inside a rack or a small pod, GPUs want memory-like bandwidth and tiny latency, a domain called scale-up where copper and proprietary links dominate. Between pods, scale-out networking tolerates more delay and is where Ethernet optics and OCS compete. Extending optics into scale-up is the industry frontier, because it would let the fast domain grow beyond one rack. OCS matters there as the reconfigurable layer that makes a large optical domain practical.'],
    ],
    terms: [
      ['OCS', 'Optical circuit switch, a device that connects fibers for an interval without packet processing.'],
      ['MEMS mirror', 'A tiny movable mirror that steers a light beam between fibers.'],
      ['Scale-up', 'The high-bandwidth, low-latency domain linking accelerators closely together.'],
      ['Scale-out', 'The network linking racks and pods of accelerators across a data center.'],
    ],
    sources: [
      ['Lumentum · Optical circuit switches', 'https://www.lumentum.com/en/products/300x300-optical-circuit-switch-ocs'],
      ['Coherent · Optical switching', 'https://www.coherent.com/'],
      ['Nature · Research articles', 'https://www.nature.com/'],
    ],
    quiz: [
      ['What does an optical circuit switch avoid that a packet switch does at every hop?', 'Converting light to electricity to read headers and forward packets.', 'Using fiber between racks.', 'Needing a controller to make decisions.', 'The OCS steers light directly. Intelligence moves to the controller that schedules circuits.'],
      ['Which traffic pattern best suits circuit switching?', 'Large, predictable, repeating flows between fixed GPU groups.', 'Tiny random requests to changing destinations.', 'Traffic that must be inspected packet by packet.', 'Bulk flows hold a circuit busy long enough to repay millisecond setup times.'],
      ['A circuit takes 10 ms to set up and then carries data for 90 ms. What fraction of the cycle is useful?', '90%', '80%', '99%', 'Useful time is 90 of 100 milliseconds total, so utilization is 90 percent.'],
    ],
  },
  {
    id: 'optics-supply-chain', track: 'optics', rank: 5,
    title: 'Indium phosphide and the optics supply chain',
    summary: 'Trace a transceiver back to epitaxy wafers and map where capacity, yield and pricing power actually sit.',
    sections: [
      ['Start with the wafer', 'EMLs and CW lasers are built on indium phosphide, a III-V compound semiconductor. Growing the laser layers, called epitaxy, happens on wafers far smaller than silicon wafers, often 3 or 4 inches, in reactors that take hours per run. Every 800 gigabit or 1.6 terabit module needs multiple laser dies, so laser wafer capacity translates directly into module supply. When AI demand surged, indium phosphide epitaxy became a named bottleneck, and laser makers with owned capacity gained pricing power.'],
      ['The stack of suppliers', 'The chain layers like this: epitaxy and laser dies at the bottom, then modulator and detector chips, DSPs from firms such as Marvell and Broadcom, and module assemblers such as Coherent, Lumentum and a set of Chinese manufacturers who integrate everything into a pluggable. Hyperscalers increasingly buy at several layers at once, specifying DSPs and lasers directly. Value concentrates where supply is scarcest and qualification is slowest, which lately means lasers and leading-edge DSPs, not final assembly.'],
      ['Yield and qualification set the pace', 'A laser die must hit wavelength, power and reliability targets, and modules must pass customer qualification that can take quarters. That makes supply respond slowly: adding epitaxy reactors helps, but each new line still needs process tuning and customer approval before volume ships. For an investor or a buyer, the useful questions are who owns epitaxy capacity, what share of dies pass test, and how many customers have qualified each part. Headline capacity announcements answer none of those.'],
    ],
    terms: [
      ['Indium phosphide', 'A III-V compound semiconductor used for telecom and datacom lasers.'],
      ['Epitaxy', 'Growing crystalline semiconductor layers on a wafer with controlled composition.'],
      ['III-V materials', 'Compound semiconductors from columns III and V, such as InP and GaAs, that emit light efficiently.'],
      ['Qualification', 'Customer testing and approval required before a part ships in volume.'],
    ],
    sources: [
      ['Lumentum · Company and products', 'https://www.lumentum.com/'],
      ['Coherent · Company and products', 'https://www.coherent.com/'],
      ['Celestial AI · Photonic interconnect', 'https://www.celestial.ai/'],
    ],
    quiz: [
      ['Why did indium phosphide epitaxy become a bottleneck for AI optics?', 'Every high-speed module needs multiple laser dies, and InP wafer capacity is small and slow to expand.', 'InP is used to make the switch chips themselves.', 'Epitaxy reactors are banned from data center regions.', 'Laser dies per module multiply demand against a small-wafer, slow-cycle supply base.'],
      ['Where does value concentrate in the optics supply chain during a shortage?', 'Where supply is scarcest and qualification slowest, such as lasers and leading DSPs.', 'In final module assembly, which is hardest to scale.', 'In the fiber itself, which has few suppliers.', 'Scarcity plus slow qualification creates pricing power. Assembly is comparatively contestable.'],
      ['A module needs 8 laser dies and epitaxy yields 1,000 good dies per wafer. How many modules does one wafer support?', '125 modules', '1,000 modules', '8,000 modules', 'Divide 1,000 good dies by 8 dies per module to get 125 modules.'],
    ],
  },
  {
    id: 'optics-roadmap-economics', track: 'optics', rank: 5,
    title: 'Cost per bit and the optics roadmap',
    summary: 'Judge each generation by dollars and watts per gigabit, and find where copper still beats light.',
    sections: [
      ['The two ratios that matter', 'Buyers compare optics on cost per gigabit and watts per gigabit. Each generation, from 400 to 800 to 1.6 terabit, aims to cut both ratios even as module prices rise, because one faster module replaces two slower ones and halves switch ports and fiber runs. When a generation fails to cut the ratios, adoption stalls regardless of headline speed. Track the ratios, not the terabit number, to see whether a roadmap is real.'],
      ['Where copper still wins', 'Inside a rack, copper cables and backplanes remain cheaper and lower power than optics, which is why scale-up domains are built on copper today. The crossover distance shrinks as lane speeds rise, because copper loss grows with frequency. At 200 gigabit lanes, passive copper reach is measured in a meter or two. Every doubling of lane speed therefore hands more of the data center to optics, unless active copper cables with retimers defend the territory at acceptable power.'],
      ['What comes after 1.6T', 'Roadmaps point to 3.2 terabit modules using 400 gigabit lanes, denser co-packaged optics, and optical links inside the scale-up domain. Each step stresses the same constraints: laser supply, DSP process nodes, thermal density and test capacity. A sober forecast separates demonstrated parts from roadmap slides, and asks which constraint binds first. In optics the binding constraint has repeatedly been manufacturing, epitaxy and assembly yield, rather than whether the physics works.'],
    ],
    terms: [
      ['Cost per gigabit', 'Module or link price divided by its bandwidth, the buyer comparison metric.'],
      ['Watts per gigabit', 'Power divided by bandwidth, the efficiency comparison metric.'],
      ['Active copper cable', 'A copper cable with retimer chips in its connectors to extend reach.'],
      ['Crossover distance', 'The reach beyond which optics beats copper on cost or power.'],
    ],
    sources: [
      ['Ethernet Alliance · Roadmap', 'https://ethernetalliance.org/'],
      ['Lightmatter · Photonic interconnect', 'https://lightmatter.co/'],
      ['OIF · Optical internetworking standards', 'https://www.oiforum.com/'],
    ],
    quiz: [
      ['A 1.6 Tb/s module costs 1.6 times an 800 Gb/s module. What happened to cost per gigabit?', 'It fell by 20 percent.', 'It rose by 60 percent.', 'It stayed exactly the same.', 'Bandwidth doubled while price rose 1.6 times, so cost per gigabit is 1.6 divided by 2, or 0.8 of before.'],
      ['Why does rising lane speed hand more distance to optics?', 'Copper loss grows with frequency, so passive copper reach shrinks.', 'Fiber becomes cheaper at higher speeds.', 'Lasers get faster as lanes speed up.', 'Higher lane rates shorten copper reach, moving the crossover point closer to the chip.'],
      ['Which constraint has most often bound optics roadmaps in practice?', 'Manufacturing, such as epitaxy capacity and assembly yield.', 'The speed of light in glass.', 'A shortage of switch ports.', 'The physics usually works first. Supplying qualified parts at volume is the slower problem.'],
    ],
  },
]
