/* More guided lessons, then sorts the whole list: Start, Beginner, Intermediate, Advanced. */
(() => {
  const L = window.LESSONS, A = window.App;
  const P = (ref, part, value, col, row, rot) => ({ ref, part, value, col, row, rot });
  const N = (name, ...pins) => ({ name, pins });
  const add = (id, title, level, goal, parts, steps, title2, ps, nets, notes, p, w) => {
    L.push({ id, title, level, goal, parts, steps, spec: { title: title2, parts: ps, nets, notes }, physics: p, watch: w });
  };
  /* ---------- Start ---------- */
  add('ohm', "Ohm's law", 'Start', 'Measure the current through a resistor and check V = I × R.', ['R', 'AM', 'GND'],
    ['Place a 1k resistor R1 and an ammeter AM1.', 'R1 pin 1 to +9V; R1 pin 2 to AM1 +.', 'AM1 − to GND.', 'Check, Play: expect 9 V / 1 kΩ = 9 mA. Change R1 to 2k and predict first.'], "Ohm's law",
    [P('R1', 'R', '1k', 0, 0), P('AM1', 'AM', '', 1, 0)], [N('+9V', 'R1.1'), N('X', 'R1.2', 'AM1.1'), N('GND', 'AM1.2')], 'I = V / R. Double the resistance and the current halves.',
    ['Voltage is the push, current is the flow and resistance is the opposition. Ohm\'s law links them: V = I × R.', 'Rearranged: I = V / R. With 9 V across 1 kΩ the current is 9 mA.'], 'The ammeter reads 9 mA. Change R1 and see I = 9 / R each time.');
  add('parled', 'Two LEDs in parallel', 'Start', 'Light two LEDs, each with its own resistor.', ['R', 'LED', 'GND'],
    ['Place two 330 resistors and two LEDs.', 'Each resistor goes from +9V to an LED anode.', 'Both LED cathodes go to GND.', 'Check and Play. Remove one LED: the other stays lit.'], 'Parallel LEDs',
    [P('R1', 'R', '330', 0, 0), P('D1', 'LED', 'RED', 1, 0, 1), P('R2', 'R', '330', 0, 1), P('D2', 'LED', 'GREEN', 1, 1, 1)],
    [N('+9V', 'R1.1', 'R2.1'), N('A', 'R1.2', 'D1.1'), N('B', 'R2.2', 'D2.1'), N('GND', 'D1.2', 'D2.2')], 'Each branch has its own resistor, so each LED gets its own safe current.',
    ['In parallel every branch gets the full supply voltage, and the currents add up.', 'Each LED needs its own resistor, because LEDs are never exactly alike and one would hog the current.'], 'Both LEDs glow. The supply gives about 21 mA to each, so 42 mA in total.');
  add('ledser', 'Two LEDs in series', 'Start', 'Run two LEDs from one resistor.', ['R', 'LED', 'GND'],
    ['Place a 270 resistor and two LEDs.', '+9V → resistor → LED1 anode.', 'LED1 cathode → LED2 anode, LED2 cathode → GND.', 'Check and Play.'], 'Series LEDs',
    [P('R1', 'R', '270', 0, 0), P('D1', 'LED', 'RED', 1, 0, 1), P('D2', 'LED', 'GREEN', 2, 0, 1)],
    [N('+9V', 'R1.1'), N('A', 'R1.2', 'D1.1'), N('M', 'D1.2', 'D2.1'), N('GND', 'D2.2')], 'I = (9 − 2 − 2) / 270 ≈ 18 mA flows through both.',
    ['In series the same current flows through every part, and the voltages add. Two LEDs drop about 4 V together.', 'The resistor takes the rest: (9 − 4) / 270 ≈ 18 mA. One resistor serves both LEDs, which saves energy compared with parallel.'], 'Both LEDs light with the same current. Remove one and the other goes out.');
  add('pushled', 'Push-button light', 'Start', 'A button that only lights the LED while pressed.', ['SW_PUSH', 'R', 'LED', 'GND'],
    ['Place a push button, 330 resistor and LED.', '+9V → button → resistor → LED anode.', 'LED cathode → GND.', 'Check, Play, hold the button.'], 'Push button',
    [P('SW1', 'SW_PUSH', '', 0, 0), P('R1', 'R', '330', 1, 0), P('D1', 'LED', 'RED', 2, 0, 1)],
    [N('+9V', 'SW1.1'), N('A', 'SW1.2', 'R1.1'), N('B', 'R1.2', 'D1.1'), N('GND', 'D1.2')], 'A push button is a momentary switch: closed only while you press.',
    ['A switch completes or breaks the loop that current needs. A push button is normally open (NO): it only conducts while pressed.', 'Door bells and keyboards use this kind of switch.'], 'The LED is on only while you hold the button.');
  add('spdt', 'Two-way switch', 'Start', 'Choose between a red and a green LED with one switch.', ['SW_SPDT', 'R', 'LED', 'GND'],
    ['Place an SPDT switch, two 330 resistors and two LEDs.', '+9V to the switch COM (pin 1).', 'NO (pin 2) → resistor → red LED; NC (pin 3) → resistor → green LED.', 'LED cathodes to GND. Check and Play.'], 'Changeover switch',
    [P('SW1', 'SW_SPDT', '', 0, 0), P('R1', 'R', '330', 1, 0), P('D1', 'LED', 'RED', 2, 0, 1), P('R2', 'R', '330', 1, 1), P('D2', 'LED', 'GREEN', 2, 1, 1)],
    [N('+9V', 'SW1.1'), N('N', 'SW1.2', 'R1.1'), N('C', 'SW1.3', 'R2.1'), N('A', 'R1.2', 'D1.1'), N('B', 'R2.2', 'D2.1'), N('GND', 'D1.2', 'D2.2')], 'SPDT = single pole, double throw: COM connects to either NO or NC.',
    ['A single-pole double-throw switch has one common terminal that connects to one of two others.', 'Stair lights use two of these so either switch can turn the light on or off.'], 'Toggle the switch: the lit LED swaps colour.');
  add('fuse', 'Fuse protection', 'Start', 'A fuse that protects a lamp circuit.', ['FUSE', 'LAMP', 'GND'],
    ['Place a fuse F1 and a lamp LP1.', '+9V → fuse → lamp → GND.', 'Check and Play.', 'Replace the fuse value with a small number such as 10m and Play again.'], 'Fuse',
    [P('F1', 'FUSE', '1A', 0, 0), P('LP1', 'LAMP', '', 1, 0, 1)], [N('+9V', 'F1.1'), N('X', 'F1.2', 'LP1.1'), N('GND', 'LP1.2')], 'A fuse is a deliberate weak link: it melts first and opens the circuit.',
    ['Too much current heats wire. A fuse has a thin element that melts at its rating, so it opens the circuit before the wiring catches fire.', 'Always put the fuse in series, on the live side, close to the supply.'], 'The lamp runs. With a very small fuse rating the fuse blows and the lamp goes out.');
  add('parres', 'Current sharing', 'Start', 'See how current splits between two resistors.', ['R', 'AM', 'GND'],
    ['Place R1 = 1k, R2 = 2k and two ammeters.', 'Both resistors from +9V, each followed by an ammeter.', 'Ammeters to GND.', 'Check, Play: the smaller resistor carries more current.'], 'Current sharing',
    [P('R1', 'R', '1k', 0, 0), P('AM1', 'AM', '', 1, 0), P('R2', 'R', '2k', 0, 1), P('AM2', 'AM', '', 1, 1)],
    [N('+9V', 'R1.1', 'R2.1'), N('A', 'R1.2', 'AM1.1'), N('B', 'R2.2', 'AM2.1'), N('GND', 'AM1.2', 'AM2.2')], 'I1 = 9 mA, I2 = 4.5 mA. The total is 13.5 mA.',
    ['Each parallel branch has 9 V across it, so each current is I = V / R.', 'The smaller resistance gets the bigger share: current takes the easy path, but it uses both.'], 'AM1 reads 9 mA and AM2 reads 4.5 mA.');
  /* ---------- Beginner ---------- */
  add('ldrdiv', 'Light sensor divider', 'Beginner', 'Turn brightness into a voltage.', ['R', 'LDR', 'VM', 'GND'],
    ['Place a 10k resistor, an LDR and a voltmeter.', '+9V → 10k → middle node → LDR → GND.', 'Voltmeter across the LDR.', 'Check, Play, drag the light level.'], 'LDR divider',
    [P('R1', 'R', '10k', 0, 0, 1), P('LDR1', 'LDR', '', 0, 1, 1), P('VM1', 'VM', '', 1, 1)],
    [N('+9V', 'R1.1'), N('MID', 'R1.2', 'LDR1.1', 'VM1.1'), N('GND', 'LDR1.2', 'VM1.2')], 'Bright light = low LDR resistance = low voltage.',
    ['An LDR changes resistance with light. In a divider this turns light into a voltage a circuit can use.', 'Bright: LDR small, so the output is low. Dark: LDR large, so the output is high.'], 'Drag the light level and watch the voltmeter change.');
  add('ntc', 'Temperature sensor divider', 'Beginner', 'Turn temperature into a voltage with a thermistor.', ['R', 'NTC', 'VM', 'GND'],
    ['Place a 10k resistor, an NTC thermistor and a voltmeter.', '+9V → 10k → middle node → NTC → GND.', 'Voltmeter across the NTC.', 'Check, Play, change the temperature.'], 'Thermistor divider',
    [P('R1', 'R', '10k', 0, 0, 1), P('RT1', 'NTC', '10k NTC', 0, 1, 1), P('VM1', 'VM', '', 1, 1)],
    [N('+9V', 'R1.1'), N('MID', 'R1.2', 'RT1.1', 'VM1.1'), N('GND', 'RT1.2', 'VM1.2')], 'NTC = negative temperature coefficient: hotter means lower resistance.',
    ['A thermistor is a resistor whose value changes strongly with temperature. An NTC falls as it warms.', 'In a divider the output voltage therefore falls as the temperature rises.'], 'At 25 °C both resistors are 10k, so the output is 4.5 V.');
  add('capled', 'Capacitor delay light', 'Beginner', 'A capacitor keeps an LED lit after you let go.', ['SW_PUSH', 'R', 'CP', 'LED', 'GND'],
    ['Place a push button, 100 Ω, 470u capacitor, 1k and an LED.', '+9V → button → 100 Ω → capacitor + node.', 'From that node: 1k → LED → GND.', 'Capacitor − to GND. Press, release and watch it fade.'], 'Capacitor delay',
    [P('SW1', 'SW_PUSH', '', 0, 0), P('R1', 'R', '100', 1, 0), P('C1', 'CP', '470u', 2, 0, 1), P('R2', 'R', '1k', 3, 0), P('D1', 'LED', 'RED', 4, 0, 1)],
    [N('+9V', 'SW1.1'), N('N', 'SW1.2', 'R1.1'), N('CAP', 'R1.2', 'C1.1', 'R2.1'), N('A', 'R2.2', 'D1.1'), N('GND', 'C1.2', 'D1.2')], 'The capacitor discharges through the LED with time constant ≈ 1 kΩ × 470 µF ≈ 0.5 s.',
    ['A capacitor stores charge, so it can supply current for a short time after the source is gone.', 'It discharges through the LED branch with τ = R × C, so the light fades over a second or two.'], 'Press the button, release it: the LED fades out slowly.');
  add('lowpass', 'RC low-pass filter', 'Beginner', 'Pass slow signals and block fast ones.', ['VAC', 'R', 'C', 'SCOPE', 'GND'],
    ['Place an AC source, 1.6k resistor and 100n capacitor.', 'Source → resistor → output node → capacitor → GND.', 'Check, Play and compare input and output with the scope.', 'Try changing the source frequency.'], 'Low-pass filter',
    [P('V1', 'VAC', '5', 0, 0), P('R1', 'R', '1.6k', 1, 0), P('C1', 'C', '100n', 2, 0, 1)], [N('IN', 'V1.1', 'R1.1'), N('OUT', 'R1.2', 'C1.1'), N('GND', 'V1.2', 'C1.2')], 'fc = 1 / (2πRC) ≈ 1 kHz.',
    ['A capacitor shorts out fast signals and ignores slow ones. Putting it across the output removes high frequencies.', 'The cut-off is fc = 1 / (2πRC) ≈ 1 kHz here. Audio tone controls and smoothing circuits use this.'], 'Below 1 kHz the output matches the input; far above it, the output shrinks.');
  add('revprot', 'Reverse-polarity protection', 'Beginner', 'A diode stops a battery connected backwards.', ['D', 'R', 'LED', 'GND'],
    ['Place a 1N4007, 330 resistor and an LED.', '+9V → diode anode; diode cathode → resistor.', 'Resistor → LED → GND.', 'Check and Play. Swap the supply polarity in your head: the diode blocks it.'], 'Reverse protection',
    [P('D1', 'D', '1N4007', 0, 0), P('R1', 'R', '330', 1, 0), P('D2', 'LED', 'RED', 2, 0, 1)], [N('+9V', 'D1.1'), N('A', 'D1.2', 'R1.1'), N('B', 'R1.2', 'D2.1'), N('GND', 'D2.2')], 'The diode costs about 0.7 V but protects the circuit from a backwards battery.',
    ['A diode conducts in one direction only. In series with the supply it blocks a reversed battery.', 'The price is a 0.7 V drop, so the LED sees 0.7 V less.'], 'The LED works normally on 9 V with slightly less current.');
  add('speaker', 'Sound from AC', 'Beginner', 'Drive a speaker with an audio-frequency signal.', ['VAC', 'R', 'SPEAKER', 'GND'],
    ['Place an AC source, 100 Ω resistor and a speaker.', 'Source → resistor → speaker +.', 'Speaker − and source pin 2 to GND.', 'Check and Play. Change the frequency to change the pitch.'], 'Speaker tone',
    [P('V1', 'VAC', '3 440', 0, 0), P('R1', 'R', '100', 1, 0), P('SP1', 'SPEAKER', '8', 2, 0)], [N('IN', 'V1.1', 'R1.1'), N('S', 'R1.2', 'SP1.1'), N('GND', 'V1.2', 'SP1.2')], 'A 440 Hz signal makes the note A.',
    ['A speaker is a coil in a magnetic field. Alternating current moves the cone back and forth, which makes sound.', 'The pitch is the frequency: 440 Hz is the musical A. Double it for one octave higher.'], 'The scope across the speaker shows a 440 Hz wave.');
  /* ---------- Intermediate ---------- */
  add('pnp', 'PNP transistor switch', 'Intermediate', 'Switch the supply side with a PNP transistor.', ['Q_PNP', 'R', 'SW', 'LED', 'GND'],
    ['Place a PNP transistor, 1k, 330, an LED and a switch.', 'Emitter (E) to +9V.', 'Base through 1k and the switch to GND.', 'Collector → 330 → LED → GND. Check and Play.'], 'PNP switch',
    [P('Q1', 'Q_PNP', '2N3906', 1, 0), P('R1', 'R', '1k', 0, 0), P('SW1', 'SW', 'SWITCH', 0, 1), P('R2', 'R', '330', 2, 0), P('D1', 'LED', 'RED', 3, 0, 1)],
    [N('+9V', 'Q1.3'), N('B', 'Q1.1', 'R1.2'), N('S', 'R1.1', 'SW1.1'), N('GND', 'SW1.2', 'D1.2'), N('C', 'Q1.2', 'R2.1'), N('A', 'R2.2', 'D1.1')], 'A PNP turns on when its base is pulled below the emitter.',
    ['A PNP is the mirror of an NPN: current flows out of the base to turn it on, and it switches the positive side of the load.', 'Pulling the base towards 0 V (about 0.7 V below the emitter) turns it on.'], 'Close the switch: the LED lights. Open it: it goes out.');
  add('mosfet', 'MOSFET switch', 'Intermediate', 'Switch a lamp with a voltage on the gate.', ['Q_NMOS', 'R', 'SW', 'LAMP', 'GND'],
    ['Place an N-MOSFET, switch, 10k and a lamp.', 'Switch from +9V to the gate (G); 10k from gate to GND.', 'Lamp between +9V and the drain (D).', 'Source (S) to GND. Check and Play.'], 'MOSFET switch',
    [P('SW1', 'SW', 'SWITCH', 0, 0), P('R1', 'R', '10k', 1, 0, 1), P('Q1', 'Q_NMOS', '2N7000', 2, 0), P('LP1', 'LAMP', '', 3, 0, 1)],
    [N('+9V', 'SW1.1', 'LP1.1'), N('G', 'SW1.2', 'R1.1', 'Q1.1'), N('GND', 'R1.2', 'Q1.3'), N('D', 'Q1.2', 'LP1.2')], 'The gate takes almost no current, only a voltage.',
    ['A MOSFET is controlled by voltage, not current. Above about 2 V on the gate the channel conducts between drain and source.', 'The 10k pull-down stops the gate floating when the switch is open.'], 'Close the switch: the lamp lights. The gate draws almost no current.');
  add('darl', 'Darlington touch switch', 'Intermediate', 'Two transistors in one give huge current gain.', ['Q_DARL_NPN', 'R', 'SW', 'LED', 'GND'],
    ['Place a Darlington (TIP120), 100k, 330 and an LED.', 'Switch + 100k from +9V to the base.', 'LED and 330 from +9V to the collector.', 'Emitter to GND. Check and Play.'], 'Darlington switch',
    [P('SW1', 'SW', 'SWITCH', 0, 0), P('R1', 'R', '100k', 1, 0), P('Q1', 'Q_DARL_NPN', 'TIP120', 2, 0), P('R2', 'R', '330', 3, 0), P('D1', 'LED', 'RED', 4, 0, 1)],
    [N('+9V', 'SW1.1', 'R2.1'), N('S', 'SW1.2', 'R1.1'), N('B', 'R1.2', 'Q1.1'), N('A', 'R2.2', 'D1.1'), N('C', 'D1.2', 'Q1.2'), N('GND', 'Q1.3')], 'Gain ≈ β1 × β2, so even a tiny current switches it.',
    ['A Darlington pair puts one transistor\'s emitter into the next one\'s base, so the gains multiply: about 1000 or more.', 'That is why a 100k resistor (under 0.1 mA) can still switch an LED. Touch sensors use this trick.'], 'Even with 100k at the base the LED lights fully.');
  add('follower', 'Emitter follower', 'Intermediate', 'A buffer that copies a voltage but can supply more current.', ['POT', 'Q_NPN', 'R', 'VM', 'GND'],
    ['Place a pot, an NPN, a 1k resistor and a voltmeter.', 'Pot ends to +9V and GND; wiper to the base. Collector to +9V.', 'Emitter → 1k → GND; voltmeter across the 1k.', 'Check, Play, move the pot.'], 'Emitter follower',
    [P('RV1', 'POT', '10k', 0, 0), P('Q1', 'Q_NPN', '2N3904', 1, 0), P('R1', 'R', '1k', 2, 0, 1), P('VM1', 'VM', '', 3, 0)],
    [N('+9V', 'RV1.1', 'Q1.2'), N('W', 'RV1.3', 'Q1.1'), N('GND', 'RV1.2', 'R1.2', 'VM1.2'), N('E', 'Q1.3', 'R1.1', 'VM1.1')], 'Vout ≈ Vin − 0.7 V.',
    ['The emitter follows the base about 0.7 V lower. There is no voltage gain, but the transistor supplies the current, so the pot is not loaded.', 'This is called a buffer: it lets a weak source drive a heavy load.'], 'The meter reads 0.7 V below the wiper voltage.');
  add('reg7805', 'Voltage regulator', 'Intermediate', 'A 3-pin regulator gives a steady 5 V.', ['REG_LINEAR', 'CP', 'R', 'LED', 'VM', 'GND'],
    ['Place a 3-pin regulator, two capacitors, 330 resistor, LED and voltmeter.', '+9V to IN with a capacitor to GND.', 'OUT with a capacitor to GND, then 330 → LED → GND.', 'Voltmeter on OUT. Check and Play.'], 'Linear regulator',
    [P('REG1', 'REG_LINEAR', '7805', 0, 0), P('C1', 'CP', '100u', 0, 1, 1), P('C2', 'CP', '10u', 1, 1, 1), P('R1', 'R', '330', 2, 0), P('D1', 'LED', 'GREEN', 3, 0, 1), P('VM1', 'VM', '', 4, 0)],
    [N('+9V', 'REG1.1', 'C1.1'), N('GND', 'REG1.2', 'C1.2', 'C2.2', 'D1.2', 'VM1.2'), N('OUT', 'REG1.3', 'C2.1', 'R1.1', 'VM1.1'), N('A', 'R1.2', 'D1.1')], 'Dropout: the input must be a couple of volts above the output.',
    ['A linear regulator burns off the extra voltage as heat to hold its output steady. Pin 2 is the common ground.', 'Power lost = (Vin − Vout) × I. The capacitors keep it stable and quiet.'], 'The meter reads 5.0 V even if you change the supply.');
  add('opto', 'Optocoupler isolation', 'Intermediate', 'Switch a load with light, with no electrical connection.', ['OPTO', 'SW', 'R', 'LED', 'GND'],
    ['Place an optocoupler, a switch, 470 Ω, 330 Ω and an LED.', 'Switch → 470 → input LED (A); K to GND.', 'Output: +9V → 330 → LED → collector (C); emitter (E) to GND.', 'Check and Play.'], 'Optocoupler',
    [P('SW1', 'SW', 'SWITCH', 0, 0), P('R1', 'R', '470', 1, 0), P('U1', 'OPTO', '4N25', 2, 0), P('R2', 'R', '330', 3, 0), P('D1', 'LED', 'GREEN', 4, 0, 1)],
    [N('+9V', 'SW1.1', 'R2.1'), N('S', 'SW1.2', 'R1.1'), N('A', 'R1.2', 'U1.1'), N('A2', 'R2.2', 'D1.1'), N('C', 'D1.2', 'U1.3'), N('GND', 'U1.2', 'U1.4')], 'Inside is an LED and a phototransistor; only light crosses the gap.',
    ['An optocoupler passes a signal as light, so the two sides share no wires. This protects a microcontroller from mains or motor noise.', 'In a real design the two sides would have separate grounds.'], 'Close the switch: the input LED lights the phototransistor and the output LED lights.');
  add('scr', 'Thyristor latch', 'Intermediate', 'A pulse on the gate turns a lamp on and it stays on.', ['SCR', 'SW_PUSH', 'R', 'LAMP', 'GND'],
    ['Place an SCR, a push button, 1k and a lamp.', 'Lamp from +9V to the anode (A); cathode (K) to GND.', 'Button + 1k from +9V to the gate (G).', 'Check, Play, press once. The lamp stays on.'], 'Thyristor latch',
    [P('SW1', 'SW_PUSH', '', 0, 0), P('R1', 'R', '1k', 1, 0), P('Q1', 'SCR', 'TYN612', 2, 0), P('LP1', 'LAMP', '', 3, 0, 1)],
    [N('+9V', 'SW1.1', 'LP1.1'), N('S', 'SW1.2', 'R1.1'), N('G', 'R1.2', 'Q1.3'), N('L', 'LP1.2', 'Q1.1'), N('GND', 'Q1.2')], 'It only turns off when the current falls to zero (or the power is removed).',
    ['A thyristor (SCR) is a latching switch: a short pulse on the gate turns it on, then it stays on without the gate.', 'It switches off only when the current through it drops below its holding value. Dimmers and alarms use it.'], 'Press the button briefly and let go: the lamp stays on.');
  const gate = (id, title, ic, goal, rule, note) => add(id, title, 'Intermediate', goal, [ic, 'SW', 'R', 'LED', 'GND'],
    ['Place the ' + ic + ', two switches, two 10k resistors, a 330 and an LED.', 'Each switch goes from +5V to an input (pins 1 and 2) with a 10k pull-down to GND.', 'Output pin 3 → 330 → LED → GND.', 'Power: pin 14 to +5V, pin 7 to GND. Check and Play.'], title,
    [P('U1', ic, '', 1, 0), P('SW1', 'SW', 'SWITCH', 0, 0), P('SW2', 'SW', 'SWITCH', 0, 1), P('R1', 'R', '10k', 0, 2, 1), P('R2', 'R', '10k', 0, 3, 1), P('R3', 'R', '330', 2, 0), P('D1', 'LED', 'RED', 3, 0, 1)],
    [N('+5V', 'U1.14', 'SW1.1', 'SW2.1'), N('A', 'SW1.2', 'R1.1', 'U1.1'), N('B', 'SW2.2', 'R2.1', 'U1.2'), N('GND', 'U1.7', 'R1.2', 'R2.2', 'D1.2'), N('Y', 'U1.3', 'R3.1'), N('K', 'R3.2', 'D1.1')], note,
    ['A logic gate turns input voltages (high = 1, low = 0) into an output by a fixed rule. ' + rule, 'Pull-down resistors keep an open input at a firm 0 instead of floating.'], 'Try all four input combinations and write the truth table.');
  gate('and', 'AND gate', '74HC08', 'The LED lights only when both switches are on.', 'AND: the output is 1 only if A and B are both 1.', 'Output = A AND B.');
  gate('or', 'OR gate', '74HC32', 'The LED lights when either switch is on.', 'OR: the output is 1 if A or B (or both) is 1.', 'Output = A OR B.');
  gate('nand', 'NAND gate', '74HC00', 'The LED is on unless both switches are on.', 'NAND is AND followed by NOT. It is "universal": any circuit can be made from NAND gates.', 'Output = NOT (A AND B).');
  gate('xor', 'XOR gate', '74HC86', 'The LED lights when the switches differ.', 'XOR: the output is 1 when the inputs are different. It is the sum bit when adding.', 'Output = A XOR B.');
  add('notgate', 'NOT gate', 'Intermediate', 'An inverter flips 0 to 1 and 1 to 0.', ['74HC04', 'SW', 'R', 'LED', 'GND'],
    ['Place a 74HC04, a switch, 10k, 330 and an LED.', 'Switch from +5V to pin 1, with 10k to GND.', 'Pin 2 → 330 → LED → GND.', 'Pin 14 to +5V, pin 7 to GND. Check and Play.'], 'NOT gate',
    [P('U1', '74HC04', '', 1, 0), P('SW1', 'SW', 'SWITCH', 0, 0), P('R1', 'R', '10k', 0, 1, 1), P('R2', 'R', '330', 2, 0), P('D1', 'LED', 'RED', 3, 0, 1)],
    [N('+5V', 'U1.14', 'SW1.1'), N('A', 'SW1.2', 'R1.1', 'U1.1'), N('GND', 'U1.7', 'R1.2', 'D1.2'), N('Y', 'U1.2', 'R2.1'), N('K', 'R2.2', 'D1.1')], 'Output = NOT A.',
    ['A NOT gate (inverter) outputs the opposite of its input.', 'It is the simplest gate and the building block of oscillators and memory.'], 'The LED is ON when the switch is OFF.');
  add('schmittosc', 'Schmitt trigger oscillator', 'Intermediate', 'One inverter, one resistor and one capacitor make a blinker.', ['74HC14', 'R', 'C', 'LED', 'GND'],
    ['Place a 74HC14, 1M resistor, 1u capacitor, 330 and an LED.', 'Output pin 2 → 1M → input pin 1; capacitor from pin 1 to GND.', 'Output → 330 → LED → GND.', 'Pin 14 to +5V, pin 7 to GND. Check and Play.'], 'Schmitt oscillator',
    [P('U1', '74HC14', '', 1, 0), P('R1', 'R', '1M', 0, 1), P('C1', 'C', '1u', 0, 0, 1), P('R2', 'R', '330', 2, 0), P('D1', 'LED', 'RED', 3, 0, 1)],
    [N('+5V', 'U1.14'), N('A', 'U1.1', 'R1.2', 'C1.1'), N('Y', 'U1.2', 'R1.1', 'R2.1'), N('GND', 'U1.7', 'C1.2', 'D1.2'), N('K', 'R2.2', 'D1.1')], 'f ≈ 1 / (1.2 × R × C) ≈ 1 Hz.',
    ['A Schmitt trigger switches at two different thresholds (hysteresis). The capacitor charges through R until the upper threshold, the output flips, and then it discharges to the lower threshold.', 'That endless cycle is an oscillator. f ≈ 1 / (1.2 RC).'], 'The LED blinks about once a second. Make C bigger to blink slower.');
  add('thermo', 'Thermostat', 'Intermediate', 'Light an LED when it gets too hot.', ['LM358', 'NTC', 'R', 'LED', 'GND'],
    ['Place an LM358, NTC thermistor, three 10k resistors, 330 and an LED.', 'Sensor: +9V → NTC → SENSE → 10k → GND; SENSE to pin 3 (+).', 'Reference divider of two 10k; middle to pin 2 (−).', 'Pin 8 +9V, pin 4 GND, output pin 1 → 330 → LED → GND.'], 'Thermostat',
    [P('U1', 'LM358', '', 0, 0), P('RT1', 'NTC', '10k NTC', 1, 0, 1), P('R1', 'R', '10k', 1, 1, 1), P('R2', 'R', '10k', 2, 0, 1), P('R3', 'R', '10k', 2, 1, 1), P('R4', 'R', '330', 3, 0), P('D1', 'LED', 'RED', 4, 0, 1)],
    [N('+9V', 'U1.8', 'RT1.1', 'R2.1'), N('SENSE', 'RT1.2', 'R1.1', 'U1.3'), N('REF', 'R2.2', 'R3.1', 'U1.2'), N('OUT', 'U1.1', 'R4.1'), N('A', 'R4.2', 'D1.1'), N('GND', 'U1.4', 'R1.2', 'R3.2', 'D1.2')], 'Hot: NTC falls, SENSE rises above REF, output goes high.',
    ['The NTC thermistor and fixed resistor make a divider whose voltage rises with temperature. The comparator switches when it crosses the reference.', 'Changing the reference divider changes the trip temperature. This is how a thermostat works.'], 'Raise the temperature: the LED switches on suddenly at the set point.');
  add('mono', '555 one-shot timer', 'Intermediate', 'Press a button to get a pulse of fixed length.', ['NE555', 'SW_PUSH', 'R', 'CP', 'LED', 'GND'],
    ['Place a 555, push button, 10k, 100k, 10u capacitor, 330 and an LED.', 'Pin 2 pulled to +9V by 10k; the button pulls it to GND.', '100k from +9V to pin 7; pins 6 and 7 together; capacitor from there to GND.', 'Pins 8, 4 to +9V; pin 1 GND; pin 3 → 330 → LED → GND.'], '555 monostable',
    [P('U1', 'NE555', '', 1, 0), P('R1', 'R', '10k', 0, 0, 1), P('SW1', 'SW_PUSH', '', 0, 1), P('R2', 'R', '100k', 2, 0, 1), P('C1', 'CP', '10u', 2, 1, 1), P('R3', 'R', '330', 3, 0), P('D1', 'LED', 'RED', 4, 0, 1)],
    [N('+9V', 'U1.8', 'U1.4', 'R1.1', 'R2.1'), N('TRIG', 'U1.2', 'R1.2', 'SW1.1'), N('TH', 'R2.2', 'U1.7', 'U1.6', 'C1.1'), N('GND', 'U1.1', 'SW1.2', 'C1.2', 'D1.2'), N('OUT', 'U1.3', 'R3.1'), N('K', 'R3.2', 'D1.1')], 'T = 1.1 × R × C = 1.1 × 100k × 10u ≈ 1.1 s.',
    ['In one-shot mode a short trigger starts the output high. The capacitor charges through R until it reaches ⅔ of the supply, then the output falls again.', 'The pulse length is T = 1.1 × R × C, however long you hold the button.'], 'Press the button: the LED stays on for about 1.1 s, then turns off by itself.');
  /* ---------- Advanced ---------- */
  add('halfadder', 'Half adder', 'Advanced', 'Add two bits with an XOR and an AND gate.', ['74HC86', '74HC08', 'SW', 'R', 'LED', 'GND'],
    ['Place a 74HC86, a 74HC08, two switches, 10k pull-downs, two 330s and two LEDs.', 'Switches A and B go to pins 1 and 2 of both chips.', 'XOR output (pin 3) is the SUM LED; AND output (pin 3) is the CARRY LED.', 'Power both chips: pin 14 +5V, pin 7 GND. Check and Play.'], 'Half adder',
    [P('U1', '74HC86', '', 1, 0), P('U2', '74HC08', '', 1, 1), P('SW1', 'SW', 'SWITCH', 0, 0), P('SW2', 'SW', 'SWITCH', 0, 1), P('R1', 'R', '10k', 0, 2, 1), P('R2', 'R', '10k', 0, 3, 1), P('R3', 'R', '330', 2, 0), P('D1', 'LED', 'RED', 3, 0, 1), P('R4', 'R', '330', 2, 1), P('D2', 'LED', 'GREEN', 3, 1, 1)],
    [N('+5V', 'U1.14', 'U2.14', 'SW1.1', 'SW2.1'), N('A', 'SW1.2', 'R1.1', 'U1.1', 'U2.1'), N('B', 'SW2.2', 'R2.1', 'U1.2', 'U2.2'), N('GND', 'U1.7', 'U2.7', 'R1.2', 'R2.2', 'D1.2', 'D2.2'), N('S', 'U1.3', 'R3.1'), N('SK', 'R3.2', 'D1.1'), N('C', 'U2.3', 'R4.1'), N('CK', 'R4.2', 'D2.1')], 'Sum = A XOR B, Carry = A AND B. 1 + 1 = binary 10.',
    ['Adding two bits gives a sum bit and a carry bit: 0+0=00, 0+1=01, 1+1=10.', 'The sum is an XOR and the carry is an AND. Chain these (with a carry input) and you have the adder inside every CPU.'], 'Switch both on: SUM goes out and CARRY lights, which is binary 10.');
  add('srlatch', 'SR latch from NAND gates', 'Advanced', 'Two cross-coupled gates remember one bit.', ['74HC00', 'SW_PUSH', 'R', 'LED', 'GND'],
    ['Place a 74HC00, two push buttons, two 10k pull-ups, 330 and an LED.', 'Gate 1 output (pin 3) goes to gate 2 input (pin 5); gate 2 output (pin 6) goes to gate 1 input (pin 2).', 'SET̅ (pin 1) and RESET̅ (pin 4) are pulled to +5V, and each button pulls one to GND.', 'LED from pin 3. Power pin 14 +5V, pin 7 GND.'], 'SR latch',
    [P('U1', '74HC00', '', 1, 0), P('R1', 'R', '10k', 0, 0, 1), P('R2', 'R', '10k', 0, 1, 1), P('SW1', 'SW_PUSH', '', 0, 2), P('SW2', 'SW_PUSH', '', 0, 3), P('R3', 'R', '330', 2, 0), P('D1', 'LED', 'GREEN', 3, 0, 1)],
    [N('+5V', 'U1.14', 'R1.1', 'R2.1'), N('SB', 'R1.2', 'SW1.1', 'U1.1'), N('RB', 'R2.2', 'SW2.1', 'U1.4'), N('Q', 'U1.3', 'U1.5', 'R3.1'), N('QB', 'U1.6', 'U1.2'), N('GND', 'U1.7', 'SW1.2', 'SW2.2', 'D1.2'), N('K', 'R3.2', 'D1.1')], 'Active-low inputs: pressing a button sets that side low.',
    ['Each NAND gate feeds the other, so the pair has two stable states and holds whichever it was last put in.', 'Pressing SET̅ (low) forces Q high. Pressing RESET̅ forces Q low. Releasing both leaves it unchanged: memory.'], 'Press SET and release: the LED stays on. Press RESET: it stays off.');
  add('lm317', 'Adjustable regulator', 'Advanced', 'Set an output voltage with two resistors.', ['REG_ADJ', 'R', 'POT', 'VM', 'GND'],
    ['Place an LM317, 240 Ω, a 1k pot and a voltmeter.', '+9V to IN; 240 Ω from OUT to ADJ.', 'Pot end (pin 1) to ADJ and wiper (pin 3) to GND.', 'Voltmeter on OUT. Check, Play, change the pot value.'], 'LM317 regulator',
    [P('U1', 'REG_ADJ', 'LM317', 0, 0), P('R1', 'R', '240', 1, 0, 1), P('RV1', 'POT', '1k', 1, 1, 1), P('VM1', 'VM', '', 2, 0)],
    [N('+9V', 'U1.1'), N('OUT', 'U1.3', 'R1.1', 'VM1.1'), N('ADJ', 'U1.2', 'R1.2', 'RV1.1'), N('GND', 'RV1.3', 'VM1.2')], 'Vout = 1.25 × (1 + R2 / R1).',
    ['The LM317 keeps 1.25 V between OUT and ADJ. That fixes the current through R1, and the same current flows through R2.', 'So Vout = 1.25 × (1 + R2 / R1). With R2 = 480 Ω the output is 3.75 V.'], 'Change the pot: the output moves between 1.25 V and about 6.5 V.');
  add('chaser', 'LED chaser', 'Advanced', 'A 555 clock steps a decade counter to run a light along four LEDs.', ['NE555', 'CD4017', 'LED', 'R', 'CP', 'GND'],
    ['Build a 555 clock (1k, 47k, 10u) like the flasher.', 'Pin 3 feeds the CD4017 clock (pin 14).', 'Outputs Q0 to Q3 (pins 3, 2, 4, 7) each light an LED; all LED cathodes share one 330 to GND.', 'Q4 (pin 10) goes to reset (pin 15) so it loops after four steps.'], 'LED chaser',
    [P('U1', 'NE555', '', 0, 0), P('R1', 'R', '1k', 1, 0, 1), P('R2', 'R', '47k', 1, 1, 1), P('C1', 'CP', '10u', 2, 0, 1), P('U2', 'CD4017', '', 3, 0), P('D1', 'LED', 'RED', 4, 0, 1), P('D2', 'LED', 'RED', 4, 1, 1), P('D3', 'LED', 'RED', 4, 2, 1), P('D4', 'LED', 'RED', 4, 3, 1), P('R3', 'R', '330', 5, 0, 1)],
    [N('+9V', 'U1.8', 'U1.4', 'R1.1', 'U2.16'), N('D', 'R1.2', 'R2.1', 'U1.7'), N('T', 'R2.2', 'U1.6', 'U1.2', 'C1.1'), N('GND', 'U1.1', 'C1.2', 'U2.8', 'U2.13', 'R3.2'), N('CLK', 'U1.3', 'U2.14'), N('Q0', 'U2.3', 'D1.1'), N('Q1', 'U2.2', 'D2.1'), N('Q2', 'U2.4', 'D3.1'), N('Q3', 'U2.7', 'D4.1'), N('K', 'D1.2', 'D2.2', 'D3.2', 'D4.2', 'R3.1'), N('RST', 'U2.10', 'U2.15')], 'Only one output of the 4017 is high at a time, so one resistor is enough.',
    ['The CD4017 moves its single high output to the next pin on every clock pulse.', 'Feeding Q4 back to reset shortens the sequence from ten steps to four. The 555 sets the speed.'], 'The lit LED hops from D1 to D4 and starts again.');
  add('noninv', 'Non-inverting amplifier', 'Advanced', 'Gain = 1 + Rf / Rg with an op-amp.', ['LM358', 'VDC', 'R', 'VM', 'GND'],
    ['Place an LM358, a 1 V source, two 10k resistors and a voltmeter.', 'Source + to pin 3 (+ input).', 'Output (pin 1) → 10k → pin 2; pin 2 → 10k → GND.', 'Power pins 8 and 4. Voltmeter on the output.'], 'Non-inverting amplifier',
    [P('V1', 'VDC', '1V', 0, 0), P('U1', 'LM358', '', 1, 0), P('R1', 'R', '10k', 2, 0, 1), P('R2', 'R', '10k', 2, 1, 1), P('VM1', 'VM', '', 3, 0)],
    [N('IN', 'V1.1', 'U1.3'), N('FB', 'U1.2', 'R1.1', 'R2.1'), N('OUT', 'U1.1', 'R1.2', 'VM1.1'), N('+9V', 'U1.8'), N('GND', 'V1.2', 'R2.2', 'U1.4', 'VM1.2')], 'Gain = 1 + 10k / 10k = 2, so 1 V in gives 2 V out.',
    ['Negative feedback makes the − input follow the + input. The two resistors set how much of the output is fed back.', 'The gain is 1 + Rf / Rg and the output is in phase with the input (not inverted).'], 'The meter reads 2 V. Change Rf to 30k and the gain becomes 4.');
  add('hbridge', 'H-bridge motor driver', 'Advanced', 'Run a motor forwards and backwards.', ['L293D', 'MOTOR', 'SW', 'R', 'GND'],
    ['Place an L293D, a motor, two switches and two 10k pull-downs.', 'Motor between outputs 1Y (pin 3) and 2Y (pin 6).', 'Switches feed inputs 1A (pin 2) and 2A (pin 7) with pull-downs to GND.', 'Pins 16, 8 and enable 1 to +5V; pins 4 and 5 to GND.'], 'H-bridge',
    [P('U1', 'L293D', '', 1, 0), P('M1', 'MOTOR', '', 2, 0, 1), P('SW1', 'SW', 'SWITCH', 0, 0), P('SW2', 'SW', 'SWITCH', 0, 1), P('R1', 'R', '10k', 0, 2, 1), P('R2', 'R', '10k', 0, 3, 1)],
    [N('+5V', 'U1.16', 'U1.8', 'U1.1', 'SW1.1', 'SW2.1'), N('A1', 'SW1.2', 'R1.1', 'U1.2'), N('A2', 'SW2.2', 'R2.1', 'U1.7'), N('GND', 'U1.4', 'U1.5', 'R1.2', 'R2.2'), N('Y1', 'U1.3', 'M1.1'), N('Y2', 'U1.6', 'M1.2')], 'A=1,B=0 forward; A=0,B=1 reverse; equal = stop.',
    ['An H-bridge connects each motor terminal to either supply or ground. Swapping which side is high reverses the current and so the direction.', 'The chip has built-in flyback diodes, so it is safe with inductive loads.'], 'Switch 1 on: the motor spins one way. Switch 2 on instead: the other way.');
  add('ceamp', 'Common-emitter amplifier', 'Advanced', 'Make a small signal bigger with one transistor.', ['Q_NPN', 'R', 'CP', 'VAC', 'SCOPE', 'GND'],
    ['Place an NPN, resistors 100k, 22k, 4.7k, 1k and 10k, two 10u capacitors, an AC source and a scope.', 'Bias: 100k from +9V to base, 22k from base to GND.', 'Collector: 4.7k to +9V; emitter: 1k to GND.', 'Source → capacitor → base. Collector → capacitor → output and scope.'], 'Common-emitter amplifier',
    [P('V1', 'VAC', '0.1 1000', 0, 0), P('C1', 'CP', '10u', 1, 0), P('R1', 'R', '100k', 1, 1, 1), P('R2', 'R', '22k', 1, 2, 1), P('Q1', 'Q_NPN', '2N3904', 2, 0), P('R3', 'R', '4.7k', 3, 0, 1), P('R4', 'R', '1k', 3, 1, 1), P('C2', 'CP', '10u', 4, 0), P('R5', 'R', '10k', 5, 0, 1), P('SC1', 'SCOPE', '', 6, 0)],
    [N('IN', 'V1.1', 'C1.2'), N('B', 'C1.1', 'R1.2', 'R2.1', 'Q1.1'), N('+9V', 'R1.1', 'R3.1'), N('C', 'Q1.2', 'R3.2', 'C2.1'), N('E', 'Q1.3', 'R4.1'), N('OUT', 'C2.2', 'R5.1', 'SC1.1'), N('GND', 'V1.2', 'R2.2', 'R4.2', 'R5.2', 'SC1.3')], 'Gain ≈ −Rc / Re ≈ −4.7. The output is bigger and upside down.',
    ['The bias resistors set a steady current so the transistor sits in the middle of its range. The capacitors pass the signal but block the DC.', 'The collector resistor turns changing current into changing voltage. Gain ≈ −Rc / Re.'], 'On the scope the output is about 4 to 5 times the input and inverted.');
  add('rlc', 'RLC resonance', 'Advanced', 'A coil and capacitor ring at one special frequency.', ['VAC', 'L', 'C', 'R', 'SCOPE', 'GND'],
    ['Place an AC source, a 10m inductor, 2.5u capacitor, 10 Ω resistor and a scope.', 'Source → inductor → capacitor → resistor → GND.', 'Scope CH1 across the resistor.', 'Play, then try frequencies below and above 1 kHz.'], 'Series RLC',
    [P('V1', 'VAC', '5 1000', 0, 0), P('L1', 'L', '10m', 1, 0), P('C1', 'C', '2.5u', 2, 0), P('R1', 'R', '10', 3, 0, 1), P('SC1', 'SCOPE', '', 4, 0)],
    [N('IN', 'V1.1', 'L1.1'), N('X', 'L1.2', 'C1.1'), N('Y', 'C1.2', 'R1.1', 'SC1.1'), N('GND', 'V1.2', 'R1.2', 'SC1.3')], 'f0 = 1 / (2π√(LC)) ≈ 1 kHz.',
    ['An inductor opposes fast changes and a capacitor opposes slow ones. At one frequency they cancel and only the resistor limits the current.', 'The resonant frequency is f0 = 1 / (2π√(LC)) ≈ 1 kHz. Radios use this to tune to a station.'], 'The current (voltage across R) peaks at 1 kHz and falls either side.');
  add('psu', 'Mini power supply', 'Advanced', 'AC in, steady 5.1 V DC out: rectify, smooth and regulate.', ['VAC', 'BRIDGE', 'CP', 'R', 'D_ZENER', 'VM', 'GND'],
    ['Place a 12 V AC source, bridge, 470u capacitor, 330 resistor, 5V1 zener and a voltmeter.', 'AC into the bridge ~ pins; bridge + to the capacitor and the 330.', '330 → zener (cathode to the 330) → GND; voltmeter across the zener.', 'Check and Play.'], 'Mini power supply',
    [P('V1', 'VAC', '12 50', 0, 0, 1), P('BR1', 'BRIDGE', 'DB107', 1, 0), P('C1', 'CP', '470u', 2, 0, 1), P('R1', 'R', '330', 3, 0), P('D1', 'D_ZENER', '5V1', 4, 0, 3), P('VM1', 'VM', '', 5, 0, 1)],
    [N('A1', 'V1.1', 'BR1.1'), N('A2', 'V1.2', 'BR1.2'), N('DC', 'BR1.3', 'C1.1', 'R1.1'), N('OUT', 'R1.2', 'D1.2', 'VM1.1'), N('GND', 'BR1.4', 'C1.2', 'D1.1', 'VM1.2')], 'Rectify → smooth → regulate: the three stages of almost every DC supply.',
    ['The bridge flips the negative half-cycles, the capacitor smooths the pulses, and the zener clamps what is left to a steady voltage.', 'Together these three steps are how a wall adapter makes DC from the mains.'], 'The meter reads about 5.1 V with only a little ripple.');
  /* ---------- Arduino ---------- */
  const U = 'ARDUINO_UNO';
  const ard = (id, title, level, goal, parts, ps, nets, notes, code, p, w) => { L.push({ id, title, level, goal, parts, steps: [], spec: { title, parts: ps, nets, notes }, code, physics: p, watch: w }); };
  ard('ard-wigwag', 'Arduino: wig-wag lights', 'Arduino · Beginner', 'Flash two LEDs alternately.', [U, 'R', 'LED'],
    [P('A1', U, 'Uno', 0, 0), P('R1', 'R', '330', 1, 0), P('D1', 'LED', 'RED', 2, 0), P('R2', 'R', '330', 1, 1), P('D2', 'LED', 'BLUE', 2, 1)],
    [N('S1', 'A1.28', 'R1.1'), N('M1', 'R1.2', 'D1.1'), N('S2', 'A1.29', 'R2.1'), N('M2', 'R2.2', 'D2.1'), N('G', 'A1.4', 'D1.2', 'D2.2')], 'Pins 8 and 9 take turns.',
    'const int A = 8;\nconst int B = 9;\n\nvoid setup() {\n  pinMode(A, OUTPUT);\n  pinMode(B, OUTPUT);\n}\n\nvoid loop() {\n  digitalWrite(A, HIGH);\n  digitalWrite(B, LOW);\n  delay(250);\n  digitalWrite(A, LOW);\n  digitalWrite(B, HIGH);\n  delay(250);\n}\n',
    ['Each pin is switched by the program, so one pin goes HIGH while the other goes LOW.', 'delay(250) holds each state for a quarter of a second.'], 'The red and blue LEDs swap four times a second.');
  ard('ard-counter', 'Arduino: count button presses', 'Arduino · Intermediate', 'Count presses and show the number on the Serial Monitor.', [U, 'SW_PUSH', 'R', 'LED'],
    [P('A1', U, 'Uno', 0, 0), P('SW1', 'SW_PUSH', '', 1, 0), P('R1', 'R', '330', 2, 0), P('D1', 'LED', 'RED', 3, 0)],
    [N('B', 'A1.22', 'SW1.1'), N('G', 'SW1.2', 'A1.4', 'D1.2'), N('S', 'A1.33', 'R1.1'), N('M', 'R1.2', 'D1.1')], 'The code only counts the moment the button changes from released to pressed.',
    'const int BUTTON = 2;\nconst int LED = 13;\nint count = 0;\nint last = HIGH;\n\nvoid setup() {\n  pinMode(BUTTON, INPUT_PULLUP);\n  pinMode(LED, OUTPUT);\n  Serial.begin(9600);\n}\n\nvoid loop() {\n  int now = digitalRead(BUTTON);\n  if (last == HIGH && now == LOW) {\n    count++;\n    Serial.println(count);\n  }\n  digitalWrite(LED, now == LOW);\n  last = now;\n  delay(20);\n}\n',
    ['A variable remembers the last state of the button. Comparing it with the new state detects an edge (the instant of pressing) rather than just "is it down".', 'The 20 ms delay also hides contact bounce.'], 'Each click adds 1 on the Serial Monitor.');
  ard('ard-chaser', 'Arduino: LED chaser with a loop', 'Arduino · Intermediate', 'Use a for loop to run a light along four LEDs.', [U, 'R', 'LED'],
    [P('A1', U, 'Uno', 0, 0), P('R1', 'R', '330', 1, 0), P('D1', 'LED', 'RED', 2, 0), P('R2', 'R', '330', 1, 1), P('D2', 'LED', 'RED', 2, 1), P('R3', 'R', '330', 1, 2), P('D3', 'LED', 'RED', 2, 2), P('R4', 'R', '330', 1, 3), P('D4', 'LED', 'RED', 2, 3)],
    [N('S1', 'A1.28', 'R1.1'), N('M1', 'R1.2', 'D1.1'), N('S2', 'A1.29', 'R2.1'), N('M2', 'R2.2', 'D2.1'), N('S3', 'A1.30', 'R3.1'), N('M3', 'R3.2', 'D3.1'), N('S4', 'A1.31', 'R4.1'), N('M4', 'R4.2', 'D4.1'), N('G', 'A1.4', 'D1.2', 'D2.2', 'D3.2', 'D4.2')], 'LEDs on pins 8 to 11.',
    'void setup() {\n  for (int p = 8; p <= 11; p++) {\n    pinMode(p, OUTPUT);\n  }\n}\n\nvoid loop() {\n  for (int p = 8; p <= 11; p++) {\n    digitalWrite(p, HIGH);\n    delay(150);\n    digitalWrite(p, LOW);\n  }\n}\n',
    ['A for loop repeats code with a counter, so you do not write the same lines four times.', 'Only one LED is on at a time, so the current stays small.'], 'One light moves from pin 8 to pin 11 and starts again.');
  ard('ard-theremin', 'Arduino: knob-controlled pitch', 'Arduino · Intermediate', 'Turn a pot to change the note on a buzzer.', [U, 'POT', 'BUZZER'],
    [P('A1', U, 'Uno', 0, 0), P('RV1', 'POT', '10k', 1, 0), P('BZ1', 'BUZZER', '', 2, 0)],
    [N('V5', 'A1.3', 'RV1.1'), N('G', 'A1.4', 'RV1.2', 'BZ1.2'), N('W', 'A1.7', 'RV1.3'), N('S', 'A1.28', 'BZ1.1')], 'A0 reads the pot; pin 8 plays the tone.',
    'const int POT = A0;\nconst int BUZZER = 8;\n\nvoid setup() {\n}\n\nvoid loop() {\n  int raw = analogRead(POT);\n  int freq = map(raw, 0, 1023, 200, 2000);\n  tone(BUZZER, freq);\n  delay(20);\n}\n',
    ['map() rescales one range into another: 0 to 1023 becomes 200 to 2000 Hz.', 'Higher frequency means higher pitch.'], 'Turn the knob and the pitch slides up and down.');
  ard('ard-heartbeat', 'Arduino: breathing LED', 'Arduino · Beginner', 'Make an LED pulse smoothly like breathing.', [U, 'R', 'LED'],
    [P('A1', U, 'Uno', 0, 0), P('R1', 'R', '330', 1, 0), P('D1', 'LED', 'BLUE', 2, 0)],
    [N('S', 'A1.26', 'R1.1'), N('M', 'R1.2', 'D1.1'), N('G', 'A1.4', 'D1.2')], 'Pin 6 supports PWM.',
    'const int LED = 6;\n\nvoid setup() {\n  pinMode(LED, OUTPUT);\n}\n\nvoid loop() {\n  for (int i = 0; i < 360; i += 2) {\n    float s = (sin(i * 3.14159 / 180.0) + 1.0) / 2.0;\n    analogWrite(LED, (int)(s * 255));\n    delay(10);\n  }\n}\n',
    ['A sine wave rises and falls smoothly, so using it as the PWM duty cycle gives a natural fade.', 'The eye sees brightness roughly on a curve, so this looks smoother than a straight ramp.'], 'The LED slowly brightens and dims.');
  /* ---------- tidy and order ---------- */
  const r = L.find(l => l.id === 'rectifier'); if (r) { r.title = 'Diode on AC'; r.level = 'Beginner'; }
  const rank = l => { const w = String(l.level).split(/[\s·]+/).pop(); return { Start: 0, Beginner: 1, Intermediate: 2, Advanced: 3 }[w] ?? 1; };
  A.lessonRank = rank; A.lessonRankNames = ['Start here', 'Beginner', 'Intermediate', 'Advanced'];
  const key = (l, i) => [rank(l), /^ard-/.test(l.id) ? 1 : 0, i];
  const sorted = L.map((l, i) => [l, key(l, i)]).sort((a, b) => a[1][0] - b[1][0] || a[1][1] - b[1][1] || a[1][2] - b[1][2]).map(x => x[0]);
  L.length = 0; L.push(...sorted);
})();
