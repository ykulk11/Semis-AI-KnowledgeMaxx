import type {Lesson} from '../types'

/**
 * Power & Cooling — "Dynamo Yards" (see src/districts.ts).
 * Palette: neon #d8ff4d / light #efff9e on deep #232b0d.
 * Landmark: The Cooling Twins, hyperboloid towers with steam plumes
 * and a volt-yellow ring light.
 * Arc: rack power density, the grid and generation mix, the delivery
 * chain from substation to chip, liquid cooling, then the economics
 * and efficiency metrics that decide where campuses get built.
 */
export const power:Lesson[]=[
  {
    id:'power-rack-density',track:'power',rank:1,
    title:'Why one AI rack draws like a street of houses',
    summary:'Add up the watts in a rack of GPUs and see why power, not floor space, now sizes the building.',
    sections:[
      ['Start with the old rack','A traditional enterprise rack holds servers that each draw a few hundred watts. A full rack might use 5 to 10 kilowatts, and the practical limits were the breaker feeding it and the air that could carry its heat away. Data centers were planned in square feet and rack counts. Power was a utility bill, not the product. That mental model breaks as soon as the rack fills with accelerators instead of general-purpose servers.'],
      ['Add up an AI rack','A modern data-center GPU draws roughly 700 watts to well over 1,000 watts by itself, before its host CPU, memory and network cards. Rack-scale designs wire dozens of GPUs into one system: 72 GPUs at about a kilowatt each is already 72 kilowatts of GPU draw alone. With CPUs, networking and conversion losses, such a rack lands near 120 kilowatts, and vendors now design toward several hundred kilowatts, even megawatt-class racks. A typical home averages a little over 1 kilowatt across the year, so one AI rack draws like a street of about a hundred houses, concentrated in a cabinet the size of a wardrobe.'],
      ['Density moves the bottleneck','Total megawatts decide how much power a campus must buy, but kilowatts per rack decide whether the building can deliver it. Busways, breakers, floor loading and cooling all have to reach one small footprint. A hall built for 10-kilowatt racks can have empty floor space and spare grid capacity yet still be unable to host a single 120-kilowatt rack. That is stranded capacity: one input runs out and the rest stops counting. Nearly every later lesson in this district, from 800-volt distribution to liquid cooling, exists because density rose faster than the building around it.'],
    ],
    terms:[
      ['Rack density','Power draw per rack, usually stated in kilowatts per rack.'],
      ['IT load','Power consumed by computing, storage and networking equipment, excluding facility overhead.'],
      ['TDP','Thermal design power: the heat a cooling system is designed to remove from a chip or system.'],
      ['Stranded capacity','Usable-looking capacity that cannot be used because a different input, such as cooling, ran out first.'],
    ],
    sources:[
      ['NVIDIA · Data center platforms','https://www.nvidia.com/en-us/data-center/'],
      ['Vertiv · Data center infrastructure','https://www.vertiv.com/en-us/'],
    ],
    quiz:[
      ['A home averages 1.2 kW over the year. Roughly how many homes match one 120 kW AI rack?','About 100 homes','About 12 homes','About 1,000 homes','Divide 120 kW by 1.2 kW per home. The rack concentrates a street of houses into one cabinet.'],
      ['A hall has 50 racks at 100 kW each. What is its IT load?','5 MW','500 kW','50 MW','50 times 100 kW is 5,000 kW, which is 5 MW. Watch the unit step from kilowatts to megawatts.'],
      ['A building has spare floor space and spare grid capacity but cannot host a new AI rack. What most likely ran out?','Power delivery or cooling at that rack position','Square footage','Internet addresses','Density limits are local. Busways, breakers and cooling must reach one small footprint, not just the building.'],
    ],
  },
  {
    id:'power-flat-load',track:'power',rank:1,
    title:'A data center is a load that never sleeps',
    summary:'Separate megawatts from megawatt-hours and see why a flat, round-the-clock load changes what the grid must build.',
    sections:[
      ['Capacity is a rate, energy is a total','A megawatt measures how fast electricity is being used right now. A megawatt-hour measures how much was used over time. A 100-megawatt campus running flat out for a year consumes 100 times 8,760 hours, or 876,000 megawatt-hours. Confusing the two is the most common error in power headlines: a plant or campus quoted in megawatts says nothing about annual energy until you know how many hours it actually runs.'],
      ['Flat is the unusual part','Homes peak on hot evenings, offices peak mid-morning, factories follow shifts. A training cluster runs its GPUs around the clock, so a data center load factor, its average draw divided by its peak draw, can sit above 80 or 90 percent. High load factor spreads the fixed cost of wires and plants over many kilowatt-hours, which utilities like. The catch is that the load is also there at the system peak, the single hardest hour of the year, so the grid must hold firm capacity for it in every hour, including the worst one.'],
      ['Three grids have to say yes','Electricity reaches a campus through generation, long-distance transmission and local distribution, and each layer must be sized for the new load. A 500-megawatt campus rivals a medium city or a large industrial plant, arriving in a few years instead of growing over decades. There is a subtler problem too: thousands of GPUs starting and stopping a training step together can swing load quickly, and grid equipment prefers slow, predictable ramps. Size, speed and flatness together are why utilities treat these requests differently from a new suburb.'],
    ],
    terms:[
      ['Megawatt (MW)','A rate of power use: one million watts at an instant.'],
      ['Megawatt-hour (MWh)','Energy: one megawatt sustained for one hour.'],
      ['Load factor','Average draw divided by peak draw over a period; near 100 percent means almost perfectly flat.'],
      ['Firm capacity','Generation and wires committed to be available when called, including at system peak.'],
    ],
    sources:[
      ['U.S. EIA · Electricity','https://www.eia.gov/electricity/'],
      ['U.S. Department of Energy','https://www.energy.gov/'],
    ],
    quiz:[
      ['A 200 MW campus runs at full load for 10 hours. How much energy does it use?','2,000 MWh','20 MWh','200 MWh','Energy is rate times time: 200 MW times 10 hours is 2,000 MWh.'],
      ['A facility peaks at 100 MW and averages 85 MW. What is its load factor?','85 percent','15 percent','118 percent','Load factor is average divided by peak, so 85 divided by 100. That is unusually flat for a large customer.'],
      ['Why does a flat load still force the grid to build firm capacity?','It is drawing power during the system peak hour too','Flat loads use no energy at night','Utilities only build for average demand','Capacity is planned for the hardest hour. A load that never sleeps is present in that hour at full size.'],
    ],
  },
  {
    id:'power-interconnection',track:'power',rank:2,
    title:'The queue between a data center and the grid',
    summary:'Follow an interconnection request through studies, network upgrades and multi-year waits, then weigh the workarounds.',
    sections:[
      ['Asking is a study, not a plug','Connecting hundreds of megawatts is not like adding a house to a street. The developer files an interconnection request and the utility or grid operator studies whether lines, transformers and protection equipment can carry the new load without overloading neighbors or destabilizing the system. Studies proceed in stages, from feasibility screening to detailed system-impact and facilities studies. If the answer is no, the project pays for network upgrades: reconductored lines, new substations, bigger transformers. Who pays for shared upgrades is often the real negotiation.'],
      ['Why it takes years','Two queues get conflated in headlines. Generators wait in an interconnection queue to inject power; large loads wait for service studies and construction. Both are backlogged. Studying one project changes the assumptions for the next, speculative requests clog the line, and the physical equipment has its own lead times: large power transformers and switchgear can take years to manufacture and deliver. A campus building can rise in eighteen months while the substation feeding it is still in a factory queue. Time-to-power, not construction speed, becomes the schedule.'],
      ['Workarounds trade speed for something','Developers route around the queue in a few ways. Co-locating beside an existing power plant, behind the meter, can skip some grid upgrades but ties the site to that plant. A phased ramp takes partial power early and grows as upgrades finish. Flexible load promises to curtail during grid emergencies in exchange for faster, cheaper connection. Bringing dedicated generation trades grid dependence for fuel, permits and plant operations. None is free: each swaps waiting time for cost, carbon, complexity or risk, which is why two identical campuses can have very different power strategies.'],
    ],
    terms:[
      ['Interconnection','The studied, contracted connection of a generator or large load to the grid.'],
      ['Network upgrade','Grid equipment built or enlarged so a new connection does not overload the system.'],
      ['Behind the meter','Generation or load on the customer side of the utility meter, partially bypassing the public grid.'],
      ['Curtailment','Deliberately reducing load or generation, often by contract during grid stress.'],
    ],
    sources:[
      ['U.S. EIA · Today in Energy','https://www.eia.gov/todayinenergy/'],
      ['IEEE','https://www.ieee.org/'],
    ],
    quiz:[
      ['Why does a large load need system-impact studies before connecting?','To check that lines and equipment can carry it without overloading the grid','To measure how fast its GPUs train models','To set the price of its servers','Hundreds of megawatts can overload shared equipment. The study finds which upgrades the connection requires.'],
      ['What does behind-the-meter generation mean for a campus?','Power is generated on the customer side of the utility meter','The meter is installed after the servers','The campus pays no electricity bill at all','The plant sits with the load, so less power has to cross the public grid to reach the servers.'],
      ['A developer accepts 100 MW now and grows to 400 MW as upgrades finish. What is this called?','A phased ramp','A load factor','A network upgrade','Taking partial power early trades full capacity for speed while the grid work catches up.'],
    ],
  },
  {
    id:'power-generation-mix',track:'power',rank:2,
    title:'Matching a flat load to a real generation mix',
    summary:'Use capacity factor to convert nameplate megawatts into average power, then test annual clean-energy claims hour by hour.',
    sections:[
      ['Nameplate is not average','A power plant is rated by its maximum output, but what matters to a flat load is average output. Capacity factor is actual energy divided by the energy the plant would make running flat out. Solar fleets average roughly a quarter of nameplate across a year, wind roughly a third, nuclear plants above 90 percent. So 100 megawatts of solar at a 25 percent capacity factor delivers about 25 megawatts on average, or 219,000 megawatt-hours a year. Comparing projects by nameplate alone overstates variable sources by three or four times.'],
      ['Firming a flat load','A campus drawing 100 megawatts at 3 a.m. in a calm, dark week needs something dispatchable: gas, nuclear, hydro, geothermal, or storage charged earlier. Batteries shift energy across hours but create none; a 100-megawatt, 400-megawatt-hour battery runs four hours at full output and then is empty. Pairing renewables with storage, overbuilding solar and wind and curtailing the surplus, or contracting firm clean power are different ways to close the same gap. Each has a cost curve, and the last few percent of hours are usually the most expensive to cover.'],
      ['Annual matching hides the hours','A company can buy renewable energy equal to its annual consumption through power purchase agreements and credits, yet still draw gas-fired power on a still night while exporting solar at noon. Annual matching balances the ledger; 24/7 carbon-free matching asks whether clean generation covered each hour. There is also the marginal question: when a new campus switches on, which plant actually ramps up to serve it? In many grids that is a gas plant, even if the grid average looks clean. Serious claims state which accounting they use.'],
    ],
    terms:[
      ['Capacity factor','Actual energy produced divided by the maximum possible over the same period.'],
      ['Dispatchable','Able to be turned up or down on instruction, unlike weather-driven generation.'],
      ['Power purchase agreement','A long-term contract to buy electricity from a specific project at agreed terms.'],
      ['24/7 carbon-free energy','Matching consumption with carbon-free generation in every hour, not just across a year.'],
    ],
    sources:[
      ['U.S. EIA · Energy Explained','https://www.eia.gov/energyexplained/'],
      ['U.S. Department of Energy · Energy efficiency and renewables','https://www.energy.gov/eere/'],
    ],
    quiz:[
      ['A 200 MW wind farm runs at a 35 percent capacity factor. What is its average output?','70 MW','200 MW','35 MW','Average output is nameplate times capacity factor: 200 times 0.35. Nameplate alone overstates it.'],
      ['A battery is rated 50 MW and 200 MWh. How long can it discharge at full power?','4 hours','0.25 hours','250 hours','Duration is energy divided by power: 200 MWh divided by 50 MW. Storage shifts energy, it does not create it.'],
      ['A campus buys solar energy equal to its annual use but draws grid power at night. Which claim is accurate?','It matches annually, not hour by hour','It runs on solar power at night','Its marginal emissions are zero','Annual matching balances totals. The night hours still come from whatever the grid dispatches then.'],
    ],
  },
  {
    id:'power-delivery-chain',track:'power',rank:3,
    title:'From substation to silicon: every conversion takes a cut',
    summary:'Trace power through transformers, UPS systems and rack supplies, and multiply the small losses at each stage.',
    sections:[
      ['High voltage does the traveling','Power arrives over transmission lines at tens or hundreds of kilovolts because loss in a wire grows with the square of current, and higher voltage delivers the same power at lower current. A campus substation steps that down to medium voltage, often in the 13 to 35 kilovolt range, for distribution across the site. Further transformers bring it to the few hundred volts that feed rows of racks. Each transformer is efficient, commonly 99 percent or better, but at hundreds of megawatts even one percent is megawatts of heat.'],
      ['UPS and redundancy buy time','Between the utility and the racks sit uninterruptible power supplies. A double-conversion UPS continuously rectifies AC to DC and inverts it back to AC, with batteries on the DC link. If utility power blips, the batteries carry the load instantly; if the outage lasts, diesel or gas generators start and take over within seconds to minutes. Redundancy is described as N+1, one spare unit beyond need, or 2N, two complete independent paths. Redundancy protects uptime but strands capacity and can hurt efficiency, because lightly loaded equipment converts less efficiently.'],
      ['The last meters are DC','Inside the rack, power supplies convert AC to DC, traditionally 48 volts or 12 volts, and point-of-load converters step that down again to the roughly one volt a GPU core runs at. Every stage keeps perhaps 95 to 98 percent of the energy. Losses multiply: five stages at 98 percent each leave 0.98 to the fifth power, about 90 percent, so a tenth of the power became heat before doing any computing. At 100 megawatts that is 10 megawatts of waste, which is why each conversion stage is an engineering and business battleground.'],
    ],
    terms:[
      ['Substation','Equipment that transforms voltage and switches circuits between transmission and local distribution.'],
      ['UPS','Uninterruptible power supply: batteries and converters that carry load through outages without a break.'],
      ['Busway','A prefabricated enclosed conductor run that distributes power along a row of racks.'],
      ['2N redundancy','Two complete, independent power paths, either of which can carry the full load.'],
    ],
    sources:[
      ['Eaton · Power management','https://www.eaton.com/'],
      ['Schneider Electric','https://www.schneider-electric.com/us/en/'],
    ],
    quiz:[
      ['Five conversion stages each keep 98 percent of the energy. About how much reaches the chip?','90 percent','98 percent','80 percent','Efficiencies multiply: 0.98 to the fifth power is about 0.90. Small cuts compound.'],
      ['Why is power transmitted at high voltage?','The same power needs less current, and wire loss grows with current squared','High voltage makes electrons move at light speed','Transformers only work above 100 kilovolts','Loss follows current squared times resistance. Raising voltage lowers current for the same delivered power.'],
      ['What is the UPS battery mainly for during a long outage?','Bridging the seconds until generators start and accept load','Running the campus for several days','Cooling the racks while servers are off','Batteries cover the gap instantly; generators provide the sustained backup energy.'],
    ],
  },
  {
    id:'power-800v-dc',track:'power',rank:3,
    title:'Why racks are moving to 800 volts DC',
    summary:'Run the current arithmetic at 48 volts and 800 volts, then weigh fewer conversions against harder DC protection.',
    sections:[
      ['Current is the problem','Power equals voltage times current, so delivering serious power at low voltage means enormous current. A 120-kilowatt rack fed at 48 volts needs 2,500 amps. That demands thick copper busbars, and resistive loss grows with current squared, so the distribution itself becomes a heater. Feed the same rack at 800 volts and the current falls to 150 amps. Scale to a megawatt rack and 48 volts would need over 20,000 amps, which is not a busbar so much as a copper wall. Raising voltage is how the industry buys current down.'],
      ['Fewer, bigger conversions','In the emerging 800-volt DC design, medium-voltage AC from the substation is converted once, centrally, into an 800-volt DC bus that runs to the racks. A solid-state transformer, built from fast wide-bandgap semiconductors such as silicon carbide and gallium nitride, can do that conversion in a compact unit. Inside the rack, DC-to-DC converters step 800 volts down toward chip voltages. Compared with AC distribution plus a power supply in every server, stages disappear, copper mass shrinks, and the conversion that remains can run at its efficient operating point.'],
      ['DC fights back','Alternating current crosses zero volts many times a second, which helps extinguish arcs when a switch opens. Direct current does not, so an 800-volt DC fault can sustain a damaging arc, and connectors, breakers and service procedures must be designed for it. Standards, trained technicians and a mixed fleet of old AC racks and new DC racks all slow the transition. The physics favors 800 volts clearly; the ecosystem of protection devices and safety practice is what has to catch up.'],
    ],
    terms:[
      ['Busbar','A rigid copper or aluminum conductor that carries large currents within equipment or a rack.'],
      ['Solid-state transformer','A power-electronic converter that changes voltage levels without a conventional iron-core transformer alone.'],
      ['Wide-bandgap semiconductor','Materials such as silicon carbide and gallium nitride that switch high voltages efficiently.'],
      ['Arc fault','A sustained electrical discharge through air that can damage equipment and endanger people.'],
    ],
    sources:[
      ['NVIDIA · Data center platforms','https://www.nvidia.com/en-us/data-center/'],
      ['Eaton · Power management','https://www.eaton.com/'],
      ['IEEE','https://www.ieee.org/'],
    ],
    quiz:[
      ['How much current does a 120 kW rack draw from an 800 V DC bus?','150 amps','2,500 amps','96,000 amps','Current is power divided by voltage: 120,000 watts divided by 800 volts. At 48 volts it would be 2,500 amps.'],
      ['If distribution current halves while resistance stays fixed, what happens to resistive loss?','It falls to one quarter','It halves','It stays the same','Loss follows current squared times resistance. Half the current means a quarter of the heating.'],
      ['Why is interrupting high-voltage DC harder than AC?','DC has no zero crossing to help extinguish an arc','DC current flows only through copper','AC cannot sustain arcs under any conditions','AC voltage passes through zero many times a second. A DC fault arc can keep burning until equipment forces it out.'],
    ],
  },
  {
    id:'power-liquid-cooling',track:'power',rank:4,
    title:'Air runs out, liquid takes the heat',
    summary:'Compare what air and liquid can carry, follow heat through cold plates and a CDU, and choose how the building rejects it.',
    sections:[
      ['Air is a weak coolant','Air has low density and low heat capacity, so moving serious heat with air means moving huge volumes of it, and fan power rises steeply with airflow. Careful hot-aisle and cold-aisle containment plus computer-room air handlers can serve racks in the range of a few tens of kilowatts. A 120-kilowatt rack is beyond practical air cooling. Liquid carries thousands of times more heat per unit volume than air, which is why the coolant moves into the rack instead of blowing harder at it.'],
      ['Cold plates and the CDU','In direct-to-chip cooling, metal cold plates sit on the GPUs and CPUs, and coolant flowing through fine channels inside the plate absorbs their heat. A coolant distribution unit, or CDU, pumps coolant around the rack loop and passes it through a heat exchanger into the separate facility water loop. Keeping the loops apart protects expensive IT from building water quality and pressure, and lets each side be serviced independently. Cold plates typically capture the large majority of rack heat; power supplies, network cards and memory still shed the rest into air, so liquid racks still need some air handling.'],
      ['The heat still has to leave','Liquid moves heat to the building edge; something must reject it outdoors. Dry coolers blow air over coils, use no water, but struggle on the hottest days and spend fan energy. Evaporative cooling towers reject heat very effectively by evaporating water, trading water consumption for lower energy use. Chillers add refrigeration when coolant must be colder than the weather allows. Running warmer coolant helps everywhere: more hours of free cooling without chillers, and waste heat warm enough to reuse in nearby buildings.'],
    ],
    terms:[
      ['Cold plate','A heat exchanger that conducts heat from a chip into a moving liquid.'],
      ['CDU','Coolant distribution unit: pumps and a heat exchanger linking the rack coolant loop to facility water.'],
      ['CRAH','Computer-room air handler: a fan-coil unit that cools and circulates room air.'],
      ['Free cooling','Rejecting heat to outdoor air or water without running refrigeration compressors.'],
    ],
    sources:[
      ['Vertiv · Data center infrastructure','https://www.vertiv.com/en-us/'],
      ['Schneider Electric','https://www.schneider-electric.com/us/en/'],
      ['U.S. Department of Energy','https://www.energy.gov/'],
    ],
    quiz:[
      ['A 160 kW rack sends 80 percent of its heat into liquid. How much must air still remove?','32 kW','128 kW','80 kW','The remaining fifth of 160 kW is 32 kW. Liquid cooling shrinks the air problem rather than deleting it.'],
      ['Why does a CDU keep the rack loop and facility loop separate?','So building water quality and pressure stay away from the IT equipment','To make the coolant boil at the chip','To convert AC power into DC power','The heat exchanger passes heat across while isolating chemistry, pressure and maintenance on each side.'],
      ['What is the core tradeoff of an evaporative cooling tower against a dry cooler?','Lower energy use in exchange for consuming water','Higher energy use and higher water use','It needs no outdoor space at all','Evaporation rejects heat efficiently but spends water. Dry coolers save water and pay in fan energy and hot-day limits.'],
    ],
  },
  {
    id:'power-immersion',track:'power',rank:4,
    title:'Dunking servers: immersion and the cooling frontier',
    summary:'Compare single-phase and two-phase immersion with rear-door heat exchangers, and price the operational costs.',
    sections:[
      ['Single-phase immersion','Instead of plates on chips, immersion cooling submerges the whole server in a dielectric fluid, an oil-like liquid that does not conduct electricity. Heat flows from every component into the fluid, which circulates to a heat exchanger. Fans disappear, temperatures even out, and nearly all rack heat enters the liquid. The tank, fluid and floor loading become the design problem: a rack of servers in oil is heavy, and every service visit means lifting a dripping machine out and letting it drain.'],
      ['Two-phase immersion','Two-phase systems use a fluid engineered to boil at a low temperature right at the chip surface. Boiling absorbs latent heat, a large amount of energy per gram, and the vapor condenses on a cooled coil above the tank and rains back down. That phase change moves heat extremely effectively and can support very high densities. The costs are literal and regulatory: engineered fluids are expensive, losses from an opened tank add up, and fluorinated fluids face growing environmental scrutiny, including PFAS concerns.'],
      ['Why the middle path often wins','Thermal performance alone rarely decides. Operators weigh serviceability, hardware warranty and material compatibility, retrofit cost and how often technicians touch machines. Rear-door heat exchangers are the common compromise: a liquid coil on the back of an otherwise air-cooled rack captures heat before it reaches the room, with no change to the servers. Direct-to-chip cold plates keep servers recognizable too. Immersion earns its place where density is extreme or air handling is impossible, not as a default replacement everywhere.'],
    ],
    terms:[
      ['Dielectric fluid','An electrically insulating liquid used to carry heat directly from electronics.'],
      ['Latent heat','Energy absorbed or released during a phase change, such as boiling, without a temperature change.'],
      ['Rear-door heat exchanger','A liquid coil mounted on a rack exhaust that captures heat before it enters the room.'],
      ['Single-phase cooling','Cooling where the fluid stays liquid throughout, warming as it absorbs heat.'],
    ],
    sources:[
      ['Vertiv · Data center infrastructure','https://www.vertiv.com/en-us/'],
      ['U.S. Department of Energy · Energy efficiency and renewables','https://www.energy.gov/eere/'],
      ['IEEE','https://www.ieee.org/'],
    ],
    quiz:[
      ['What makes two-phase immersion so effective at moving heat?','Boiling absorbs latent heat at the chip surface','The fluid conducts electricity to the chassis','Fans spin faster inside the liquid','The phase change carries large energy per gram, and condensation on the coil returns the fluid to repeat the cycle.'],
      ['Which cost most often argues against immersion despite strong thermals?','Serviceability: lifting and draining fluid-covered servers','It cannot cool more than one server','Dielectric fluids freeze at room temperature','Operations decide many deployments. Heavy tanks, dripping hardware and fluid handling tax every repair.'],
      ['What does a rear-door heat exchanger do?','Captures rack exhaust heat into liquid before it reaches the room','Submerges servers in dielectric oil','Generates backup power for the rack','It is a middle path: standard air-cooled servers, with the heat intercepted at the rack boundary.'],
    ],
  },
  {
    id:'power-pue-wue',track:'power',rank:5,
    title:'PUE, WUE and how efficiency metrics get gamed',
    summary:'Compute facility overhead, trade energy against water, and stack metrics so no single ratio can hide the truth.',
    sections:[
      ['PUE and its boundary games','Power usage effectiveness is total facility energy divided by IT energy over the same period. At a PUE of 1.2, every 100 megawatts of IT load carries 20 megawatts of overhead in cooling, conversion losses and lighting. The ratio is useful and gameable. Measure in winter, exclude some loads from the boundary, or quote design PUE at full load rather than measured PUE at partial load, and the number flatters. Strangest of all, PUE can improve while total energy rises: grow IT load faster than overhead and the ratio falls even as the campus draws more power than ever.'],
      ['Water and carbon pull opposite ways','Water usage effectiveness divides liters consumed by IT kilowatt-hours, and carbon usage effectiveness does the same for emissions. Evaporative cooling lowers PUE while raising WUE; dry cooling does the reverse. Which trade is right depends on place: a water-stressed desert and a carbon-heavy grid punish different choices. Neither metric counts the embodied carbon of concrete, steel and chips, and average grid carbon can hide the marginal gas plant that actually serves new load. Each metric answers one question well and the others not at all.'],
      ['Per useful work is the real denominator','A facility can post an excellent PUE while its GPUs sit idle or run an inefficient model. The honest stack reports absolute megawatts and megawatt-hours first, then PUE, WUE and hourly carbon, and finally output per unit energy: tokens, training steps or answers per megawatt-hour, at a stated quality. Utilization belongs in that stack too, because idle accelerators still draw power and still needed a building. Efficiency claims that omit the denominator, the boundary or the hours should be read as marketing until proven otherwise.'],
    ],
    terms:[
      ['PUE','Power usage effectiveness: total facility energy divided by IT equipment energy.'],
      ['WUE','Water usage effectiveness: liters of water consumed per IT kilowatt-hour.'],
      ['CUE','Carbon usage effectiveness: emissions per IT kilowatt-hour.'],
      ['Utilization','The fraction of installed capacity doing useful work over a period.'],
    ],
    sources:[
      ['U.S. Department of Energy','https://www.energy.gov/'],
      ['Schneider Electric','https://www.schneider-electric.com/us/en/'],
      ['U.S. EIA · Electricity','https://www.eia.gov/electricity/'],
    ],
    quiz:[
      ['A site uses 150 GWh total, of which 120 GWh is IT. What is its PUE?','1.25','0.8','30','PUE is total divided by IT: 150 divided by 120. Overhead is the other 30 GWh.'],
      ['IT load doubles, overhead grows slightly, and PUE improves. What happened to total energy?','It rose, even though the ratio improved','It fell because PUE fell','It stayed exactly the same','PUE is a ratio. A bigger denominator can flatter it while absolute consumption climbs.'],
      ['A dry-cooled site in a desert reports high PUE and near-zero WUE. What is the fair reading?','It traded energy to save water, which may be right for that place','It is simply inefficient in every way','WUE near zero proves low carbon emissions','Energy and water pull opposite ways. Judge the trade against local scarcity, not one metric alone.'],
    ],
  },
  {
    id:'power-siting-economics',track:'power',rank:5,
    title:'Time-to-power: siting, permits and who gets paid',
    summary:'Price a campus in dollars per megawatt, fight through permits and ratepayer politics, and follow the money to its winners.',
    sections:[
      ['The site equation','A campus is bought in megawatts. Building the shell, electrical plant and cooling for one megawatt of IT capacity commonly costs on the order of ten million dollars before a single server arrives, and the servers cost far more. Energy then runs forever: 100 megawatts at 60 dollars per megawatt-hour, running all year, is about 52 million dollars annually, plus demand charges billed on peak draw rather than energy. Site selection balances power price and availability against fiber, land, water, tax incentives, labor and latency to users. Cheap power that arrives in seven years often loses to pricier power available now.'],
      ['Permits and the neighbors','Zoning, water rights, noise and air permits for backup generators all gate construction, and communities increasingly ask who pays for grid upgrades: the developer, or existing ratepayers through higher bills. Moratoria and stricter cost-allocation rules are the political answer in some places. Developers respond with flexible-load commitments, curtailing during grid emergencies, funding their own substations, or bringing dedicated generation. A campus is no longer just a real-estate project; it is a negotiation with a utility, a regulator and a town, in that order of difficulty.'],
      ['Who captures the value','Scarcity pays whoever holds the bottleneck. Land with secured power, so-called powered land, commands a large premium over identical land without it. Utilities earn regulated returns on the substations and lines they build into their rate base. Independent power producers sign premium long-term contracts. Equipment makers selling switchgear, UPS systems, generators and cooling ride order backlogs measured in years. Reading a data-center announcement, the useful question is which bottleneck each party controls, because that is where the margin pools.'],
    ],
    terms:[
      ['Demand charge','A bill component based on peak power draw, separate from energy consumed.'],
      ['Powered land','Land with secured electrical capacity, valued far above land still waiting on the grid.'],
      ['Rate base','Utility assets on which regulators allow the utility to earn a return, recovered from customers.'],
      ['Demand response','Reducing or shifting load when the grid is stressed, usually for payment or faster connection.'],
    ],
    sources:[
      ['U.S. EIA · Today in Energy','https://www.eia.gov/todayinenergy/'],
      ['Vertiv · Data center infrastructure','https://www.vertiv.com/en-us/'],
      ['Eaton · Power management','https://www.eaton.com/'],
    ],
    quiz:[
      ['A 50 MW campus runs all 8,760 hours at 40 dollars per MWh. What is its annual energy cost?','About 17.5 million dollars','About 2 million dollars','About 175 million dollars','Energy is 50 times 8,760, or 438,000 MWh. Times 40 dollars gives about 17.5 million dollars, before demand charges.'],
      ['Why does powered land sell at a premium to identical unpowered land?','Secured capacity removes years of interconnection waiting','The soil conducts electricity better','Utilities require developers to buy it','Time-to-power is the scarce asset. Land that already holds it skips the longest queue in the project.'],
      ['What does a demand charge bill for?','Peak power draw, separate from total energy','The number of servers installed','Water used by cooling towers','Utilities size equipment for your peak, so part of the bill follows the peak rather than the kilowatt-hours.'],
    ],
  },
]
