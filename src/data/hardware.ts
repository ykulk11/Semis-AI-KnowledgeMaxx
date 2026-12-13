import type { Lesson } from '../types'

export const hardware: Lesson[] = [
  {
    id: 'binary-adder', track: 'compute', rank: 1,
    title: 'How a chip adds two bits',
    summary: 'Build a one-bit adder and follow the extra bit that appears when one plus one becomes two.',
    sections: [
      ['Give voltage a meaning', 'A bit holds one of two values, 0 or 1. A digital circuit assigns a range of low voltages to 0 and a range of high voltages to 1. Transistors act as electrically controlled switches. Wire several together and you can build a logic gate, a circuit that applies a rule to its input bits.'],
      ['Make two outputs', 'Try adding two single bits. If exactly one input is 1, the sum is 1. If both are 1, the answer is two, written 10 in binary. The right digit counts ones and the left counts twos. An exclusive OR gate produces the right digit. An AND gate produces the left digit, called the carry. Together they form a half adder.'],
      ['Connect the next column', 'Add binary 11 and 01 on paper. The right column makes 0 and carries 1. The next column must add its own 1 and 0 plus that incoming 1. It makes another 0 and carries 1, leaving 100, or four. A full adder accepts all three inputs, so designers can connect one column to the next.'],
    ],
    terms: [
      ['Bit', 'A binary digit with value 0 or 1.'],
      ['Exclusive OR', 'A two-input gate that gives 1 when its inputs differ.'],
      ['Carry', 'A contribution from one column to the next higher place.'],
    ],
    sources: [
      ['MIT · Computation structures', 'https://ocw.mit.edu/courses/6-004-computation-structures-spring-2017/'],
      ['Computation Structures · Binary adders', 'https://computationstructures.org/notes/performance/notes.html'],
    ],
    quiz: [
      ['A half adder receives 1 and 1. What are its sum and carry?', 'Sum 0, carry 1', 'Sum 1, carry 0', 'Sum 1, carry 1', 'Two in binary is 10. The 1 belongs in the twos column.'],
      ['Which input pair makes the exclusive OR output 1?', '0 and 1', '1 and 1', '0 and 0', 'Exclusive OR gives 1 precisely when the two inputs differ.'],
      ['Why use a full adder in the next column?', 'It accepts a carry from the previous column.', 'It makes the two input bits count as tens.', 'It replaces both output bits with one bit.', 'A higher column may have three bits to add, including a carry from its right.'],
    ],
  },
  {
    id: 'cpu-gpu', track: 'compute', rank: 1,
    title: 'When does a GPU beat a CPU?',
    summary: 'Decide which work can run side by side and which work must wait for an earlier result.',
    sections: [
      ['Follow one instruction', 'A program might tell a processor to add two numbers. In a simple central processing unit, or CPU, the processor fetches an encoded instruction, decodes it, reads values from small storage locations called registers, performs the addition and saves the result. The next instruction might use that result to decide what happens next.'],
      ['Look for independent work', 'Imagine brightening a million pixels by adding the same amount to each. Pixel 500 can start before pixel 499 finishes. A graphics processing unit, or GPU, has many arithmetic units built to process groups of similar instructions together. With enough independent work, it can finish a large batch quickly. A CPU also runs work in parallel and handles complicated sequences of decisions well.'],
      ['Time the whole job', 'Suppose a CPU completes a small job in 5 milliseconds. The GPU calculation takes 1 millisecond, but sending inputs, launching the work and returning results take another 6. With no overlap, the GPU route takes 7 milliseconds. Keeping the inputs on the GPU for several steps can change that choice.'],
    ],
    terms: [
      ['Latency', 'Elapsed time from the start of one request to its completion.'],
      ['Throughput', 'The amount of completed work per unit of time.'],
      ['Register', 'A small, fast storage location inside the processor.'],
    ],
    sources: [
      ['Cornell · CPU architecture', 'https://www.cs.cornell.edu/courses/cs3410/2026fa/notes/arch.html'],
      ['NVIDIA · GPU performance', 'https://docs.nvidia.com/deeplearning/performance/dl-performance-gpu-background/index.html'],
      ['NVIDIA · CUDA best practices', 'https://docs.nvidia.com/cuda/cuda-c-best-practices-guide/index.html'],
    ],
    quiz: [
      ['Which task offers the most independent work?', 'Brighten each pixel by the same amount.', 'Follow a chain of links to find the last one.', 'Choose each move after seeing the previous result.', 'Each pixel needs only its own value and the brightness adjustment.'],
      ['A GPU needs 2 ms for math and 4 ms for transfers. A CPU needs 5 ms. With no overlap, who finishes first?', 'The CPU by 1 ms', 'The GPU by 3 ms', 'The GPU by 1 ms', 'The GPU path takes 6 ms in total. Timing only the math misses the transfer cost.'],
      ['Which measurement reports throughput?', 'Images processed per second', 'Milliseconds until the first image appears', 'Bytes required to store one image', 'Throughput counts completed work over time. Time to the first result measures latency.'],
    ],
  },
  {
    id: 'timing-closure', track: 'compute', rank: 2,
    title: 'From a design to a working layout',
    summary: 'Trace an adder through chip design and find out why a correct calculation can still arrive too late.',
    sections: [
      ['Describe the behavior', 'An engineer specifies that on each clock tick a register should capture the sum of two inputs. Register-transfer level code, or RTL, describes the data movement and logic between registers. Simulation checks cases such as adding the largest inputs. A synthesis tool then chooses gates from a library to implement the description.'],
      ['Give the gates locations', 'Placement assigns the gates physical locations. Routing connects them with metal wires. Longer wires and the number of inputs they drive can increase delay. A timing tool checks paths from one register through logic and wiring to the next register. The receiving register needs a stable value shortly before its clock edge.'],
      ['Check the timing budget', 'A 1 GHz clock gives each cycle 1 nanosecond. Reserve 0.2 nanoseconds for the registers and clock uncertainty. The logic and wiring have 0.8 left. If a path takes 0.9, its setup slack is negative 0.1 nanoseconds. An engineer might shorten a wire or add a register to split the path. The extra register can raise throughput while adding a cycle of latency, so related signals must stay aligned.'],
    ],
    terms: [
      ['RTL', 'A description of what registers store and how logic transforms their inputs.'],
      ['Synthesis', 'Translation of a hardware description into connected circuit elements.'],
      ['Setup slack', 'The required arrival time of a signal minus its estimated arrival time.'],
      ['Pipeline', 'A chain of stages that can work on different inputs simultaneously.'],
    ],
    sources: [
      ['OpenROAD · Chip design flow', 'https://openroad-flow-scripts.readthedocs.io/en/latest/tutorials/FlowTutorial.html'],
      ['Computation Structures · Performance', 'https://computationstructures.org/notes/performance/notes.html'],
    ],
    quiz: [
      ['Which step selects gates to implement an RTL description?', 'Synthesis', 'Placement', 'Routing', 'Synthesis produces the connected gates. Placement and routing assign locations and connect them physically.'],
      ['A path has 0.7 ns available and uses 0.8 ns. What is its setup slack?', '−0.1 ns', '+0.1 ns', '+1.5 ns', 'Required time minus arrival time gives 0.7 − 0.8. A negative value signals a missed deadline.'],
      ['A new pipeline register speeds up the clock. What else should the designer check?', 'Whether related signals still arrive in the same cycle', 'Whether the arithmetic now needs fewer input bits', 'Whether each stage now processes the same input at once', 'Splitting a path changes its latency in cycles. Control and data must still refer to the same input.'],
    ],
  },
  {
    id: 'matrix-engines', track: 'compute', rank: 2,
    title: 'Inside a matrix accelerator',
    summary: 'Compute a single neural network output, then see why chip designers repeat the same small circuit thousands of times.',
    sections: [
      ['Calculate one score', 'Imagine a model scoring a photo using two numbers, 3 and 5. It has learned to weight them by 2 and 4. Multiply each input by its weight and add the products. The score is 3 × 2 + 5 × 4 = 26. This operation is a dot product. Each new set of weights can produce another score from the same inputs.'],
      ['Arrange many scores', 'Stack photos as rows of a table and weight sets as columns of a second table. A matrix multiplication computes every row against every column. A multiply-accumulate circuit multiplies two numbers and adds the product to a running total. Google’s Tensor Processing Unit, or TPU, connects many such circuits in a grid. Values move between neighboring cells so several calculations can reuse each input.'],
      ['Choose the right shape', 'A TPU is an application-specific integrated circuit, or ASIC. Designers devote silicon to common operations while software still chooses the model. GPUs also include specialized matrix units. If a simplified engine handles 8 output columns at a time, 9 columns need two groups. Only 9 of the 16 available slots do useful work unless software finds a way to fill the gaps.'],
    ],
    terms: [
      ['Matrix', 'A rectangular table of numbers.'],
      ['Multiply-accumulate', 'An operation that adds the product of two numbers to a running sum.'],
      ['Systolic array', 'An array of processors that pass data to neighboring processors in a coordinated rhythm.'],
      ['ASIC', 'A chip designed for a particular application or family of workloads.'],
    ],
    sources: [
      ['Google · TPU architecture', 'https://cloud.google.com/tpu/docs/system-architecture'],
      ['NVIDIA · Matrix multiplication', 'https://docs.nvidia.com/deeplearning/performance/dl-performance-matrix-multiplication/index.html'],
    ],
    quiz: [
      ['What score do inputs 2 and 3 produce with weights 4 and 5?', '23', '14', '45', 'Pair each input with its weight. The products 8 and 15 add to 23.'],
      ['Why pass inputs between neighboring cells in a matrix engine?', 'Several calculations can reuse a value locally.', 'The model can train without stored weights.', 'Each output can skip the accumulation step.', 'Local reuse reduces the number of trips to fetch the same input from a larger memory.'],
      ['An engine handles 8 columns per group. How many slots go unused for 17 columns with no other work?', '7', '1', '8', 'Three groups provide 24 slots. Only one slot in the last group does useful work.'],
    ],
  },
  {
    id: 'hbm-bandwidth', track: 'compute', rank: 3,
    title: 'Feeding the GPU with HBM',
    summary: 'Calculate whether a model fits in memory and how long the processor must spend reading it.',
    sections: [
      ['Follow a weight', 'A model stores its learned numbers, or weights, in memory. A GPU can hold frequently used data in small on-chip caches. When the needed data is absent, the GPU may have to fetch it from high-bandwidth memory, or HBM. This larger memory stacks layers of dynamic RAM and connects to the processor across many parallel data lines.'],
      ['Test capacity first', 'A model with 7 billion weights at 2 bytes each takes 14 GB using decimal units. On a 16 GB device that leaves 2 GB for intermediate values, request history and runtime allocations. If those need 3 GB, the workload cannot stay entirely on that device. Storing weights in fewer bits could help, subject to an accuracy check.'],
      ['Then test bandwidth', 'Micron’s HBM3E has 1,024 data pins. For an illustrative rate of 8 gigabits per second per pin, multiply 1,024 by 8 and divide by 8 bits per byte. The result is 1,024 GB/s. At a sustained 1,000 GB/s, reading 14 GB once takes 14 milliseconds. Reuse in cache can reduce those bytes. Scattered requests can lower the sustained rate.'],
    ],
    terms: [
      ['HBM', 'Stacked dynamic memory with a wide interface for moving many bytes in parallel.'],
      ['Cache', 'A small, fast memory that keeps copies of recently or frequently used data.'],
      ['Capacity', 'The number of bytes a memory can hold.'],
      ['Bandwidth', 'The number of bytes or bits a connection can transfer per second.'],
    ],
    sources: [
      ['Micron · HBM3E', 'https://www.micron.com/products/memory/hbm/hbm3e'],
      ['NVIDIA · GPU memory hierarchy', 'https://docs.nvidia.com/deeplearning/performance/dl-performance-gpu-background/index.html'],
      ['How to Scale Your Model · Inference', 'https://jax-ml.github.io/scaling-book/inference/'],
    ],
    quiz: [
      ['A model has 6 billion weights at 2 bytes each. How much of a decimal 16 GB device remains before other allocations?', '4 GB', '10 GB', '12 GB', 'The weights take 12 GB. The question asks for the remaining space.'],
      ['What is the raw bandwidth of 512 data pins at 8 Gb/s each?', '512 GB/s', '4,096 GB/s', '64 GB/s', 'The pins carry 4,096 gigabits each second. Divide by eight for gigabytes.'],
      ['A step reads 24 GB at a sustained 800 GB/s. How long do the reads take?', '30 ms', '3 ms', '33 ms', 'Divide bytes by bytes per second. The result is 0.03 seconds, or 30 milliseconds.'],
    ],
  },
  {
    id: 'chiplet-package', track: 'compute', rank: 3,
    title: 'Why put several dies in one package?',
    summary: 'Trace a memory access across a package and calculate how assembly defects can consume expensive components.',
    sections: [
      ['Separate the jobs', 'A die is one piece of processed semiconductor cut from a wafer. A designer can divide a processor into smaller dies called chiplets. For example, one die might handle arithmetic and a second might handle external connections. This lets engineers choose a manufacturing process for each job and reuse a proven design in several products.'],
      ['Follow the wires', 'In one version of TSMC’s CoWoS packaging, a silicon interposer carries dense wiring between side-by-side logic dies and stacks of HBM. The underlying package substrate connects the assembly to a circuit board. A processor can reach memory across thousands of short connections. Splitting the processor also introduces communication across die boundaries, which takes energy and time.'],
      ['Price an assembly miss', 'Testing individual dies before assembly helps avoid building a package around a faulty part. Suppose all parts passed that test. Each of four memory stack attachments independently succeeds 99% of the time. If all four must work and every other step is perfect, the package pass rate is 0.99⁴, about 96.1%. Across 1,000 attempts, expect roughly 39 failures. Common causes or rework would change the estimate.'],
    ],
    terms: [
      ['Chiplet', 'A die designed to work with other dies in a package.'],
      ['Interposer', 'A routing layer that provides dense connections between components.'],
      ['Assembly yield', 'The share of assemblies that meet the required specifications.'],
    ],
    sources: [
      ['TSMC · CoWoS packaging', 'https://3dfabric.tsmc.com/english/dedicatedFoundry/technology/cowos.htm'],
      ['imec · Chiplet integration', 'https://www.imec-int.com/en/articles/chiplets-piecing-together-next-generation-chips-part-i'],
    ],
    quiz: [
      ['What carries dense connections between logic and HBM in the silicon interposer example?', 'The interposer', 'The server motherboard', 'The cooling plate', 'The interposer routes signals over short distances inside the package.'],
      ['Why test each chiplet before assembly?', 'To avoid committing other good parts to a faulty assembly', 'To eliminate later attachment defects', 'To raise the speed of the finished interface', 'A pretest can catch a faulty die. Later bonding can still introduce a defect.'],
      ['Two required attachments succeed independently with probabilities of 90% and 80%. What share of packages pass both?', '72%', '85%', '70%', 'Both successes are required. Multiplying 0.9 by 0.8 gives 0.72.'],
    ],
  },
  {
    id: 'kernel-fusion', track: 'compute', rank: 4,
    title: 'How software saves memory traffic',
    summary: 'Count memory transactions and decide when combining two GPU operations is worth testing.',
    sections: [
      ['Trace a kernel launch', 'A model framework turns an expression into operations. A compiler or library selects GPU functions called kernels. Each kernel runs many threads, individual instances that work on different data. NVIDIA GPUs schedule threads in groups of 32 called warps. Two programs doing identical arithmetic can make very different demands on the memory system.'],
      ['Count the touched regions', 'Consider a CUDA device that serves a warp’s loads in 32-byte regions. Each thread reads one four-byte number. If all 32 reads are adjacent and begin on a 32-byte boundary, four regions cover the 128 useful bytes. Space the reads 32 bytes apart and the warp touches 32 regions, or 1,024 bytes. Without reuse, just one eighth of that traffic carries useful data.'],
      ['Remove a temporary array', 'Suppose one kernel doubles each number and a second replaces negative results with zero. Separate kernels read an input, write a temporary, read the temporary and write an output. For four-byte values that is 16 bytes per element before caching. A fused kernel could keep the temporary in a register and move 8 bytes. Check actual traffic and runtime because extra register use can reduce parallel work.'],
    ],
    terms: [
      ['Kernel', 'A function launched on a GPU for many threads to execute.'],
      ['Warp', 'A group of 32 threads on an NVIDIA GPU.'],
      ['Coalescing', 'Serving several nearby thread requests with shared memory transactions.'],
      ['Fusion', 'Combining operations into a single kernel to reuse intermediate results locally.'],
    ],
    sources: [
      ['NVIDIA · Coalesced memory access', 'https://docs.nvidia.com/cuda/cuda-c-best-practices-guide/index.html'],
      ['OpenXLA · GPU compiler and fusion', 'https://openxla.org/xla/gpu_architecture'],
    ],
    quiz: [
      ['A warp reads 128 consecutive bytes starting 4 bytes past a 32-byte boundary. How many 32-byte regions does it touch?', '5', '4', '8', 'The range starts inside the first region and extends four bytes into a fifth.'],
      ['Each of 32 threads uses 4 bytes from its own 32-byte region. What share of fetched bytes does the warp use?', '12.5%', '25%', '50%', 'Each request uses 4 of 32 bytes, so the useful share is one eighth.'],
      ['What traffic can disappear if a fused kernel keeps a temporary result in registers?', 'The temporary write and the temporary read', 'The initial input read and the final output write', 'Only the final output write', 'The kernel still needs the original input and must deliver the result. The intermediate value can remain local.'],
    ],
  },
  {
    id: 'roofline', track: 'compute', rank: 4,
    title: 'Find the bottleneck with a roofline',
    summary: 'Use a workload’s arithmetic and memory traffic to estimate which hardware upgrade could improve performance.',
    sections: [
      ['Compute work per byte', 'Count one floating-point addition or multiplication as one FLOP. A multiply followed by an add counts as two. Suppose a kernel performs 600 billion FLOPs and moves 12 billion bytes across the HBM interface, counting both reads and writes. Its arithmetic intensity at that interface is 50 FLOPs per byte. Cache reuse changes this number by changing the traffic.'],
      ['Draw two ceilings', 'Consider a chip with a peak of 300 trillion FLOPs per second at the chosen precision and 3 trillion bytes per second of HBM bandwidth. Divide the first by the second. The two limits meet at 100 FLOPs per byte. At intensity 50 the memory system can feed at most 150 trillion FLOPs per second, half the compute peak.'],
      ['Test a prediction', 'Arithmetic needs at least 2 milliseconds and memory traffic needs at least 4. Perfect overlap gives a 4 millisecond lower bound. If measured time is 7 milliseconds, the model alone cannot explain the gap. Check achieved bandwidth, instruction mix and idle periods. Doubling peak arithmetic leaves the 4 millisecond bound unchanged. Halving traffic brings both bounds to 2 milliseconds.'],
    ],
    terms: [
      ['Arithmetic intensity', 'The number of arithmetic operations per byte moved across a chosen boundary.'],
      ['Roofline', 'A performance bound given by the smaller of compute peak and bandwidth times arithmetic intensity.'],
      ['Ridge point', 'The intensity where the compute and bandwidth ceilings meet.'],
    ],
    sources: [
      ['How to Scale Your Model · Rooflines', 'https://jax-ml.github.io/scaling-book/roofline/'],
      ['NVIDIA · Matrix performance', 'https://docs.nvidia.com/deeplearning/performance/dl-performance-matrix-multiplication/index.html'],
    ],
    quiz: [
      ['A chip offers 400 trillion FLOPs/s and 2 trillion bytes/s. Where is its ridge point?', '200 FLOPs per byte', '800 FLOPs per byte', '0.005 FLOPs per byte', 'Divide peak arithmetic by bandwidth so the seconds cancel.'],
      ['A kernel needs at least 3 ms for math and 5 ms for memory. What is the ideal bound with perfect overlap?', '5 ms', '8 ms', '3 ms', 'Both resources can work during the same interval. The slower one sets the shortest possible time.'],
      ['A workload at 20 FLOPs per byte runs on a chip with a ridge point of 100. Which change raises the modeled ceiling?', 'Halving HBM traffic at fixed work', 'Doubling peak arithmetic alone', 'Doubling unused memory capacity alone', 'Halving traffic doubles intensity to 40, raising the bandwidth ceiling while the workload stays below the ridge.'],
    ],
  },
  {
    id: 'decode-roofline', track: 'compute', rank: 5,
    title: 'Predict the batch size crossover',
    summary: 'Derive when a model layer stops waiting on its weights and test whether another memory read changes the answer.',
    sections: [
      ['Start with a weight matrix', 'During text generation, a model processes one new token per active sequence at a typical decoding step. Consider a dense layer with W weights, each stored in two bytes. For a batch of B sequences it performs about 2 × W × B FLOPs. Assume the kernel reads each weight from HBM once across the batch. Counting only weights, intensity is 2WB divided by 2W, or B FLOPs per byte.'],
      ['Find the crossover', 'A hypothetical accelerator sustains 200 trillion FLOPs/s and 2 trillion bytes/s. The ridge is 100 FLOPs per byte. The weight-only model predicts a crossover at B = 100. A batch of 25 can use at most one quarter of the arithmetic ceiling under those assumptions. More sequences can share the same weight reads.'],
      ['Challenge the assumption', 'Now count the input and output of a square layer with 1,000 rows and columns. Weights occupy 2,000,000 bytes. Each sequence adds 4,000 bytes for 1,000 inputs and 1,000 outputs at two bytes each. At B = 100, intensity falls to 200,000,000 ÷ 2,400,000, about 83.3. Solving 2,000,000B ÷ (2,000,000 + 4,000B) = 100 gives B = 125. Other layers can have different limits.'],
    ],
    terms: [
      ['Batch size', 'The number of examples or sequences processed together.'],
      ['Decoding', 'Generating additional tokens using the prompt and previously generated tokens.'],
      ['Dense layer', 'A layer in which every input feature contributes through a weight to every output.'],
    ],
    sources: [
      ['How to Scale Your Model · Inference', 'https://jax-ml.github.io/scaling-book/inference/'],
      ['NVIDIA · Matrix arithmetic intensity', 'https://docs.nvidia.com/deeplearning/performance/dl-performance-matrix-multiplication/index.html'],
    ],
    quiz: [
      ['If a batch shares one read of each two-byte weight and does 2 FLOPs per weight per sequence, what is the weight-only intensity at B = 32?', '32 FLOPs per byte', '16 FLOPs per byte', '64 FLOPs per byte', 'Each weight provides 64 FLOPs across the batch and costs two bytes to read.'],
      ['Suppose the same layer reads its entire weight matrix twice per batch. What happens to weight-only intensity?', 'It halves.', 'It doubles.', 'It stays the same.', 'The work stays fixed while the traffic doubles. At a fixed ridge, the required batch size would double.'],
      ['A layer does 2 million FLOPs per sequence. For 125 sequences, which totals hit a ridge of 100 FLOPs per byte?', '250 million FLOPs and 2.5 million bytes', '250 million FLOPs and 2 million bytes', '125 million FLOPs and 2.5 million bytes', 'Multiply 2 million by 125 for the work. Divide that by 100 FLOPs per byte for the 2.5 million bytes of traffic.'],
    ],
  },
  {
    id: 'tiled-attention', track: 'compute', rank: 5,
    title: 'How FlashAttention avoids a write',
    summary: 'Reconstruct an exact attention result from two blocks without saving a full table of scores in HBM.',
    sections: [
      ['Price the score table', 'Attention compares a query with a set of keys, then uses the resulting scores to weight a set of values. For 4,096 tokens, one dense attention head has 4,096² scores. Storing them at two bytes each takes 32 MiB. Writing and rereading that table costs 64 MiB of traffic before counting any other arrays. FlashAttention works on smaller blocks in fast on-chip memory.'],
      ['Keep three running quantities', 'Softmax turns each score s into a positive weight proportional to exp(s). Subtracting the largest score m before exponentiation keeps the numbers manageable. For one query, track m, the sum D of exp(s − m), and the sum N of each value multiplied by its weight. The final output is N ÷ D. If a later block raises the maximum, multiply both old sums by exp(old maximum − new maximum) before adding new contributions.'],
      ['Merge two blocks by hand', 'Take one score 0 with value 2. Then m = 0, D = 1 and N = 2. A second score ln(2) with value 8 raises the maximum. The old sums shrink by half. The new item contributes 1 and 8, giving D = 1.5 and N = 9. The output is 6. The full softmax gives the same result in exact arithmetic. Floating-point rounding can differ.'],
    ],
    terms: [
      ['MiB', 'A mebibyte, equal to 1,048,576 bytes.'],
      ['Tile', 'A smaller block of a larger array processed as a unit.'],
      ['exp and ln', 'The exponential function and its inverse, the natural logarithm. For example, exp(ln(2)) equals 2.'],
      ['Online softmax', 'A method that updates a normalization sum as each new block arrives.'],
    ],
    sources: [
      ['Dao et al. · FlashAttention', 'https://arxiv.org/abs/2205.14135'],
      ['Dao · FlashAttention-2, section 2', 'https://arxiv.org/pdf/2307.08691'],
    ],
    quiz: [
      ['A dense score table doubles from 4,096 to 8,192 tokens per side. How large is it at two bytes per score for one head?', '128 MiB', '64 MiB', '256 MiB', 'Doubling both dimensions quadruples the 32 MiB table.'],
      ['The running maximum rises by ln(4). How should the old numerator and denominator change?', 'Divide both by 4.', 'Divide only the denominator by 4.', 'Multiply both by 4.', 'The old contributions must share the new reference point. Their scale factor is exp(−ln(4)), or one quarter.'],
      ['Scores are 0 and ln(3), with corresponding values 2 and 10. What is the exact attention output?', '8', '6', '4', 'The unnormalized weights are 1 and 3. The weighted sum is 32 and the sum of weights is 4.'],
    ],
  },
  {
    id: 'inside-a-server', track: 'infra', rank: 1,
    title: 'Where does an AI request go?',
    summary: 'Follow a photo from the network into a GPU server and back, then locate that server inside a data center.',
    sections: [
      ['Find the computer', 'You upload a photo and ask an app to identify a bird. A remote computer called a server receives the request. Several servers can sit in a metal frame called a rack. A data center houses racks, supplies electricity, removes heat and connects computers so they can share information. A group of machines working together forms a cluster.'],
      ['Open the server', 'A network adapter receives the bytes of your photo. In one common design, software on the central processor, or CPU, checks the request and prepares the image. A graphics processor, or GPU, runs the model’s calculations. The model’s learned numbers can stay in the GPU’s working memory between requests. Persistent storage holds a copy that survives a shutdown.'],
      ['Follow the answer out', 'The model produces scores for different species. Software picks a label and returns it through the network. The next photo might share the same GPU or run on another one. For scale, an NVIDIA DGX H100 server contains two CPUs and eight GPUs. One server can therefore offer many processors before it connects to another server.'],
    ],
    terms: [
      ['Server', 'A computer that performs work for other computers or applications.'],
      ['Rack', 'A frame that holds servers and other equipment.'],
      ['Cluster', 'A group of connected computers that work together.'],
      ['Network adapter', 'Hardware that sends and receives data over a network.'],
    ],
    sources: [
      ['Cloudflare · Data centers', 'https://www.cloudflare.com/learning/cdn/glossary/data-center/'],
      ['NVIDIA · Inside the DGX H100', 'https://docs.nvidia.com/dgx/dgxh100-user-guide/introduction-to-dgxh100.html'],
    ],
    quiz: [
      ['Which component receives the photo from the network?', 'The network adapter', 'The storage drive', 'The power supply', 'The adapter connects the server to the network and receives incoming data.'],
      ['Where would you keep a copy of the model that must survive a shutdown?', 'Persistent storage', 'GPU working memory', 'A CPU register', 'Drives retain data without power. A running model can load a copy into working memory.'],
      ['Three servers each contain eight GPUs. How many GPUs are in the group?', '24', '11', '8', 'A server can contain multiple processors. Three groups of eight give 24 GPUs.'],
    ],
  },
  {
    id: 'network-delay', track: 'infra', rank: 1,
    title: 'Why faster links still have delay',
    summary: 'Separate the time to put bits on a link from the time they spend traveling and waiting.',
    sections: [
      ['Break a message into packets', 'A server usually sends a large message as a sequence of smaller pieces called packets. Each carries a header with information that helps a switch forward it. A network link connects two devices. Its bit rate tells you how many bits can enter the link each second. A byte contains eight bits.'],
      ['Time the transmission', 'Suppose a server sends a 1 megabyte message over an 8 gigabit per second link. Use decimal units and ignore headers. One million bytes contain eight million bits. Divide by eight billion bits per second to get 0.001 seconds, or 1 millisecond. A link with twice the rate would take half as long to transmit those bits.'],
      ['Account for the trip', 'The signal still needs time to travel through a cable. A switch may also hold a packet in a queue while another packet uses the outgoing link. If travel and waiting add 2 milliseconds, the original message takes 3 milliseconds. Doubling the rate cuts that to 2.5 milliseconds if all other delays stay fixed. Small messages often spend most of their time outside transmission.'],
    ],
    terms: [
      ['Packet', 'A unit of network data that carries a header and a payload.'],
      ['Serialization delay', 'The time required to send every bit of a message onto a link.'],
      ['Propagation delay', 'The time a signal takes to travel from one end of a link to the other.'],
      ['Queue', 'A collection of packets waiting for their turn to use a link.'],
    ],
    sources: [
      ['UC Berkeley · Links and delay', 'https://textbook.cs168.io/intro/links.html'],
    ],
    quiz: [
      ['How many bits are in 2,000 bytes?', '16,000', '2,000', '250', 'Every byte contains eight bits, so multiply by eight.'],
      ['How long does it take to send 4 decimal MB onto a 16 Gb/s link, ignoring headers?', '2 ms', '0.25 ms', '4 ms', 'The message has 32 million bits. Dividing by 16 billion bits per second gives 0.002 seconds.'],
      ['A switch holds a packet because the outgoing link is busy. What causes that delay?', 'Queueing', 'Signal propagation', 'Converting bytes to bits', 'The packet is waiting to take a turn on a shared resource.'],
    ],
  },
  {
    id: 'gpu-links', track: 'infra', rank: 2,
    title: 'Connecting GPUs across servers',
    summary: 'Draw two data paths and identify where a network adapter can save a trip through host memory.',
    sections: [
      ['Start inside a server', 'Two GPUs working on one model need to exchange intermediate results. Within an NVIDIA DGX H100 server, dedicated NVLink connections and NVSwitch chips let GPUs reach one another. Engineers call a tightly connected group like this a scale-up domain. Some designs extend it across a rack, so the edge of a server is only a guide.'],
      ['Cross the network', 'To connect groups across a cluster, scale-out networks use adapters and switches. A typical path runs from GPU memory through a local connection such as PCI Express to an adapter, across the network, then through a second adapter to the destination GPU. InfiniBand and Ethernet are two network technologies used for these clusters.'],
      ['Skip a staging copy', 'Remote direct memory access, or RDMA, lets adapters transfer data between prepared memory regions. With supported hardware and NVIDIA GPUDirect RDMA, a network adapter can access GPU memory directly. That removes the need to stage the payload in CPU memory. Software still sets up the transfer and checks completion. RoCE is one way to carry RDMA traffic over Ethernet.'],
    ],
    terms: [
      ['NVLink', 'NVIDIA’s high-speed connection between supported processors.'],
      ['PCI Express', 'A standard connection for components such as GPUs and network adapters.'],
      ['RDMA', 'A mechanism for transferring data directly between registered memory regions on different machines.'],
      ['RoCE', 'RDMA over Converged Ethernet.'],
    ],
    sources: [
      ['NVIDIA · DGX server connections', 'https://docs.nvidia.com/dgx/dgxh100-user-guide/introduction-to-dgxh100.html'],
      ['NVIDIA · GPUDirect RDMA', 'https://docs.nvidia.com/cuda/gpudirect-rdma/index.html'],
      ['NVIDIA · RDMA over Ethernet', 'https://docs.nvidia.com/networking-ethernet-software/cumulus-linux-43/Network-Solutions/RDMA-over-Converged-Ethernet-RoCE/'],
    ],
    quiz: [
      ['Which components provide the dedicated GPU links inside a DGX H100?', 'NVLink and NVSwitch', 'Ethernet and RoCE', 'Storage drives and host memory', 'NVLink carries local GPU traffic and NVSwitch connects the links in this system.'],
      ['Which extra step can GPUDirect RDMA remove?', 'Copying a payload through CPU memory', 'Moving bytes across the network', 'Checking whether the transfer finished', 'The adapter can access a prepared GPU buffer. A transfer and synchronization are still required.'],
      ['A team wants RDMA on its Ethernet network. Which technology should it investigate?', 'RoCE', 'NVSwitch', 'PCI Express alone', 'RoCE carries RDMA over Ethernet. PCI Express connects devices locally.'],
    ],
  },
  {
    id: 'optical-link', track: 'infra', rank: 2,
    title: 'From electrical bits to light',
    summary: 'Follow a signal through an optical transceiver and check whether enough light reaches the far end.',
    sections: [
      ['Follow the transmitter', 'A network switch sends electrical signals into an optical transceiver. In one common design, a laser supplies light and a modulator changes that light to encode the data. A digital signal processor, or DSP, can prepare and correct high-speed signals. The module combines several components, so the supplier of a DSP may differ from the maker of the finished module.'],
      ['Follow the receiver', 'A fiber carries the light to a second transceiver. A photodetector converts incoming light into an electrical signal. Receiver electronics recover the bits. The return direction needs its own transmitter and receiver. A transceiver contains both functions, which is why equipment at either end can send and receive.'],
      ['Check the light budget', 'Engineers often express optical power in dBm, a scale relative to one milliwatt, and losses in decibels, or dB. Suppose a transmitter delivers at least −2 dBm and a receiver needs at least −10 dBm. The difference allows 8 dB of loss. If fiber and connectors consume 6 dB, the receiver sees at least −8 dBm. That leaves 2 dB of margin before accounting for other impairments.'],
    ],
    terms: [
      ['Transceiver', 'A device that both transmits and receives signals.'],
      ['DSP', 'A processor for operations on digital samples of a signal.'],
      ['Photodetector', 'A component that converts received light into an electrical signal.'],
      ['Optical margin', 'The remaining loss a link can tolerate before falling below the required received power.'],
    ],
    sources: [
      ['Cisco · Silicon photonics in optics', 'https://www.cisco.com/c/en/us/products/collateral/interfaces-modules/transceiver-modules/silicon-photonics-wp.html'],
      ['Marvell · Optical DSPs', 'https://www.marvell.com/products/pam-dsp.html'],
      ['Juniper · Optical power budgets', 'https://www.juniper.net/documentation/us/en/hardware/cable-site-planning/topics/task/calculate-fiber-optic-power-budget.html'],
    ],
    quiz: [
      ['Which component supplies light to an optical modulator?', 'The laser', 'The modulator', 'The photodetector', 'The laser creates the light. The modulator changes it and the detector senses it.'],
      ['A transmitter delivers −1 dBm and the path loses 5 dB. What reaches the receiver?', '−6 dBm', '+4 dBm', '−4 dBm', 'Subtract the 5 dB path loss from the transmitted power of −1 dBm.'],
      ['A receiver sees −7 dBm and needs at least −10 dBm. How much extra loss can the link tolerate?', '3 dB', '7 dB', '17 dB', 'Subtract the required level from the received level. The difference is 3 dB.'],
    ],
  },
  {
    id: 'power-and-cooling', track: 'infra', rank: 3,
    title: 'From a power bill to a cold plate',
    summary: 'Separate energy consumed by computers from facility overhead and account for the heat left in a rack.',
    sections: [
      ['Set the measurement boundary', 'Power in kilowatts tells you how fast equipment uses energy. Running a 10 kW load for two hours consumes 20 kilowatt-hours. A facility meter includes servers, storage, networking, cooling equipment, power conversion losses and lighting. The IT meter measures only the computing, storage and networking equipment. Compare the same period for both meters.'],
      ['Calculate facility overhead', 'To calculate power usage effectiveness, or PUE, divide annual facility energy by annual IT energy. Suppose a data center uses 12 million kWh, including 10 million for IT. Its PUE is 1.2. Overhead equals 20% of IT energy or about 16.7% of total energy consumption. To judge efficiency per answer, you also need the number and quality of answers delivered.'],
      ['Track the heat', 'Virtually all the electricity entering a server becomes heat. In direct liquid cooling, coolant passes through cold plates touching hot components. A coolant distribution unit can transfer that heat to a separate facility loop. If a 100 kW rack transfers 80% of its heat into liquid, the room still needs to handle about 20 kW from that rack.'],
    ],
    terms: [
      ['Kilowatt-hour', 'The energy used by a one-kilowatt load running for one hour.'],
      ['PUE', 'Annual facility energy divided by annual IT equipment energy.'],
      ['Cold plate', 'A heat exchanger that conducts heat from a component into a moving liquid.'],
    ],
    sources: [
      ['U.S. Department of Energy · Data center design', 'https://www.energy.gov/sites/default/files/2024-07/best-practice-guide-data-center-design.pdf'],
    ],
    quiz: [
      ['An IT load draws 50 kW continuously for 4 hours. How much energy does it consume?', '200 kWh', '12.5 kWh', '54 kWh', 'Multiply the rate of energy use by the time it runs.'],
      ['At a PUE of 1.25, what share of total facility energy goes to overhead?', '20%', '25%', '80%', 'For every 1.25 units entering the site, 0.25 goes to overhead. Divide 0.25 by 1.25.'],
      ['A 120 kW rack transfers 75% of its heat into liquid. How much heat must another cooling path remove?', '30 kW', '90 kW', '45 kW', 'The remaining quarter of 120 kW is 30 kW.'],
    ],
  },
  {
    id: 'leaf-spine', track: 'infra', rank: 3,
    title: 'When a rack runs out of bandwidth',
    summary: 'Compare server-facing links with shared uplinks and work out which traffic actually crosses the bottleneck.',
    sections: [
      ['Draw a two-level network', 'In a simple leaf and spine layout, servers attach to leaf switches. Each leaf connects to every spine switch. Two servers on the same leaf can exchange packets through that leaf alone. Reaching another leaf typically requires an uplink to a spine and a downlink to the destination leaf. Several spines provide several possible paths.'],
      ['Check one direction', 'Imagine a leaf with 16 server ports at 400 Gb/s and 4 uplinks at 800 Gb/s. Servers can offer 6.4 terabits per second in one direction. The uplinks can carry 3.2. Dividing the first number by the second gives two-to-one oversubscription. If all servers send to other leaves at once and share capacity equally, each can average at most 200 Gb/s.'],
      ['Locate the traffic first', 'Now suppose half the servers send only to neighbors on the same leaf. The other eight can offer 3.2 Tb/s to the spines, exactly the uplink total. They could reach full speed if destinations, paths and switch capacity allow it. A few large flows sharing one uplink can still cause queues while another uplink sits idle. Check individual port counters during the slow phase.'],
    ],
    terms: [
      ['Leaf', 'A switch that connects endpoints to a larger network.'],
      ['Spine', 'A switch that connects leaf switches to one another.'],
      ['Oversubscription', 'The ratio of potential endpoint demand to shared uplink capacity.'],
    ],
    sources: [
      ['NVIDIA · Network topology', 'https://docs.nvidia.com/reference-architectures/hgx-ai-factory/networking-physical-topologies'],
      ['Cisco · Data center networking, page 14', 'https://www.cisco.com/c/dam/en_us/training-events/events/cisco-connect-us/data-center-networking-for-the-ai-era.pdf#page=14'],
    ],
    quiz: [
      ['Which exchange can avoid a spine in a two-level leaf and spine network?', 'Two servers on the same leaf', 'Two servers on different leaves in one rack', 'Two leaves connected to the same spine', 'The leaf can forward traffic directly between its own attached servers.'],
      ['A leaf has 24 downlinks at 200 Gb/s and 4 uplinks at 400 Gb/s. What is the oversubscription?', 'Three to one', 'Six to one', 'Two to one', 'The downlinks total 4,800 Gb/s and the uplinks total 1,600 Gb/s. Port speed matters as well as count.'],
      ['Aggregate uplink traffic is low but one large flow slows down. What would you check first?', 'Traffic and queues on each uplink', 'The sum of GPU memory capacities', 'The annual power usage effectiveness', 'A single overloaded path can be hidden by an average across several links.'],
    ],
  },
  {
    id: 'optical-switching', track: 'infra', rank: 4,
    title: 'What an optical switch changes',
    summary: 'Place Marvell and Lumentum products on a signal path and decide when reconfiguring a light path pays off.',
    sections: [
      ['Follow the decision', 'A packet switch uses information in each packet header to choose an output. An optical circuit switch connects an input fiber to an output fiber for a chosen interval. In Lumentum’s R300, tiny movable mirrors steer light. Once configured, the switch carries the optical signal through without inspecting packet headers. A controller must decide which endpoints to connect and when to change them.'],
      ['Read the demonstration carefully', 'At OFC in March 2026, Marvell and Lumentum demonstrated a rack setup with several kinds of optical links. Marvell supplied Ara and Aquila signal processing chips used in modules and a COLORZ 800 module for data center interconnects. Lumentum supplied the R300 circuit switch. The links illustrated different reaches. The demonstration supports interoperability in that setup. Production volumes and customer adoption need separate evidence.'],
      ['Estimate the switching penalty', 'Use an illustrative switching pause of 2 milliseconds, independent of any product specification. A connection carrying useful data for 98 milliseconds out of each 100 achieves 98% utilization. If demand changes after only 2 milliseconds of useful traffic, the same pause consumes half the cycle. Stable traffic pairs make it easier to recover the time spent reconfiguring.'],
    ],
    terms: [
      ['Optical circuit switch', 'A device that configures a light path between ports for an interval.'],
      ['MEMS', 'Microelectromechanical systems, including the small moving mirrors used in some optical switches.'],
      ['DCI', 'Data center interconnect, a link between separate data center sites.'],
    ],
    sources: [
      ['Marvell · OFC 2026 announcement', 'https://www.marvell.com/company/newsroom/marvell-lumentum-optical-circuit-switching-ai-scale-up-infrastructure.html'],
      ['Marvell · Demonstration recap', 'https://www.marvell.com/blogs/optical-circuit-switching-for-scaling-ai.html'],
      ['Lumentum · R300 optical switch', 'https://www.lumentum.com/en/products/300x300-optical-circuit-switch-ocs'],
    ],
    quiz: [
      ['Which product selected a light path in the OFC setup?', 'Lumentum R300', 'Marvell Ara', 'Marvell COLORZ 800', 'The R300 steered the optical signal. Ara is a DSP and COLORZ 800 is a module.'],
      ['Which claim follows from the Marvell and Lumentum optical switching demonstration?', 'The specified products could operate together in that setup.', 'Every production R300 uses those modules.', 'All three link types had identical reach.', 'A joint demonstration provides evidence for a specific configuration. It gives no shipment mix or exclusive supply agreement.'],
      ['A circuit has a 3 ms pause and then carries data for 12 ms. What fraction of its cycle carries useful data?', '80%', '75%', '25%', 'The full cycle lasts 15 ms. The useful fraction is 12 divided by 15.'],
    ],
  },
  {
    id: 'gradient-sync', track: 'infra', rank: 4,
    title: 'Keep model replicas in step',
    summary: 'Synchronize two training workers and uncover a subtle error when their local batches have different sizes.',
    sections: [
      ['Give each worker different data', 'In data-parallel training, each worker starts with the same model weights and optimizer state. Workers process different examples. Each calculates a gradient, a set of numbers describing how the training loss changes with the weights. Before the update, workers need to agree on a common gradient. Otherwise identical starting models can drift apart.'],
      ['Choose the right average', 'An all-reduce operation combines one array per worker and sends the result to every worker. Suppose two workers each process four examples and report mean gradients of 2 and 6 for one weight. The global mean is 4. Now give the second worker twelve examples. The mean across examples is (4 × 2 + 12 × 6) ÷ 16 = 5. Averaging worker means equally would still give 4.'],
      ['Overlap useful work', 'For uneven batches, one solution is to sum local gradients over examples, sum across workers and divide by the total example count. Account for any averaging the training framework already applies. PyTorch’s DistributedDataParallel groups gradients into buckets. When a bucket is ready, communication can begin while the GPU computes other gradients. Small buckets start earlier but require more launches.'],
    ],
    terms: [
      ['Replica', 'A copy of a model participating in a shared training job.'],
      ['Gradient', 'A vector of derivatives showing how loss changes as parameters change.'],
      ['All-reduce', 'A group operation that combines inputs and gives every participant the combined result.'],
      ['Bucket', 'A group of gradients communicated together.'],
    ],
    sources: [
      ['PyTorch · DistributedDataParallel design', 'https://docs.pytorch.org/docs/stable/notes/ddp.html'],
      ['NVIDIA · Collective operations', 'https://docs.nvidia.com/deeplearning/nccl/user-guide/docs/usage/collectives.html'],
    ],
    quiz: [
      ['Worker A averages 2 examples with gradient 1. Worker B averages 6 with gradient 5. What is the mean across examples?', '4', '3', '2', 'The example-weighted sum is 2 × 1 + 6 × 5 = 32. Divide by eight examples.'],
      ['Which operation gives every worker the elementwise sum of all gradient arrays in one collective?', 'Sum all-reduce', 'Reduce to one worker', 'Broadcast from one worker', 'A reduction to one worker keeps the result there. An all-reduce delivers it to everyone.'],
      ['Why might smaller gradient buckets shorten a training step?', 'They can start transferring while later gradients are computed.', 'They always reduce the total number of gradient bytes.', 'They guarantee fewer network launches.', 'An earlier start may hide communication behind computation, though more buckets can increase overhead.'],
    ],
  },
  {
    id: 'ring-all-reduce', track: 'infra', rank: 5,
    title: 'Price a ring all-reduce',
    summary: 'Derive the bytes moved by each worker and separate the costs of starting transfers and sending data.',
    sections: [
      ['Walk the ring', 'Arrange N workers in a logical ring. Each worker divides its own S-byte gradient array into N equal chunks. During reduce-scatter, every worker sends one chunk to its neighbor and accumulates an incoming chunk each round. After N − 1 rounds each worker owns one fully summed chunk. All-gather circulates the completed chunks for another N − 1 rounds so every worker holds the whole sum.'],
      ['Count one direction', 'Each worker sends 2 × (N − 1) × S ÷ N bytes. For eight workers with 800 MB each, a chunk is 100 MB. Each worker sends 1,400 MB in 14 rounds and receives the same amount. Assume independent send and receive paths working simultaneously. At 50 GB/s per direction, the transfer component takes 28 milliseconds using decimal units.'],
      ['Include startup cost', 'If each round adds 5 microseconds of startup, add 70 microseconds for a total of 28.07 milliseconds. For an 80 KB array on the same ring, transfer takes just 2.8 microseconds. Startup dominates. A tree algorithm with fewer rounds could help on short messages. Real libraries select algorithms using message size and topology, so compare this estimate with a measured collective.'],
    ],
    terms: [
      ['Reduce-scatter', 'A reduction that leaves each worker with a distinct piece of the combined result.'],
      ['All-gather', 'A collective that gives every worker a copy of all the distributed pieces.'],
      ['Full duplex', 'The ability to send and receive at the same time.'],
    ],
    sources: [
      ['NVIDIA · NCCL bandwidth accounting', 'https://github.com/NVIDIA/nccl-tests/blob/master/doc/PERFORMANCE.md'],
      ['Andrew Gibiansky · Ring walkthrough', 'https://andrew.gibiansky.com/blog/machine-learning/baidu-allreduce/'],
    ],
    quiz: [
      ['Four workers each hold a 400 MB array. How much does each send in a ring all-reduce?', '600 MB', '300 MB', '1,200 MB', 'Each of two phases takes three rounds of 100 MB each. Counting both send and receive would double the result.'],
      ['A four-worker ring sends 600 MB per worker at 30 GB/s with 10 microseconds of startup per round. Estimate total time.', '20.06 ms', '20.03 ms', '40.06 ms', 'The transfer takes 20 ms, plus six rounds of 0.01 ms. Sends and receives overlap in this model.'],
      ['Why might a tree beat a ring for tiny arrays?', 'It can require fewer sequential rounds.', 'It eliminates every byte of data transfer.', 'It always uses a faster physical link.', 'At small sizes the startup cost per round can outweigh the time spent sending bytes.'],
    ],
  },
  {
    id: 'parallel-layout', track: 'infra', rank: 5,
    title: 'Map a training job onto 64 GPUs',
    summary: 'Combine three forms of parallelism and estimate how much of a balanced pipeline sits idle.',
    sections: [
      ['Split a model three ways', 'A model is too large for one GPU. Tensor parallelism splits operations within a layer across GPUs, requiring frequent exchanges during the layer. Pipeline parallelism places consecutive groups of layers on different stages and sends intermediate results between them. Data parallelism makes several copies of the partitioned model so each copy processes different examples.'],
      ['Place the busiest connections', 'Imagine eight servers with eight GPUs each. Assign one tensor group of eight to each server to keep frequent exchanges on fast local links. Use four successive servers as pipeline stages for one model copy. That consumes 32 GPUs, leaving another 32 for a second copy. Corresponding partitions in the two copies must still synchronize their gradients. Check traffic across the server network before choosing this layout.'],
      ['Calculate idle time', 'Split each copy’s batch into M smaller microbatches. In a simple balanced schedule, P stages run all forward passes and then all backward passes. Each phase needs M + P − 1 time slots, of which each stage works M. At P = 4 and M = 12, utilization is 12 ÷ 15 = 80%. Increasing to 27 microbatches raises it to 90%. At fixed batch size, smaller microbatches can also slow individual matrix operations. Measure step time.'],
    ],
    terms: [
      ['Tensor parallelism', 'Splitting the calculations of an individual layer across devices.'],
      ['Pipeline stage', 'A group of model layers assigned to one part of a pipeline.'],
      ['Microbatch', 'A subset of a batch that travels through the pipeline as one unit.'],
      ['Pipeline bubble', 'Idle stage time while a pipeline fills, drains or waits for work.'],
    ],
    sources: [
      ['Narayanan et al. · Megatron-LM', 'https://arxiv.org/pdf/2104.04473'],
      ['How to Scale Your Model · Training', 'https://jax-ml.github.io/scaling-book/training/'],
      ['NVIDIA · Matrix shapes and efficiency', 'https://docs.nvidia.com/deeplearning/performance/dl-performance-matrix-multiplication/index.html'],
    ],
    quiz: [
      ['A model copy uses 4 GPUs per tensor group and 4 pipeline stages. How many copies fit on 64 GPUs?', '4 copies', '8 copies', '16 copies', 'Each copy needs 4 × 4 = 16 GPUs. Divide 64 by 16.'],
      ['A balanced pipeline runs all forward passes before backward passes. With 5 stages and 16 microbatches, what fraction of stage time is idle?', '20%', '25%', '80%', 'Each stage works 16 of 20 slots. The four idle slots are 20% of total time.'],
      ['Why might adding microbatches at fixed total batch size fail to speed up the job?', 'Smaller matrix operations can use the GPU less efficiently.', 'Each new microbatch requires a new model replica.', 'The number of pipeline stages must increase equally.', 'Less idle time can be offset by slower execution per example. Measure the complete training step.'],
    ],
  },
]
