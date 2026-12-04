/* ===== Case files: the day briefing memos, one per day of every Quantum case ===== */
/* One in-character memo per day, shown on the day briefing screen before that day starts. Memos only
   frame the day's work: no new physics, no results, and no numbers beyond that day's first exhibit.
   Senders: QM-01 an archive keeper; QM-02 a lab manager (and a display engineer on Day 4); QM-03 the
   hospital's head of medical physics (and the MRI engineer on Day 1); QM-04 the observatory director;
   QM-05 the review panel's chair and technician; QM-06 the university archivist (and the professor's
   old technician on Day 7); QM-07 the external examiner and your supervisor. All are invented. */

CASEMEMO('qm1',[
 {from:'Dr Agnes Pellow, Keeper of the Physics Archive',subj:'The 1905 notebook: start with the plate',body:'Before we believe a word of this notebook, <b>identify the metal</b> and pull Planck\'s constant out of that table. Everything else in the box depends on today.'},
 {from:'Dr Agnes Pellow, Keeper of the Physics Archive',subj:'Exhibit B: a laser pointer on your plate',body:'Follow that 5 mW green beam all the way through, from photons to the push on your caesium plate. Each answer feeds the next, so check as you go.'},
 {from:'Dr Agnes Pellow, Keeper of the Physics Archive',subj:'Electrons making rings? Please test this',body:'Electrons making rings like light? Predict how ring size should depend on voltage, then hold your prediction up against the measurements.'},
 {from:'Dr Agnes Pellow, Keeper of the Physics Archive',subj:'Four lines of hydrogen light',body:'Find the rule hidden in those four wavelengths, then use it to predict <b>lines invisible to the eye</b>.'},
 {from:'Dr Agnes Pellow, Keeper of the Physics Archive',subj:'The missing why: build the atom',body:'Today you derive the size of hydrogen and that 13.6 from scratch. It\'s the hardest maths in the box so far, so use the hints without guilt.'},
 {from:'Dr Agnes Pellow, Keeper of the Physics Archive',subj:'Why hasn\'t every atom collapsed?',body:'Every atom should have collapsed, yet here we all are. Find out why using Heisenberg\'s uncertainty principle, with no orbit at all.'},
 {from:'Dr Agnes Pellow, Keeper of the Physics Archive',subj:'Weekend finale: the live hydrogen atom',body:'The live atom is waiting: predict on paper, commit, then fire. Bring your notebook, because <b>every number in it is about to be tested</b>.'}
]);

CASEMEMO('qm2',[
 {from:'Dr Tomasz Wierzba, Lab Manager, Single-Particle Lab',subj:'The detector that never fires in the middle',body:'Our electron almost never turns up in the middle of the box, and nobody here can explain it. Please find <b>the wavefunction behind the counts</b>.'},
 {from:'Dr Tomasz Wierzba, Lab Manager, Single-Particle Lab',subj:'Solving Schrödinger the hard way',body:'Guess an energy, see what ψ does, adjust, repeat. It\'s fiddly, but everything this week leans on solving Schrödinger yourself.'},
 {from:'Dr Tomasz Wierzba, Lab Manager, Single-Particle Lab',subj:'Lost label: what\'s in the box?',body:'The label has fallen off one of our samples. Build the particle-in-a-box formula, then <b>weigh the unknown particle</b> before I have to guess what we\'ve been storing.'},
 {from:'Priya Sandhu, Display Engineering Lead, Halcyon Vision',subj:'Two colours for our new screens',body:'I need one dot glowing at exactly 530 nm and another at 600 nm. Find the law linking size to colour, then give me <b>two crystal sizes</b>.'},
 {from:'Dr Tomasz Wierzba, Lab Manager, Single-Particle Lab',subj:'A current through a vacuum? Measure it',body:'A current is crossing a vacuum gap in our microscope. Work out the maths of tunnelling, then measure a barrier nobody can see.'},
 {from:'Dr Tomasz Wierzba, Lab Manager, Single-Particle Lab',subj:'The Stern–Gerlach logbook',body:'Every atom comes out fully up or fully down: only the chances change. Find the rule, chain the measurements, then see where Bell\'s test bites hardest.'},
 {from:'Dr Tomasz Wierzba, Lab Manager, Single-Particle Lab',subj:'Weekend: the beamline is all yours',body:'The beamline is live and the magnets are yours. Work each shot out on paper, commit, then fire 400 atoms and <b>make the machine prove you right</b>.'}
]);

