/* Guided lessons: step list, parts to grab, "Check my work" (compares your nets with the answer), "Show me" (builds it). */
(() => {
  const A = window.App, $ = s => document.querySelector(s), esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const ex = id => window.EXAMPLES.find(e => e.id === id).spec;
  const P = (ref, part, value, col, row, rot) => ({ ref, part, value, col, row, rot });
  const L = window.LESSONS = [
    { id: 'led', title: 'Light an LED', level: 'Start', goal: 'Make a switch turn an LED on, safely.', spec: ex('led'), parts: ['SW', 'R', 'LED', 'VDC', 'GND'],
      steps: ['Place the switch SW1, a 330 Ω resistor R1 and a red LED D1 in a row.', 'Wire SW1 pin 2 to R1 pin 1, and R1 pin 2 to the LED anode (A).', 'Connect SW1 pin 1 to a +9V power symbol and the LED cathode (K) to GND.', 'Press Check my work, then Play and click the switch.'] },
    { id: 'divider', title: 'Voltage divider', level: 'Beginner', goal: 'Halve 9 V with two equal resistors.', spec: ex('divider'), parts: ['R', 'VM', 'GND'],
      steps: ['Place two 10k resistors R1 and R2 stacked vertically, and a voltmeter VM1.', 'Join R1 pin 2, R2 pin 1 and VM1 + into the middle node.', 'R1 pin 1 goes to +9V; R2 pin 2 and VM1 − go to GND.', 'Check, Play, then change R2 to 20k and reset. Predict the reading first.'] },
    { id: 'rc', title: 'RC charging', level: 'Beginner', goal: 'Watch a capacitor charge through a resistor.', spec: ex('rc'), parts: ['SW', 'R', 'CP', 'VM', 'GND'],
      steps: ['Place SW1, a 10k resistor R1, a 100u capacitor C1 and voltmeter VM1.', 'Chain SW1 pin 2 to R1, then R1 to C1 + and VM1 +.', 'SW1 pin 1 to +5V; C1 − and VM1 − to GND.', 'Check, Play, close the switch. Time to 63% should be R × C = 1 s.'] },
    { id: 'transistor', title: 'Transistor switch', level: 'Intermediate', goal: 'Use a small current to switch a bigger one.', spec: ex('transistor'), parts: ['Q_NPN', 'R', 'LED', 'SW', 'GND'],
      steps: ['Place the parts shown in the finished circuit (use Show me for a peek).', 'Base resistor goes from the switch to the transistor base (B).', 'LED + its resistor sit between +V and the collector (C); emitter (E) to GND.', 'Check, Play and press the switch.'] },
    { id: 'flasher', title: '555 LED flasher', level: 'Intermediate', goal: 'Make a 555 timer blink an LED.', spec: ex('flasher'), parts: ['NE555', 'R', 'CP', 'LED', 'GND'],
      steps: ['Place the 555 (NE555), two resistors, two capacitors and an LED.', 'Pin 1 → GND, pin 8 and 4 → +V, pins 2 and 6 joined together.', 'Resistors from +V to pin 7, and pin 7 to pins 6/2; capacitor from pins 6/2 to GND.', 'Output (pin 3) drives the LED through a resistor. Check and Play.'] },
    { id: 'opamp', title: 'Inverting amplifier', level: 'Advanced', goal: 'Gain = −Rf / Rin with an op-amp.', spec: ex('opamp'), parts: ['LM358', 'R', 'GND'],
      steps: ['Place an LM358 and two resistors, Rin and Rf.', 'Rin goes to the − input (pin 2); Rf from the output (pin 1) back to pin 2.', 'The + input (pin 3) goes to GND. Power pins 8 and 4.', 'Check, then Play and scope the output.'] },
    { id: 'series', title: 'Series and parallel', level: 'Start', goal: 'Compare two resistors in series with two in parallel.',
      spec: { title: 'Series and parallel', parts: [P('R1', 'R', '1k', 0, 0), P('R2', 'R', '1k', 1, 0), P('R3', 'R', '1k', 0, 1), P('R4', 'R', '1k', 1, 1), P('VM1', 'VM', '', 2, 0), P('VM2', 'VM', '', 2, 1)],
        nets: [{ name: '+9V', pins: ['R1.1', 'R3.1', 'R4.1'] }, { name: 'M', pins: ['R1.2', 'R2.1', 'VM1.1'] }, { name: 'GND', pins: ['R2.2', 'R3.2', 'R4.2', 'VM1.2', 'VM2.2'] }, { name: 'P', pins: ['VM2.1'] }], notes: 'Two 1k in series = 2k. Two 1k in parallel = 500 Ω. Put an ammeter in each path to compare current.' },
      parts: ['R', 'VM', 'GND'], steps: ['Place four 1k resistors.', 'Join R1 and R2 end to end (series) between +9V and GND.', 'Join R3 and R4 side by side (both pin 1 to +9V, both pin 2 to GND).', 'Check, Play, and measure the current in each branch.'] },
    { id: 'nightlight', title: 'LDR night light', level: 'Intermediate', goal: 'Light turns on when it gets dark.',
      spec: { title: 'LDR night light', parts: [P('R1', 'R', '10k', 0, 0, 1), P('LDR1', 'LDR', '', 0, 1, 1), P('R2', 'R', '1k', 1, 0), P('Q1', 'Q_NPN', '2N3904', 2, 0), P('R3', 'R', '330', 3, 0), P('D1', 'LED', 'WHITE', 4, 0, 1)],
        nets: [{ name: '+9V', pins: ['R1.1', 'R3.1'] }, { name: 'SENSE', pins: ['R1.2', 'LDR1.1', 'R2.1'] }, { name: 'GND', pins: ['LDR1.2', 'Q1.3'] }, { name: 'B', pins: ['R2.2', 'Q1.1'] }, { name: 'A', pins: ['R3.2', 'D1.1'] }, { name: 'C', pins: ['D1.2', 'Q1.2'] }],
        notes: 'Dark = LDR resistance high = SENSE voltage high = transistor on = LED on. Drag the LDR light level down to try it.' },
      parts: ['R', 'LDR', 'Q_NPN', 'LED', 'GND'], steps: ['Make a divider: 10k from +9V to the sense node, LDR from sense to GND.', 'Sense node → 1k → transistor base.', 'LED + 330 from +9V to the collector; emitter to GND.', 'Check, Play, and drag the LDR light level down.'] },
    { id: 'dimmer', title: 'Potentiometer dimmer', level: 'Beginner', goal: 'Vary the LED brightness with a pot.',
      spec: { title: 'Pot dimmer', parts: [P('RV1', 'POT', '1k', 0, 0), P('D1', 'LED', 'RED', 1, 0, 1), P('R1', 'R', '220', 1, 1)],
        nets: [{ name: '+9V', pins: ['RV1.1'] }, { name: 'W', pins: ['RV1.3', 'D1.1'] }, { name: 'K', pins: ['D1.2', 'R1.1'] }, { name: 'GND', pins: ['R1.2', 'RV1.2'] }], notes: 'Turning the pot changes the voltage reaching the LED. The 220 Ω protects it at full brightness.' },
      parts: ['POT', 'LED', 'R', 'GND'], steps: ['Place a pot, an LED and a 220 resistor.', 'Pot ends to +9V and GND, wiper (W) to the LED anode.', 'LED cathode through the resistor to GND.', 'Check and Play, drag the wiper.'] },
    { id: 'motor', title: 'Motor with flyback diode', level: 'Intermediate', goal: 'Switch a motor with a transistor and protect it.',
      spec: { title: 'Motor driver', parts: [P('SW1', 'SW', 'SWITCH', 0, 0), P('R1', 'R', '1k', 1, 0), P('Q1', 'Q_NPN', '2N3904', 2, 0), P('M1', 'MOTOR', '', 3, 0, 1), P('D1', 'D', '1N4007', 4, 0, 1)],
        nets: [{ name: '+9V', pins: ['SW1.1', 'M1.1', 'D1.2'] }, { name: 'B1', pins: ['SW1.2', 'R1.1'] }, { name: 'B', pins: ['R1.2', 'Q1.1'] }, { name: 'C', pins: ['Q1.2', 'M1.2', 'D1.1'] }, { name: 'GND', pins: ['Q1.3'] }],
        notes: 'When the transistor turns off, the motor coil pushes current backwards. The diode across the motor gives that current a path.' },
      parts: ['MOTOR', 'Q_NPN', 'D', 'R', 'SW'], steps: ['Place switch, 1k, transistor, motor and a 1N4007 diode.', 'Switch → 1k → transistor base. Emitter to GND.', 'Motor between +9V and the collector.', 'Diode across the motor, stripe (cathode) to +9V.', 'Check and Play.'] },
    { id: 'relay', title: 'Relay and lamp', level: 'Intermediate', goal: 'Use a small circuit to switch a separate lamp circuit.',
      spec: { title: 'Relay and lamp', parts: [P('SW1', 'SW', 'SWITCH', 0, 0), P('R1', 'R', '1k', 1, 0), P('Q1', 'Q_NPN', '2N3904', 2, 0), P('K1', 'RELAY', '9V', 3, 0), P('D1', 'D', '1N4007', 4, 0, 1), P('LP1', 'LAMP', '', 5, 0, 1)],
        nets: [{ name: '+9V', pins: ['SW1.1', 'K1.1', 'D1.2', 'K1.3'] }, { name: 'S', pins: ['SW1.2', 'R1.1'] }, { name: 'B', pins: ['R1.2', 'Q1.1'] }, { name: 'COIL', pins: ['K1.2', 'Q1.2', 'D1.1'] }, { name: 'GND', pins: ['Q1.3', 'LP1.2'] }, { name: 'L', pins: ['K1.4', 'LP1.1'] }],
        notes: 'The coil circuit and the lamp circuit are separate; the relay joins them with a magnet. The diode across the coil absorbs the voltage spike when the coil switches off.' },
      parts: ['SW', 'R', 'Q_NPN', 'RELAY', 'D', 'LAMP', 'GND'], steps: ['Place switch, 1k, transistor, relay, diode and lamp.', 'Switch → 1k → transistor base; emitter to GND.', 'Relay coil (A1 to +9V, A2 to the collector) with the diode across it, stripe to +9V.', 'Relay COM to +9V, NO to the lamp, lamp to GND.', 'Check and Play.'] },
    { id: 'buzzer', title: '555 buzzer', level: 'Intermediate', goal: 'Make a tone with a 555 timer and a buzzer.',
      spec: { title: '555 buzzer', parts: [P('U1', 'NE555', '', 0, 0), P('R1', 'R', '1k', 1, 0, 1), P('R2', 'R', '10k', 1, 1, 1), P('C1', 'C', '100n', 2, 0, 1), P('BZ1', 'BUZZER', '', 3, 0, 1)],
        nets: [{ name: '+9V', pins: ['U1.8', 'U1.4', 'R1.1'] }, { name: 'D', pins: ['R1.2', 'R2.1', 'U1.7'] }, { name: 'T', pins: ['R2.2', 'U1.6', 'U1.2', 'C1.1'] }, { name: 'OUT', pins: ['U1.3', 'BZ1.1'] }, { name: 'GND', pins: ['U1.1', 'C1.2', 'BZ1.2'] }],
        notes: 'f ≈ 1.44 / ((R1 + 2·R2) × C) ≈ 680 Hz. Change C1 to 10n and listen to the pitch go up.' },
      parts: ['NE555', 'R', 'C', 'BUZZER', 'GND'], steps: ['Place the 555, 1k, 10k, 100n capacitor and a buzzer.', 'Pin 1 to GND, pins 8 and 4 to +9V, pins 2 and 6 joined.', 'R1 from +9V to pin 7, R2 from pin 7 to pin 6, C1 from pin 6 to GND.', 'Pin 3 to the buzzer +, buzzer − to GND. Check and Play.'] },
    { id: 'comparator', title: 'Op-amp comparator', level: 'Intermediate', goal: 'Compare a light sensor with a reference voltage.',
      spec: { title: 'Comparator', parts: [P('U1', 'LM358', '', 0, 0), P('R1', 'R', '10k', 1, 0, 1), P('LDR1', 'LDR', '', 1, 1, 1), P('R2', 'R', '10k', 2, 0, 1), P('R3', 'R', '10k', 2, 1, 1), P('R4', 'R', '330', 3, 0), P('D1', 'LED', 'GREEN', 4, 0, 1)],
        nets: [{ name: '+9V', pins: ['U1.8', 'R1.1', 'R2.1'] }, { name: 'SENSE', pins: ['R1.2', 'LDR1.1', 'U1.3'] }, { name: 'REF', pins: ['R2.2', 'R3.1', 'U1.2'] }, { name: 'OUT', pins: ['U1.1', 'R4.1'] }, { name: 'A', pins: ['R4.2', 'D1.1'] }, { name: 'GND', pins: ['U1.4', 'LDR1.2', 'R3.2', 'D1.2'] }],
        notes: 'No feedback: the output slams to one rail or the other. When SENSE is above REF the output goes high and the LED lights.' },
      parts: ['LM358', 'R', 'LDR', 'LED', 'GND'], steps: ['Place the LM358, three 10k resistors, an LDR, a 330 and an LED.', 'Sensor divider: 10k from +9V to SENSE, LDR from SENSE to GND, SENSE to pin 3 (+).', 'Reference divider: two 10k, middle to pin 2 (−).', 'Pin 8 to +9V, pin 4 to GND. Output pin 1 → 330 → LED → GND. Check and Play.'] },
    { id: 'seg7', title: '7-segment digit', level: 'Beginner', goal: 'Light segments a, b, g, e and d to show a 2.',
      spec: { title: '7-segment 2', parts: [P('R1', 'R', '330', 0, 0), P('R2', 'R', '330', 0, 1), P('R3', 'R', '330', 0, 2), P('R4', 'R', '330', 0, 3), P('R5', 'R', '330', 0, 4), P('DS1', 'SEG7', 'SEG7', 1, 2)],
        nets: [{ name: '+5V', pins: ['R1.1', 'R2.1', 'R3.1', 'R4.1', 'R5.1'] }, { name: 'a', pins: ['R1.2', 'DS1.7'] }, { name: 'b', pins: ['R2.2', 'DS1.6'] }, { name: 'g', pins: ['R3.2', 'DS1.10'] }, { name: 'e', pins: ['R4.2', 'DS1.1'] }, { name: 'd', pins: ['R5.2', 'DS1.2'] }, { name: 'GND', pins: ['DS1.3', 'DS1.8'] }],
        notes: 'Each segment is an LED, so each needs its own resistor. The common pins (COM) go to ground. Add resistors to c and f to make an 8.' },
      parts: ['R', 'SEG7', 'GND'], steps: ['Place five 330 resistors and a 7-segment display.', 'Each resistor goes from +5V to one segment pin: a(7), b(6), g(10), e(1), d(2).', 'Both COM pins (3 and 8) go to GND.', 'Check and Play: you should see a 2.'] },
    { id: 'latch', title: 'Push-button latch', level: 'Advanced', goal: 'Two transistors remember which button was pressed last.',
      spec: { title: 'Transistor latch', parts: [P('R1', 'R', '1k', 0, 0, 1), P('R2', 'R', '330', 3, 0, 1), P('D1', 'LED', 'GREEN', 3, 1, 1), P('Q1', 'Q_NPN', '2N3904', 1, 1), P('Q2', 'Q_NPN', '2N3904', 2, 1), P('R3', 'R', '10k', 1, 2), P('R4', 'R', '10k', 2, 2), P('SET', 'SW_PUSH', '', 0, 3), P('RST', 'SW_PUSH', '', 3, 3)],
        nets: [{ name: '+9V', pins: ['R1.1', 'R2.1'] }, { name: 'C1', pins: ['R1.2', 'Q1.2', 'R3.1'] }, { name: 'A', pins: ['R2.2', 'D1.1'] }, { name: 'C2', pins: ['D1.2', 'Q2.2', 'R4.1'] }, { name: 'B2', pins: ['R3.2', 'Q2.1', 'RST.1'] }, { name: 'B1', pins: ['R4.2', 'Q1.1', 'SET.1'] }, { name: 'GND', pins: ['Q1.3', 'Q2.3', 'SET.2', 'RST.2'] }],
        notes: 'Q1 and Q2 each switch the other one off (cross-coupling). SET turns the LED on and it stays on after you let go; RESET turns it off. This is a 1-bit memory.' },
      parts: ['Q_NPN', 'R', 'LED', 'SW_PUSH', 'GND'], steps: ['Place two transistors, 1k, 330, two 10k, an LED and two push buttons.', 'Q1 collector → 10k → Q2 base, and Q2 collector → 10k → Q1 base.', 'Both emitters to GND; each collector to +9V through its own resistor (the LED sits in Q2\'s).', 'SET button from Q1 base to GND; RESET from Q2 base to GND.', 'Check, Play: press SET then release, the LED stays on. Press RESET.'] },
    { id: 'rectifier', title: 'Half-wave rectifier', level: 'Intermediate', goal: 'Turn AC into pulses of DC.',
      spec: { title: 'Half-wave rectifier', parts: [P('V1', 'VAC', '12 50', 0, 0, 1), P('D1', 'D', '1N4007', 1, 0), P('R1', 'R', '1k', 2, 0, 1), P('SC1', 'SCOPE', '', 3, 0)],
        nets: [{ name: 'AC', pins: ['V1.1', 'D1.1'] }, { name: 'OUT', pins: ['D1.2', 'R1.1', 'SC1.1'] }, { name: 'GND', pins: ['V1.2', 'R1.2', 'SC1.3'] }], notes: 'Only the positive half of each cycle gets through the diode. Add a capacitor across R1 to smooth it.' },
      parts: ['VAC', 'D', 'R', 'SCOPE', 'GND'], steps: ['Place an AC source, a diode, a 1k load and a scope.', 'AC pin 1 → diode anode; diode cathode → load and scope CH1.', 'AC pin 2, load and scope GND to ground.', 'Check, Play, press Auto on the scope.'] },
    { id: 'bridge', title: 'Bridge rectifier', level: 'Intermediate', goal: 'Use both halves of the AC wave.',
      spec: { title: 'Bridge rectifier', parts: [P('V1', 'VAC', '12 50', 0, 0, 1), P('BR1', 'BRIDGE', 'DB107', 1, 0), P('C1', 'CP', '470u', 2, 0, 1), P('R1', 'R', '1k', 3, 0, 1), P('SC1', 'SCOPE', '', 4, 0)],
        nets: [{ name: 'A1', pins: ['V1.1', 'BR1.1'] }, { name: 'A2', pins: ['V1.2', 'BR1.2'] }, { name: 'OUT', pins: ['BR1.3', 'C1.1', 'R1.1', 'SC1.1'] }, { name: 'GND', pins: ['BR1.4', 'C1.2', 'R1.2', 'SC1.3'] }], notes: 'The ~ pins take the AC. + and − give DC. The capacitor smooths the ripple; try 100u and watch the ripple grow.' },
      parts: ['VAC', 'BRIDGE', 'CP', 'R', 'SCOPE', 'GND'], steps: ['Place AC source, bridge, 470u capacitor, 1k load and scope.', 'AC pins go to the two ~ pins of the bridge.', 'Bridge + to capacitor +, load and CH1; bridge − to GND.', 'Check, Play, Auto on the scope.'] },
    { id: 'transformer', title: 'Transformer step-down', level: 'Intermediate', goal: 'Reduce mains-style AC to a safe voltage.',
      spec: { title: 'Transformer', parts: [P('V1', 'VAC', '24 50', 0, 0, 1), P('T1', 'TRANSFORMER', '2:1', 1, 0), P('R1', 'R', '100', 2, 0, 1), P('SC1', 'SCOPE', '', 3, 0)],
        nets: [{ name: 'P1', pins: ['V1.1', 'T1.1'] }, { name: 'GND', pins: ['V1.2', 'T1.2', 'T1.4', 'R1.2', 'SC1.3'] }, { name: 'S', pins: ['T1.3', 'R1.1', 'SC1.1'] }], notes: 'A 2:1 ratio halves the voltage (24 V in, 12 V out). Keep to low voltages when you build it for real.' },
      parts: ['VAC', 'TRANSFORMER', 'R', 'SCOPE', 'GND'], steps: ['Place source, transformer, load and scope.', 'Source across P1/P2; secondary S1 to load, S2 to GND.', 'Check, Play, compare input and output amplitude.'] },
    { id: 'inverter', title: 'Build an inverter', level: 'Advanced', goal: 'Make AC from a DC battery, without the ready-made part.',
      spec: { title: 'Simple inverter', parts: [P('U1', 'NE555', '', 0, 0), P('R1', 'R', '1k', 1, 0), P('R2', 'R', '47k', 1, 1), P('C1', 'CP', '1u', 2, 0, 1), P('Q1', 'Q_NPN', '2N3904', 3, 0), P('T1', 'TRANSFORMER', '1:2', 4, 0), P('D1', 'D', '1N4007', 4, 1, 1), P('RL1', 'R', '220', 5, 1, 1), P('SC1', 'SCOPE', '', 5, 0)],
        nets: [{ name: '+12V', pins: ['U1.8', 'U1.4', 'R1.1', 'T1.1', 'D1.2'] }, { name: 'D', pins: ['R1.2', 'R2.1', 'U1.7'] }, { name: 'T', pins: ['R2.2', 'U1.6', 'U1.2', 'C1.1'] }, { name: 'GND', pins: ['U1.1', 'C1.2', 'Q1.3', 'T1.4', 'SC1.3', 'RL1.2'] }, { name: 'B', pins: ['U1.3', 'Q1.1'] }, { name: 'C', pins: ['Q1.2', 'T1.2', 'D1.1'] }, { name: 'AC', pins: ['T1.3', 'SC1.1', 'RL1.1'] }],
        notes: '1) The 555 makes a square wave. 2) The transistor chops the DC through the transformer primary (the diode catches the voltage spike when it switches off). 3) The transformer steps it up. A real inverter uses a push-pull or H-bridge pair for both half-cycles. Use only 12 V; never connect mains.' },
      parts: ['NE555', 'R', 'CP', 'Q_NPN', 'TRANSFORMER', 'SCOPE', 'GND'], steps: ['Build the 555 oscillator (like the flasher) at about 50 Hz.', 'Pin 3 drives a transistor base through a resistor.', 'Transistor collector pulls the transformer primary to GND; the other end goes to +12V.', 'Scope the secondary. Stretch: add a second transistor for push-pull.'] }
  ];
  let cur = null; const st = { done: {} };
  const norm = s => s.replace(/^(\+|-)?\d+V$/i, m => m.toUpperCase());
  A.lessonMap = lesson => { const cnt = {}, out = {}; lesson.spec.parts.forEach(sp => { const k = cnt[sp.part] = (cnt[sp.part] || 0); cnt[sp.part]++; const l = A.doc.parts.filter(p => p.def === sp.part); if (l[k]) out[sp.ref] = l[k]; }); return out; };
  A.lessonCheck = (lesson) => { const nets = A.nets(), where = new Map(), miss = [], LM = A.lessonMap(lesson), tk = k => { const i = k.lastIndexOf('.'), r = k.slice(0, i); return LM[r] ? LM[r].ref + k.slice(i) : k; };
    lesson = Object.assign({}, lesson, { spec: Object.assign({}, lesson.spec, { nets: lesson.spec.nets.map(n => Object.assign({}, n, { pins: n.pins.map(tk) })) }) });
    nets.forEach((n, i) => { n.pins.forEach(p => where.set(p.inst.ref + '.' + p.n, i)); });
    const pn = new Map(); nets.forEach((n, i) => n.powerPins.forEach(p => pn.set(i, (n.name || '').toUpperCase())));
    const byName = {};
    lesson.spec.nets.forEach(sn => {
      const ids = sn.pins.map(k => where.get(k)); const power = /^(GND|[+-]?\d+(\.\d+)?V|VCC|VDD)$/i.test(sn.name);
      const absent = sn.pins.filter((k, i) => ids[i] === undefined); if (absent.length) { miss.push('Missing part or pin: ' + absent.join(', ')); return; }
      if (new Set(ids).size > 1 && sn.pins.length > 1) miss.push('Not joined: ' + sn.pins.join(', ') + ' should be on the same wire');
      if (power) { if (!pn.has(ids[0]) || pn.get(ids[0]) !== sn.name.toUpperCase()) miss.push(sn.pins[0] + ' should connect to ' + sn.name); }
      (byName[power ? sn.name.toUpperCase() : sn.name] = byName[power ? sn.name.toUpperCase() : sn.name] || []).push(ids[0]);
    });
    const seen = new Map(); lesson.spec.nets.forEach(sn => { const id = where.get(sn.pins[0]); if (id === undefined) return; const key = /^(GND|[+-]?\d+(\.\d+)?V)$/i.test(sn.name) ? sn.name.toUpperCase() : sn.name; if (seen.has(id) && seen.get(id) !== key) miss.push('Short: ' + seen.get(id) + ' and ' + key + ' are touching'); seen.set(id, key); });
    const pos = {}; nets.forEach(n => n.pins.forEach(p => pos[p.inst.ref + '.' + p.n] = { x: p.x, y: p.y }));
    A._lessonMarks = [...new Set(miss.join(' ').match(/[A-Za-z]+\d*\.\d+/g) || [])].map(k => pos[k]).filter(Boolean);
    return [...new Set(miss)]; };
  const render = () => { let h = $('#lessonBox'); if (!cur) { if (h) h.remove(); return; }
    if (!h) { h = document.createElement('div'); h.id = 'lessonBox'; $('#lib').insertBefore(h, $('#lib .pane-head').nextSibling); }
    const n = cur.steps.length, d = cur.steps.filter((_, i) => st.done[cur.id + i]).length;
    h.innerHTML = `<div class="lsn"><div class="row"><b>${esc(cur.title)}</b><button class="small" id="lsX">Exit</button></div><div class="note">${esc(cur.goal)}</div><div class="bar"><i style="width:${Math.round(100 * d / n)}%"></i></div>
      <div class="note">Parts: ${cur.parts.map(p => `<button class="small lsp" data-p="${esc(p)}">${esc(p)}</button>`).join(' ')}</div>
      <ol>${cur.steps.map((s, i) => `<li><label><input type="checkbox" data-s="${i}" ${st.done[cur.id + i] ? 'checked' : ''}> ${esc(s)}</label></li>`).join('')}</ol>
      <div class="row"><button class="small" id="lsGuide">Guide me</button><button class="small" id="lsCheck">Check my work</button><button class="small" id="lsShow">Show me</button><button class="small" id="lsAI">Ask AI</button></div><div id="lsMsg" class="note"></div></div>`;
    h.querySelector('#lsX').onclick = () => { cur = null; A.coachStop && A.coachStop(); render(); };
    h.querySelector('#lsGuide').onclick = () => A.coachStart && A.coachStart(cur);
    h.querySelectorAll('.lsp').forEach(b => b.onclick = () => { const q = $('#q'); q.value = b.dataset.p; q.dispatchEvent(new Event('input')); });
    h.querySelectorAll('[data-s]').forEach(c => c.onchange = () => { st.done[cur.id + c.dataset.s] = c.checked; render(); });
    h.querySelector('#lsCheck').onclick = () => { const m = A.lessonCheck(cur); A.S.marks = m.length ? (A._lessonMarks || []) : []; A.render(); $('#lsMsg').innerHTML = m.length ? '<b>Not yet:</b><br>' + m.slice(0, 6).map(esc).join('<br>') : '✅ Matches the answer. Press Play!'; if (!m.length) cur.steps.forEach((_, i) => st.done[cur.id + i] = true); if (!m.length) setTimeout(render, 0); };
    h.querySelector('#lsShow').onclick = async () => { try { await A.buildFromSpec(JSON.parse(JSON.stringify(cur.spec)), { replace: true }); A.runCheck(); } catch (e) { A.toast('Could not build it'); } };
    h.querySelector('#lsAI').onclick = () => { A.aiDialog && A.aiDialog(); }; };
  A.startLesson = (id) => { cur = L.find(l => l.id === id); A.projects.newProject(cur.title); A.libOpen && A.libOpen(true); render(); A.coachStart && A.coachStart(cur); };
  A.examplesDialog = () => { const host = $('#modalHost');
    host.innerHTML = `<div class="back"><div class="modal"><header><b>Guided lessons</b><button id="exX" class="small">Close</button></header><div class="mb"><p class="note">Pick a lesson. You get a parts list and steps; Check my work compares your circuit with the answer, and Show me builds it for you.</p><div class="exgrid">${L.map(e => `<button class="excard" data-ex="${e.id}"><span class="lv">${esc(e.level)}</span><b>${esc(e.title)}</b><span>${esc(e.goal)}</span></button>`).join('')}</div></div></div></div>`;
    $('#exX').onclick = () => host.innerHTML = ''; host.querySelectorAll('[data-ex]').forEach(b => b.onclick = () => { host.innerHTML = ''; A.startLesson(b.dataset.ex); }); };
})();
