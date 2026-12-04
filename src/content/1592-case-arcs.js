/* ===== Case files: each case's investigation thread: the question, the finding each day adds, the verdict ===== */
CASEARC('qm1',{
 q:'Why can dim violet light do what a blinding red floodlight cannot?',
 goal:'Your deliverable: a proof, from the evidence, that only quantum physics explains it.',
 findings:[
  {t:'Light arrives in photons',pending:'Why does bright red light free no electrons at all?',s:'Light comes as photons with E = hf, and red photons carry less than caesium\'s 2.14 eV work function.'},
  {t:'Light is wave and particle',pending:'How many photons fill a laser beam, and how do they push?',s:'A green laser sends about 10¹⁶ photons a second, each with momentum h/λ: light is wave and particle.'},
  {t:'Matter is wavy too',pending:'Do electrons behave like waves?',s:'Electron diffraction rings shrink as 1/√V, exactly as λ = h/p predicts: matter has a wavelength too.'},
  {t:'Atoms have energy levels',pending:'Why does hydrogen glow in only a few exact colours?',s:'Each line is one photon from a drop between levels Eₙ = −13.6/n² eV, so only exact colours appear.'},
  {t:'Standing waves set the levels',pending:'Can a wave picture of the electron explain those levels?',s:'An electron standing wave fitted round the atom gives the Bohr radius of 53 pm and 13.6 eV from scratch.'},
  {t:'Uncertainty stops the collapse',pending:'Why doesn\'t the electron spiral into the proton?',s:'Squeezing the electron raises its kinetic energy faster than its potential energy falls, so atoms have a minimum size.'},
  {t:'The rules work together',pending:'Do all these rules hold together in one live atom?',s:'Photons are absorbed only if they match a gap (12.09 eV yes, 12.50 eV no); above 13.6 eV ionises.'}
 ],
 suspects:[
  {t:'Red light just needs more time',day:0,why:'Each red photon carries less energy than the work function.'},
  {t:'Light is only a wave',day:1,why:'The photoelectric effect needs photons; the double slit needs waves.'},
  {t:'Electrons are tiny balls',day:2,why:'Balls make no rings, yet the rings shrink as 1/√V.'},
  {t:'The electron spirals into the proton',day:5,why:'Squeezing it raises its kinetic energy faster than potential energy falls.'}
 ],
 vk:[
 ['Light comes in photons, E = hf',['photon','e = hf','e=hf','packets of energy','packet of energy','quanta of light','quantum of light','particles of light','particle of light'],0],
 ['Matter is wavy too',['matter wave','de broglie','h/p','h/mv','electrons are waves','electron is a wave','electrons behave like waves','electron behaves like a wave','wavelength of the electron','electron wavelength'],2],
 ['Atoms have fixed energy levels',['energy level','discrete energ','quantised energ','quantized energ','fixed energ','only certain energ','allowed energ'],3],
 ['Uncertainty keeps the atom its size',['uncertainty','heisenberg','δx δp','δxδp','stops the electron spiral','doesn\'t spiral','does not spiral','stops it collapsing','stops the atom collapsing'],5]],
 vneed:3,vmin:25,
 verdict:'<b>Only quantum mechanics fits all the evidence</b>: light comes in photons, matter is wavy, and atoms have fixed energy levels and a size kept by uncertainty.'
});
CASEARC('qm2',{
 q:'What rules does a particle that walks through walls obey?',
 goal:'Your deliverable: the rulebook the ghost obeys, proved from the lab\'s logbook.',
 findings:[
  {t:'|ψ|² is probability',pending:'Why does the detector never fire in the middle?',s:'ψ gives odds, not position: |ψ|² is probability density, and the n = 2 state has a node mid-box.'},
  {t:'Only special energies allowed',pending:'Which energies can a vibrating molecule have, and why?',s:'Only special energies give a ψ that stays finite: 0.5, 1.5, 2.5 ħω. That is where quantisation comes from.'},
  {t:'The box weighs a muon',pending:'What is the mystery particle in the box?',s:'Box energies follow Eₙ = n²h²/(8mL²); the 1/L² and 1/m laws weighed it as a muon, 207 electron masses.'},
  {t:'Size sets the colour',pending:'Can you design a nanocrystal that glows a chosen colour?',s:'A quantum dot\'s colour depends only on its size, through the 1/L² box energy: 2.5 nm glows green.'},
  {t:'Particles tunnel through walls',pending:'How does current cross empty space?',s:'ψ decays inside a barrier but doesn\'t vanish, so T ≈ e^(−2κa); the microscope revealed a 4.5 eV work function.'},
  {t:'Measuring changes the state',pending:'Why do atoms forget their spin between magnets?',s:'Spin gives up or down with P = cos²(θ/2), measuring wipes the old answer, and Bell rules out hidden instructions.'},
  {t:'Measurement steers the beam',pending:'Can you predict silver atoms through chains of magnets?',s:'A middle 45° magnet raised the 90° up count from 50% to 73%: measuring really changes the state.'}
 ],
 suspects:[
  {t:'The middle detectors are broken',day:0,why:'ψ has a node mid-box, so no hits there.'},
  {t:'The particle is a proton',day:2,why:'The 1/m law weighed it at 207 electron masses: a muon.'},
  {t:'Atoms remember their spin',day:5,why:'After a 90° magnet, half come out up and half down.'},
  {t:'Hidden instructions fix each answer',day:5,why:'Bell tests rule out answers fixed in advance.'}
 ],
 vk:[
 ['|ψ|² gives the odds',['|ψ|²','ψ²','probability of finding','probability density','born rule','wavefunction gives the probabilit','wave function gives the probabilit'],0],
 ['Only special energies are allowed',['only certain energ','only special energ','allowed energ','quantised energ','quantized energ','discrete energ','energy level'],1],
 ['It tunnels through barriers',['tunnel'],4],
 ['Measuring changes the state',['measurement changes','measuring changes','measuring it changes','collapses','collapse of','resets the state','forgets its earlier','last result'],5]],
 vneed:3,vmin:25,
 verdict:'The ghost obeys a wavefunction: |ψ|² gives the odds, only special energies are allowed, it tunnels through barriers, and measuring changes it. Nothing is definite until you look.'
});
CASEARC('qm3',{
 q:'Does every part of the MRI scanner work as quantum mechanics says?',
 goal:'Your deliverable: a physicist\'s sign-off so the scanner can scan patients.',
 findings:[
  {t:'Amplitudes add, then square',pending:'Why does the receiver\'s signal almost cancel itself?',s:'Amplitudes add first and square afterwards: a = 0.6 and b = 0.4 gave readings from 1000 down to 40.'},
  {t:'Exact momentum, no position',pending:'Why does an electron beam spread across the room?',s:'A plane wave has exact momentum p = ħk but no position; packets spread, reaching 5.8 m in 10 µs.'},
  {t:'Measurements give eigenvalues',pending:'Why does the sensor never show its average reading?',s:'Quantities are operators: runs give eigenvalues 1.5 or 6.0 eV; ⟨E⟩ = 4.38 eV is only an average.'},
  {t:'Zero-point energy never stops',pending:'Can the molecule ever stop vibrating?',s:'Its levels are (n + ½)ħω, so the lowest is 0.179 eV, not zero: the uncertainty principle forbids rest.'},
  {t:'Radio photons fit the gap',pending:'What do the scanner\'s radio photons carry?',s:'Ladder operators count photons; the scanner\'s 64 MHz photons carry 2.65 × 10⁻⁷ eV, exactly a proton spin\'s gap.'},
  {t:'Spin is a vector',pending:'How do you predict a proton spin\'s measurements?',s:'A proton\'s spin is a 2-component vector: projecting predicts each result, tomography rebuilt one, and in the magnet it precesses.'},
  {t:'Tipped spins broadcast',pending:'What do pulses do to a spin inside the scanner?',s:'A 180° pulse flips ↑ to ↓; a 90° pulse tips spins onto the equator, where they sweep round, broadcasting.'}
 ],
 suspects:[
  {t:'The dip is just noise',day:0,why:'Amplitudes add before squaring, so the two routes cancel.'},
  {t:'The average is a possible reading',day:2,why:'One run gives only an eigenvalue: 1.5 or 6.0 eV.'},
  {t:'The spectrometer has an offset',day:3,why:'Levels are (n + ½)ħω, so the ground state keeps ½ħω.'},
  {t:'Any radio frequency would work',day:4,why:'Only 64 MHz photons match the proton spin gap.'}
 ],
 vk:[
 ['Amplitudes add, then square',['amplitudes add','add the amplitudes','adding amplitudes','amplitudes interfere','then square','square the total'],0],
 ['Measurements give eigenvalues',['eigenvalue','eigenstate'],2],
 ['Radio photons match the spin gap',['64 mhz','matches the gap','match the gap','matches the energy gap','resonan','photon energy equals','radio photons'],4],
 ['Tipped spins precess and broadcast',['precess','larmor'],6],
 ['Every part runs on quantum mechanics',['every part','all parts','each part','sign off','signed off','sign it off','is safe to','works as quantum mechanics','obeys quantum mechanics','follows quantum mechanics'],6]],
 vneed:3,vmin:25,
 verdict:'Signed off: every part runs on quantum mechanics, and protons tipped by a 90° pulse precess at 64 MHz, broadcasting the radio signal that becomes the image.'
});
CASEARC('qm4',{
 q:'Is nebulium a new element, and if not, what is shining?',
 goal:'Your deliverable: a signed verdict on nebulium for the observatory.',
 findings:[
  {t:'Rotation comes in steps',pending:'How do real atoms handle rotation?',s:'Angular momentum is quantised, and spin splits sodium\'s line in two.'},
  {t:'The green line isn\'t hydrogen',pending:'Do hydrogen\'s levels explain all the nebula\'s lines?',s:'Red and blue lines fit Eₙ = −13.6/n² eV, but the green line would need n = 3.84: not hydrogen.'},
  {t:'Lines hide finer structure',pending:'What happens to lines up close, or in a magnet?',s:'Fine structure (about α² × 13.6 eV), the Lamb shift and a magnetic field split lines into finer, predictable parts.'},
  {t:'No gap for nebulium',pending:'Is there a gap in the periodic table for nebulium?',s:'Pauli exclusion and the filling order build the periodic table with no room for nebulium; oxygen is 1s² 2s² 2p⁴.'},
  {t:'The star behind the glow',pending:'What holds up the nebula\'s dying star?',s:'Fermion degeneracy pressure, which needs no heat, holds up the nebula\'s core: a white dwarf of 0.6 solar masses.'},
  {t:'The green is forbidden oxygen',pending:'Which rule does the green line break, and where can it shine?',s:'The green line is a forbidden jump that only shines where atoms are left alone long enough: it is oxygen.'},
  {t:'Selection rules govern every jump',pending:'Which ways down may a live atom\'s electron go?',s:'Only jumps the selection rules allow happen fast, giving 656, 122 and 103 nm light, while 2s stays stuck.'}
 ],
 suspects:[
  {t:'Hydrogen makes the green line',day:1,why:'No hydrogen jump gives its energy: it fits no level gap.'},
  {t:'A new light element',day:3,why:'Every Z from 1 to 30 is already taken.'},
  {t:'Forbidden lines can never shine',day:5,why:'In thin gas the ion waits out its 37 s and glows.'}
 ],
 vk:[
 ['Nebulium is not a new element',['not an element','not a new element','no new element','isn\'t an element','isn\'t a new element','no gap in the periodic','no room in the periodic','every z from 1 to 30','already taken'],3],
 ['It is oxygen',['oxygen','o iii','oiii','o2+','o²⁺'],5],
 ['Doubly ionised',['doubly ionis','doubly ioniz','lost two electrons','missing two electrons','two electrons missing','two electrons removed'],5],
 ['A forbidden transition',['forbidden','breaks the selection rule','breaks a selection rule','metastable'],5],
 ['Only a near-empty nebula allows it',['thin gas','near-empty','nearly empty','almost empty','low density','rarely bumped','rarely collide','few collisions','no collisions','collisions are rare','knocked out of','bumped out of'],5]],
 vneed:3,vmin:25,
 verdict:'Nebulium is not an element: it is doubly ionised oxygen, glowing on a forbidden transition that only a near-empty nebula allows.'
});
CASEARC('qm5',{
 q:'Which of the Frontier Lab\'s seven bold claims stand up to the data?',
 goal:'Your deliverable: the review panel\'s verdict on what to fund.',
 findings:[
  {t:'The source is mixed',pending:'Is the source\'s "perfect" superposition really pure?',s:'The source\'s arrow is only 0.80 long: a mixed state of purity 0.82, so Claim A fails.'},
  {t:'Qubits forget too fast',pending:'Do the qubits remember long enough for the proposal\'s plans?',s:'Decoherence gives T₁ = 50 µs and T₂ = 20 µs, room for only about 400 gates: Claim B fails.'},
  {t:'Entangle yes, copy no',pending:'Can the circuit make entangled pairs and copy qubits?',s:'H then CNOT makes Bell pairs, but no-cloning forbids copying a superposition: Claim C is half true.'},
  {t:'Not instant, not cheap',pending:'Could this computer really break the internet?',s:'Grover is only a √N speed-up, and Shor on RSA needs about 4 million physical qubits: Claim D fails.'},
  {t:'The positron source is real',pending:'Do the cloud-chamber tracks show real antimatter?',s:'Tracks give 0.511 MeV with positive charge, a positron; back-to-back 511 keV photons power PET. Claim E is sound.'},
  {t:'Casimir yes, everything no',pending:'Can empty space really push the vacuum chip\'s plates?',s:'Casimir force is real (130 kPa at 10 nm), but the Standard Model lacks gravity: Claim F is mixed.'},
  {t:'Every prediction held',pending:'Does the live processor behave as the amplitudes predict?',s:'Interference, a Bell pair and a 13.9 µs wait giving 75% all matched: the panel can sign its verdict.'}
 ],
 suspects:[
  {t:'A perfect superposition source',day:0,why:'Its arrow is only 0.80 long: a mixed state.'},
  {t:'Qubits that remember long enough',day:1,why:'T₂ = 20 µs leaves room for only about 400 gates.'},
  {t:'Breaking RSA within a year',day:3,why:'Shor needs about 4 million physical qubits.'},
  {t:'A simulator that explains gravity',day:5,why:'Gravity and dark matter aren\'t in the Standard Model at all.'}
 ],
 vk:[
 ['Fund the antimatter wing',['fund the antimatter','antimatter wing is sound','antimatter claim stands','antimatter claim holds','positron claim','positrons are real','fund the positron'],4],
 ['Fund the vacuum chip: Casimir is real',['casimir force is real','casimir is real','fund the vacuum chip','vacuum chip is sound','casimir effect is real','casimir claim'],5],
 ['The quantum computer doesn\'t hold up',['send the quantum computer back','quantum computer back','quantum computer fails','quantum computer doesn\'t','quantum computer does not','quantum computer is overclaimed','don\'t fund the quantum','do not fund the quantum','decoherence','too few gates','t2','t₂'],3],
 ['The claims need honest numbers',['honest numbers','honest data','overclaim','exaggerat','not all the claims','not every claim','some claims fail','claims fail','claim fails'],6]],
 vneed:3,vmin:25,
 verdict:'Fund the antimatter wing and the vacuum chip, whose Casimir force is real; send the quantum computer back for honest numbers.'
});
CASEARC('qm6',{
 q:'Can every circled result be derived again and match the lab data?',
 goal:'Your deliverable: restored notebook pages, each result derived and tested, ready for display.',
 findings:[
  {t:'The box from scratch',pending:'Where do the box\'s n² energy levels come from?',s:'Separating variables gives stationary states, and the walls force kL = nπ: the molecule is a 1.00 nm chain.'},
  {t:'Three states in the well',pending:'How many bound states does a finite well hold?',s:'Matching ψ and ψ′ at the walls, solved by graph, shows z₀ = 4 holds three bound states, confirmed by shooting.'},
  {t:'Steps reflect, currents count',pending:'Why do electrons bounce off a step they could climb?',s:'R = 0.146 at the step; T comes from the probability current, and the junction is 0.25 nm thick.'},
  {t:'Gamow explains polonium\'s clocks',pending:'How can one barrier rule give such different half-lives?',s:'A delta layer binds one 65.6 meV state, and WKB\'s Gamow factor explains polonium half-lives spanning 14 powers of ten.'},
  {t:'Heisenberg, proved',pending:'Is there a limit to how sharp a wave packet can be?',s:'Fourier transforms build ψ from plane waves; a Gaussian reaches ΔxΔp = ħ/2, and Cauchy–Schwarz proves none does better.'},
  {t:'Algebra alone gives levels',pending:'Can levels and spin come without solving differential equations?',s:'Ladder operators give (n + ½)ħω, a stopping series makes n whole (3d here), and commutators allow spin ½.'},
  {t:'Packets split as predicted',pending:'Will fired wave packets split exactly as the maths predicts?',s:'Each packet split as predicted: 3% back off the 4 eV step, about 1 in 400 through a thick barrier.'}
 ],
 suspects:[
  {t:'Reuse the infinite well answer',day:1,why:'Finite walls let ψ leak out as an exponential tail.'},
  {t:'Nothing reflects when E > V₀',day:2,why:'A sudden change in wavenumber reflects part of the wave.'},
  {t:'A zero-width well binds nothing',day:3,why:'Integrating across x = 0 gives one bound state.'},
  {t:'The levels were just guessed',day:5,why:'Commutators alone give (n + ½)ħω, with no guessing.'}
 ],
 vk:[
 ['It all follows from the Schrödinger equation',['schrödinger equation','schrodinger equation','schroedinger equation'],0],
 ['Each result was derived again',['derived again','re-derived','rederived','derived every','derived each','each result can be derived','every result can be derived','can all be derived','all be derived','follows from the schrödinger','follow from the schrödinger','follows from the schrodinger','follow from the schrodinger','honest steps','step by step'],0],
 ['The results matched the lab data',['matched the lab data','match the lab data','matches the lab data','agree with the lab','agreed with the lab','agrees with the lab','matched the data','match the data','agree with the data','agreed with the data','within a percent','fit the data','matched the professor','match the professor','matched his lab data','each one matched','all matched'],6],
 ['Levels, tunnelling and uncertainty',['tunnel','energy level','uncertainty','gamow','bound state'],4]],
 vneed:3,vmin:25,
 verdict:'Every circled result follows from the Schrödinger equation and a few honest steps, and each one matched the professor\'s lab data.'
});
CASEARC('qm7',{
 q:'Is the universe really not locally real, as your thesis claims?',
 goal:'Your deliverable: a thesis defended chapter by chapter before the examiners.',
 findings:[
  {t:'The source\'s clock checks out',pending:'How long do the source atoms stay excited?',s:'Fermi\'s golden rule, Γ = (2π/ħ)|V|²ρ, predicted a 26 ns lifetime, and the measured decay curve agreed.'},
  {t:'The reactor keeps itself steady',pending:'What keeps the reactor next door steady?',s:'Cross sections in barns describe it; Doppler-broadened U-238 resonances give negative feedback that keeps it steady.'},
  {t:'A geometric sign flip',pending:'Why does the spin come back upside down?',s:'A slow equatorial loop adds a Berry phase of π, a geometric sign flip that explained the dark signal.'},
  {t:'Photons take the stationary path',pending:'Why do the photons travel in straight lines?',s:'In Feynman\'s sum over paths only those near stationary action add up, and δS = 0 gives Newton\'s laws.'},
  {t:'Entanglement measured in bits',pending:'How entangled are the lab\'s pairs, and what does each half know?',s:'Each half alone is completely mixed; a Bell pair holds one bit of entanglement, the real source about 0.94 bits.'},
  {t:'Every particle is a field quantum',pending:'What are the experiment\'s particles really made of?',s:'Particles are quanta of fields, Noether\'s theorem gives conservation laws, and local gauge symmetry forces a massless photon.'},
  {t:'The local limit is beaten',pending:'Can entangled pairs beat the limit every local theory obeys?',s:'Local theories obey |S| ≤ 2; entangled pairs hit 2√2, and the real source still reaches about 2.6.'}
 ],
 suspects:[
  {t:'Only the classical path counts',day:3,why:'Every path adds an equal arrow; stationary ones survive.'},
  {t:'Each atom has its own state',day:4,why:'Each half alone is completely random; only the pair is pure.'},
  {t:'Local hidden instructions',day:6,why:'Local theories obey |S| ≤ 2, but the pairs reached about 2.6.'},
  {t:'Faster-than-light messages',day:6,why:'Bob sees 50/50 whatever Alice does.'}
 ],
 vk:[
 ['Not locally real',['not locally real','isn\'t locally real','is not locally real','no local hidden','local realism fails','local realism is wrong','local hidden variables fail','rules out local','no local theory','nonlocal','non-local'],6],
 ['The CHSH limit is beaten',['above 2','bigger than 2','greater than 2','more than 2','beats the limit','beat the limit','beats 2','2√2','2.8','violat','exceeds 2','breaks the bell','breaks bell'],6],
 ['Entangled pairs',['entangl'],4],
 ['Each side alone is random',['each side alone is random','each side is random','on its own is random','alone looks random','50/50','50 50','locally random','completely random'],4],
 ['Relativity is safe',['no faster than light','no faster-than-light','can\'t send a message','cannot send a message','can\'t signal','cannot signal','no signalling','no signaling','relativity is safe','doesn\'t break relativity','does not break relativity'],6]],
 vneed:3,vmin:25,
 verdict:'The universe is not locally real: entangled pairs beat the CHSH limit of |S| ≤ 2, reaching about 2.6, yet each side alone sees random results, so relativity is safe.'
});