CASEMEMO('qm3',[
 {from:'Marcus Lindqvist, MRI Installation Engineer',subj:'Receiver dip at 180 degrees',body:'At 180° the signal almost vanishes with both routes switched on, and Dr Teague won\'t sign off until it\'s explained. Can you find <b>the two amplitudes</b> in my table?'},
 {from:'Dr Rhiannon Teague, Head of Medical Physics',subj:'Sign-off item 2: the beam next door',body:'From one wavelength, 0.05 nm, I need everything about the radiotherapy beam. Then check the logbook\'s alarming claim about an electron spreading to the size of a room.'},
 {from:'Dr Rhiannon Teague, Head of Medical Physics',subj:'Bug report: is it really a bug?',body:'The programmers say measurement order changing the statistics is a bug. Work through operators and eigenvalues, and if it isn\'t a bug, give me <b>the reason in writing</b>.'},
 {from:'Dr Rhiannon Teague, Head of Medical Physics',subj:'The molecule that never stops',body:'Our hydrogen chloride won\'t sit still even at its coldest. Fit its energy ladder and tell me why, and what its spring is like.'},
 {from:'Dr Rhiannon Teague, Head of Medical Physics',subj:'How many photons go into a patient?',body:'Master Dirac\'s ladder operators, prove the rule they rest on, then <b>count the photons</b> the coil fires. I\'d like a number for the patient leaflet.'},
 {from:'Dr Rhiannon Teague, Head of Medical Physics',subj:'The proton at the heart of it all',body:'Treat my test proton as a vector: project it, rebuild it from measurements and follow it in time. Then I can sign off the core of the machine.'},
 {from:'Dr Rhiannon Teague, Head of Medical Physics',subj:'Weekend: you\'re running the scanner',body:'One sign-off left: you, running the scanner. Predict each shot on paper, commit, then measure, and <b>the scanner sees its first patient</b>.'}
]);

CASEMEMO('qm4',[
 {from:'Professor Isobel Marchetti, Director, Hallam Hill Observatory',subj:'The nebulium file is yours',body:'The observatory wants a verdict on nebulium. Start with the rules of rotation, and our sodium lamp\'s two yellow lines.'},
 {from:'Professor Isobel Marchetti, Director, Hallam Hill Observatory',subj:'The Cat\'s Eye spectrum is in',body:'Prove the nebula\'s line family is hydrogen, then put the green line through <b>exactly the same test</b>. Let the numbers decide, not our hopes.'},
 {from:'Professor Isobel Marchetti, Director, Hallam Hill Observatory',subj:'Three new splittings to explain',body:'Three splittings landed on my desk overnight, and I want every one explained. Then use the last to <b>measure a magnetic field in space</b>.'},
 {from:'Professor Isobel Marchetti, Director, Hallam Hill Observatory',subj:'Is there a gap in the table?',body:'Rebuild the periodic table from quantum rules alone and look hard for <b>anywhere a new light element could hide</b>. This is the day the case can turn.'},
 {from:'Professor Isobel Marchetti, Director, Hallam Hill Observatory',subj:'The star that refuses to fall',body:'Nothing hot holds up the star at the nebula\'s heart, yet it isn\'t collapsing. Find out what does, and what would happen if it were heavier.'},
 {from:'Professor Isobel Marchetti, Director, Hallam Hill Observatory',subj:'Bowen\'s suspect goes on trial',body:'Approximate helium first, then put Ira Bowen\'s oxygen suspect on trial with selection rules and lifetimes. Tell me honestly <b>whether it holds up</b>.'},
 {from:'Professor Isobel Marchetti, Director, Hallam Hill Observatory',subj:'Weekend finale: inside the glow',body:'Tonight you drive a live hydrogen atom: predict each way down and the light it gives, then let it decay. After that, <b>the nebulium file can be closed</b>.'}
]);

