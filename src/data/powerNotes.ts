export const powerNotes:Record<string,[string,string,string,string]>={
  'power-rack-density':[
    'Picture a wardrobe that uses as much electricity as a hundred houses and turns nearly all of it into heat. Nothing about the room around it was designed for that. The floor, the cables and the air conditioning were sized for a rack that sipped power by comparison. Density is the whole story: the same total power spread across a building is routine, while the same power in one cabinet is an engineering project.',
    'Suppose a company leases a data hall with plenty of empty racks and a healthy grid connection, then discovers each rack position can only feed and cool 15 kilowatts. The AI systems it bought need 120. The lease, the floor space and the headline megawatts were all real, yet none of them could be used. Checking kilowatts per rack before signing is the difference between capacity on paper and capacity that runs.',
    'A bigger rack power number does not mean the building uses more energy overall. It means the power is concentrated. A campus of modest racks and a campus of dense racks can draw the same megawatts while needing completely different electrical and cooling designs.',
    'inside-a-server',
  ],
  'power-flat-load':[
    'Think of a garden hose. Megawatts are how wide you have opened the tap; megawatt-hours are how much water lands in the bucket. A data center opens the tap almost fully and leaves it there all year. Most other customers open and close theirs with the time of day and the weather, which lets the grid share capacity between customers whose peaks arrive at different hours.',
    'A utility planner looking at a new 500-megawatt campus cannot average it away. It will be drawing near full power during the hottest evening of the year, exactly when every air conditioner in the region is also running. That is why these projects trigger new plants and transmission lines rather than simply filling spare capacity, and why the negotiation is about firm capacity, not just an electricity price.',
    'High load factor sounds purely virtuous, and it does spread fixed costs over more energy. It does not reduce the capacity the grid must build, because the load is present at the system peak. Flat and cheap to serve are different claims.',
    'trace-ai-demand',
  ],
  'power-interconnection':[
    'Imagine adding a factory to a small town water system. Before anyone connects a pipe, engineers check whether pressure holds for everyone else on the hottest day, and the factory may have to pay for a bigger main. Grid interconnection is that check at enormous scale, except the shared pipes are transmission lines and the pressure is voltage and stability across a whole region.',
    'Two developers can announce identical campuses and be years apart in reality. One holds a signed interconnection agreement with upgrades funded; the other holds land and a press release. When reading project announcements, the power paperwork is the schedule. Buildings are fast, transformers and studies are slow, and the gap between them is where timelines quietly die.',
    'The famous interconnection queue is mostly generators waiting to inject power. A data center waiting for load service faces a related but different process. Headlines that merge the two queues overstate some delays and hide the real ones, like equipment lead times.',
    'supply-commitments',
  ],
  'power-generation-mix':[
    'A solar farm rated at 100 megawatts is like a shop that can serve 100 customers at noon and none at midnight. Its average service across the year is what a round-the-clock customer can plan on, roughly a quarter of the sign over the door. Capacity factor is the honest conversion between the sign and the average, and it differs so much by technology that nameplate comparisons mislead.',
    'Consider a campus that signs a solar contract equal to its annual consumption and announces it runs on renewable energy. At noon it may export surplus solar while at night it draws whatever the grid dispatches, often gas. The contract still funds real clean generation, but the hour-by-hour claim is different, and sophisticated buyers now negotiate for hourly matching and firm clean power instead.',
    'Batteries do not generate energy. A four-hour battery paired with solar moves midday energy into the evening; it cannot cover a calm, cloudy week. Storage duration, not just storage megawatts, decides which gaps it can close.',
    'ai-supply-chain',
  ],
  'power-delivery-chain':[
    'Follow a dollar of electricity from the transmission line to a GPU and watch small tolls at every bridge. The substation takes a cut, the UPS takes a cut, the rack power supply and the final voltage converters take cuts. Each toll looks trivial alone. Multiplied across five stages and a hundred megawatts, the tolls add up to a small power plant worth of heat that someone pays for and someone must cool.',
    'Redundancy is where uptime and efficiency argue. A 2N design duplicates every path so any failure is invisible to the servers, but both paths then run half loaded, where converters are less efficient, and half the installed capacity sits stranded by design. Operators choose where on that spectrum each workload sits; a training cluster that can checkpoint and restart may accept less redundancy than a payment system.',
    'The UPS battery is not a backup power plant. It is a bridge measured in minutes, long enough for generators to start. Sizing batteries for hours of runtime is a different, much more expensive decision that most campuses deliberately do not make.',
    'packaging-bottleneck',
  ],
  'power-800v-dc':[
    'Pushing water through a narrow hose at high pressure takes less hose than moving the same flow slowly through a fat pipe. Electricity works the same way: raise the voltage and the same power needs less current, so conductors shrink and resistive heating falls with the square of that current. At 48 volts a megawatt rack is a copper sculpture. At 800 volts it is merely a serious cable.',
    'The transition is an ecosystem problem, not a physics debate. Connectors, breakers, arc protection, technician training and spare parts all have to exist at 800 volts DC before operators trust it next to a hundred million dollars of GPUs. That is why announcements pair chip vendors with electrical equipment makers: the rack and its power plant now have to be designed together.',
    'Higher voltage does not make the chips themselves run at 800 volts. GPU cores still run near one volt. The 800-volt bus only changes how power travels the last meters before final conversion steps it down.',
    'wiring-the-die',
  ],
  'power-liquid-cooling':[
    'Air cooling a dense rack is like cooling a bonfire by waving a fan at it from across the room. Liquid cooling puts a metal plate directly on the fire and carries the heat away in a pipe. Because a liter of liquid holds thousands of times more heat than a liter of air, modest flow rates do work that hurricane airflow cannot.',
    'A retrofit decision shows the stakes. An operator with air-cooled halls can add rear-door coils, rebuild rows for direct-to-chip cooling with CDUs and manifolds, or skip the building and build new. Each step captures more heat in liquid and strands different parts of the old investment. The cooling choice made for one GPU generation quietly constrains the next two.',
    'Liquid cooling does not make heat disappear, and it does not remove the need for air handling. Memory, network cards and power supplies still warm the room, and every watt captured by liquid must still be rejected outdoors by towers or dry coolers.',
    'power-and-cooling',
  ],
  'power-immersion':[
    'Single-phase immersion is a server taking a bath in insulating oil, with the bath slowly circulating through a cooler. Two-phase immersion is stranger: the fluid boils directly on the chips like water in a kettle, and the steam condenses on a cold coil overhead and rains back. Boiling is a superb way to move heat, which is why the approach keeps returning whenever densities climb.',
    'Ask a technician which system they want at 3 a.m. when a server fails. Swapping an air-cooled unit takes minutes. Lifting a dripping server from a tank, draining it and cleaning connectors takes longer and needs different spares and training. That operational tax, paid on every repair for years, is why immersion wins in specific high-density niches rather than everywhere its thermals shine.',
    'Dielectric fluid is not water and the servers are not being shorted out. The fluid is chosen precisely because it does not conduct electricity. The real concerns are cost, material compatibility, fluid loss and environmental rules, not electrocution of the hardware.',
    'nanosheet-gates',
  ],
  'power-pue-wue':[
    'PUE is like judging a delivery company by the ratio of total fuel to fuel burned while carrying packages. A ratio near one is efficient, but it says nothing about whether the trucks drove anywhere useful, and it improves if you simply carry more packages on longer routes. Ratios hide absolutes, which is why honest reporting pairs PUE with total energy and work delivered.',
    'Two sites can both claim PUE of 1.15 and be very different neighbors. One evaporates large amounts of water in a dry county; the other burns extra fan energy on a carbon-heavy grid. Local water stress and local grid mix decide which trade is responsible. A single global efficiency target, applied blindly, can push every site toward the wrong local answer.',
    'A lower PUE does not guarantee lower electricity use or lower emissions. If IT load grows faster than overhead, PUE improves while total consumption and carbon rise. Always ask for the absolute numbers behind the ratio.',
    'economics-of-inference',
  ],
  'power-siting-economics':[
    'A data center site is really a bundle of permissions and capacities: megawatts with a delivery date, water, fiber, zoning and a community that will tolerate the building. The land itself is often the cheapest part. That is why two fields a mile apart can differ in value by an order of magnitude; one holds a signed power agreement and the other holds a hope.',
    'Follow a single announcement through the money. The landowner with powered land captures a premium. The utility builds substations into its rate base and earns a regulated return for decades. Equipment makers book multi-year orders for switchgear and cooling. The developer captures whatever is left after power prices and construction costs. Knowing who holds each bottleneck tells you where the profit and the risk actually sit.',
    'Cheap electricity is not the same as a cheap site. A low energy price with a seven-year interconnection wait, heavy demand charges or expensive water can lose to pricier power available now. Time-to-power is a price, even when it never appears on the tariff sheet.',
    'cloud-break-even',
  ],
}