CASEMEMO('qm5',[
 {from:'Dr Lena Kowalczyk, Technician to the Review Panel',subj:'Claim A: my source counts are in',body:'Frontier promise a perfect |+⟩ every time, and my counts are in. Work out <b>what the source really makes</b>: the panel won\'t take "perfect" on trust.'},
 {from:'Dr Lena Kowalczyk, Technician to the Review Panel',subj:'Claim B: does their memory last?',body:'Measure T₁ and T₂ from my data and tell the panel <b>whether Claim B survives</b>. Then there\'s the measurement problem to face.'},
 {from:'Professor Dominic Asante-Reid, Chair of the Review Panel',subj:'Claim C: entangling and copying',body:'Bell pairs on demand, and backups by copying with a CNOT. Check <b>both halves of the claim</b> gate by gate, and show me exactly where anything breaks.'},
 {from:'Professor Dominic Asante-Reid, Chair of the Review Panel',subj:'Claim D: breaking the internet?',body:'Work out <b>what a machine like this can really do</b>, from Grover and Shor to the true cost of error correction. The panel needs facts, not headlines.'},
 {from:'Professor Dominic Asante-Reid, Chair of the Review Panel',subj:'Claim E: the antimatter wing',body:'Identify the particle in those cloud-chamber tracks, then decide whether a fluorine-18 source really can <b>image samples like a hospital scanner</b>.'},
 {from:'Professor Dominic Asante-Reid, Chair of the Review Panel',subj:'Claim F: a chip powered by nothing',body:'The boldest claim yet: a Standard Model simulator and a chip pushed by empty space. Test every part, and keep a cool head, because the press will quote this one.'},
 {from:'Professor Dominic Asante-Reid, Chair of the Review Panel',subj:'Weekend: run their processor, then judge',body:'Run their processor yourself: predict the counts on paper, commit, then watch. After that, <b>the panel\'s verdict is yours to write</b>.'}
]);

CASEMEMO('qm6',[
 {from:'Margaret Okafor, Head of Special Collections',subj:'Page 1: the box with no exits',body:'Every derivation has been torn out. Put page 1 back, check it against the molecule data and find out <b>how long that molecule is</b>.'},
 {from:'Margaret Okafor, Head of Special Collections',subj:'Page 2: walls that leak',body:'Rebuild page 2, then check it a completely different way, by shooting. <b>Two independent checks</b> are exactly what the display panel wants.'},
 {from:'Margaret Okafor, Head of Special Collections',subj:'Page 3: electrons at the kerb',body:'"T is not |t|²" has puzzled our volunteers all week. Derive the step, explain that phrase and <b>measure the barrier</b> nobody can see.'},
 {from:'Margaret Okafor, Head of Special Collections',subj:'Page 4: the clock in the rock',body:'Alpha energies barely change, yet the half-lives differ by about 10¹⁴. Put the working back and show our visitors <b>how a rock can keep time</b>.'},
 {from:'Margaret Okafor, Head of Special Collections',subj:'Page 5: into momentum space',body:'Prove page 5, Heisenberg included, then do the clever part: find <b>the size of the trap from its momentum spread alone</b>.'},
 {from:'Margaret Okafor, Head of Special Collections',subj:'Page 6: the last written page',body:'The last written page, circled three times: three derivations, no differential equations to solve. Then tell me <b>exactly which electron</b> made that map.'},
 {from:'Bernard Mosley, the professor\'s lab technician (retired)',subj:'Weekend: we\'ve rebuilt the professor\'s gun',body:'We\'ve rebuilt the professor\'s favourite electron gun: work out each split with maths, commit, then fire. <b>The professor would have loved this.</b>'}
]);

CASEMEMO('qm7',[
 {from:'Professor Anselm Rieke, External Examiner and Chair',subj:'Your examination: chapter 1 first',body:'We begin with chapter 1: where does your 26 ns lifetime come from? Derive it with Fermi\'s golden rule, then <b>test it against the decay counts</b>.'},
 {from:'Professor Elspeth Varga, your PhD supervisor',subj:'Chapter 2: the reactor worries',body:'Stray neutrons and a runaway reactor: the second examiner wants both answered. Learn your barns, Born and resonances, and <b>have your numbers ready</b>.'},
 {from:'Professor Elspeth Varga, your PhD supervisor',subj:'Chapter 3: that flip in your lab book',body:'I knew someone would spot that flip from bright to dark. Work through Berry\'s phase until you can <b>explain it calmly</b>, then tackle Aharonov–Bohm.'},
 {from:'Professor Elspeth Varga, your PhD supervisor',subj:'Chapter 4: every path, one beam',body:'Every path at once, yet your beam goes straight for 1.3 km. Show <b>why the classical path wins</b>, then follow the idea into imaginary time.'},
 {from:'Professor Elspeth Varga, your PhD supervisor',subj:'Chapter 5: give them a number',body:'The fifth examiner wants a number, not a feeling. Use partial traces and entanglement entropy to say <b>how much entanglement you actually have</b>.'},
 {from:'Professor Elspeth Varga, your PhD supervisor',subj:'Chapter 6: the last before the live test',body:'Last chapter before the live run: the fields everything is made of. Be ready to explain <b>why the photon has no mass</b>.'},
 {from:'Professor Anselm Rieke, External Examiner and Chair',subj:'Final day: run the Bell test for us',body:'The panel is assembled and the Bell test is live. Predict every shot, commit, then fire, and <b>show us your thesis stands</b>.'}
]);
