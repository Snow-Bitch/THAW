export const OPENING_TWEE_SOURCE = `
:: opening_note [prologue harbor]
@title: The Promissory Note
@location: Moretti's Backroom · Lower Harbor
@image: /src/assets/images/velvet_ledger_title_bg_1796929151339.jpg
@onEnter: flags.met_moretti = true

Rain drums against the frosted transom while Vincent Moretti slides a single sheet of cream bond paper across the mahogany desk. Your own signature sits at the bottom right—inked three weeks ago beside a hospital stamp that turned out to be counterfeit.

"Your parent took forty-eight thousand in cashier's checks and vanished off the coastal ferry," Moretti says, tapping a silver fountain pen against the balance line: {{debt | currency}}. "The oncology clinic on Fourth Street doesn't even exist."

<<if willpower >= 60>>
You keep your shoulders square and your voice level, refusing to let him see the cold hollow in your ribs.
<<else>>
Your pulse hammers against your collar; every exit in the backroom has a broad-shouldered silhouette standing beside it.
<</if>>

"I don't break legs over dead paper," Moretti continues, opening a leather portfolio. "I collect returns. Across the canal sits The Velvet Ledger—Helena Vane's women-only salon. Nobody from my crew can walk past her brass doors. You can."

[[Examine the forged hospital stamp on the desk -> moretti_terms | | skill += 3; flags.checked_clinic_records = true]]
[[Challenge Moretti: "You knew the clinic was fake before I signed." -> moretti_terms | willpower >= 50 | suspicion += 4; willpower += 4; flags.challenged_moretti = true | Requires Willpower 50]]
[[Keep quiet and ask what Vane's salon expects of a new hire -> moretti_terms | | willpower -= 2; suspicion -= 2]]

:: moretti_terms [prologue briefing]
@title: Terms of Undercover Repayment
@location: Moretti's Backroom · Lower Harbor
@onEnter: unlockCloth("ivory_silk_blouse"); unlockCloth("obsidian_pencil_skirt"); unlockCloth("kitten_heel_pumps"); unlockCloth("pearl_studs"); unlockCloth("lace_camisole"); addItem("fake_id_valerie"); addItem("service_keycard"); addItem("calming_tonic")

Moretti pushes a cedar garment box and a laminated municipal card across the table. "As of tonight, your name on the payroll is Valerie Mercer. Start behind the backbar—keep your head low, learn the pour counts, and bring me the names inside Vane's private ledger."

<<if flags.checked_clinic_records == true>>
Tucked beneath the promissory copy you spotted earlier is a shipping manifest ink-stamped with the same harbour notary seal—proof your parent didn't vanish alone. You memorize the serial number before Moretti closes the folder.
<</if>>

<<if flags.challenged_moretti == true>>
Moretti's jaw tightens for half a second before his expression smooths back into a banker's smile. "Careful," he murmurs. "Sharp tongues get noticed fast under crystal chandeliers."
<<else>>
"Every shift pays down your balance," Moretti adds, snapping the portfolio shut. "Raise your standing, earn Vane's trust, and maybe you walk out owing nothing. Slip up, and my debt transfers to her basement."
<</if>>

Your Satchel now holds your cover credentials, and the Locker Room kit has been added to your Wardrobe.

[[Take the service keycard and slip into the alley toward The Velvet Ledger -> dressing_room | | setRank("bartender"); advanceShift()]]

:: dressing_room [casino locker_room]
@title: The Staff Locker Room
@location: Service Corridor · The Velvet Ledger
@onEnter: flags.entered_salon = true

Behind the brass-bound delivery door, the air smells of cedarwood polish, bergamot soap, and faint cigar smoke drifting from the main room above. Narrow vanity mirrors line the brick corridor beside a row of numbered lockers.

<<if presentation >= 25>>
In the warm vanity light, the tailored silk and structured crepe transform your silhouette into someone who belongs behind the salon's velvet curtains. Current Presentation: {{presentation}}/100.
<<else>>
Your reflection in the gilt mirror still looks unmistakably like an outsider in street clothes (Presentation: {{presentation}}/100). Open the Wardrobe panel on the right to put on your cover kit before Matron Vane inspects the floor.
<</if>>

<<if visitCount("dressing_room") > 1>>
The staff corridor is quiet between shifts, giving you a brief window to adjust your attire or steady your nerves.
<</if>>

[[Practice posture, cadence, and glasswork in the vanity mirror -> dressing_room | | femininity += 6; skill += 4; heat += 3]]
[[Step out to the salon floor for Matron Vane's pre-shift inspection -> floor_inspection | presentation >= 24 | | Open Wardrobe & reach Presentation 24]]

:: floor_inspection [casino inspection]
@title: Matron Vane's Inspection
@location: Velvet Salon Floor · Pre-Opening
@image: /src/assets/images/velvet_salon_interior_1796929151763.jpg

Emerald and crimson decanters catch the low amber pendant lamps along the walnut bar. Matron Helena Vane stands near the roulette rail with a silver clipboard, her slate-gray eyes measuring every new hire from hem to collar.

"Valerie Mercer," Vane reads aloud without looking up at first. "Your references list the Harborview Lounge. Tell me why a quiet hotel pourer applies to a closed-door club at midnight."

<<if presentation >= 34>>
She pauses as her gaze takes in the crisp drape of your blouse and measured stance—not a flicker of doubt crosses her brow.
<<elseif presentation >= 24>>
Her eyes linger a fraction of a second on your shoulders before returning to the clipboard. You pass muster, though barely.
<</if>>

<<if wearing("pearl_studs")>>
The subtle glint of the freshwater pearls draws a faint, approving nod from the pit steward beside her.
<</if>>

[[Offer a poised, practiced smile and cite the Harborview's private cellar hours -> first_shift_backbar | | skill += 4; suspicion -= 3; heat += 4]]
[[Keep your eyes lowered and reply briefly that you need steady evening wages -> first_shift_backbar | | willpower += 3; suspicion += 2]]
[[Compliment the walnut backbar's crystal stock to pivot the conversation -> first_shift_backbar | skill >= 18 | suspicion -= 5; femininity += 3 | Requires Skill 18]]

:: first_shift_backbar [casino shift]
@title: Behind the Brass Rail
@location: Main Bar · The Velvet Ledger
@image: /src/assets/images/velvet_salon_interior_1796929151763.jpg
@onEnter: flags.completed_first_shift = true

By ten o'clock the velvet drapes part and the room fills with low laughter, clinking ice, and the dry whir of ivory roulette balls. Behind the polished brass rail, every pour is watched by floor stewards and mirrored glass.

<<if effectiveSuspicion >= 30>>
Twice during the rush, a floor steward leans close to check your wrist tag—your elevated suspicion ({{effectiveSuspicion}}%) makes every spill feel twice as loud.
<<else>>
You settle into the rhythm of chilled coupes and measured bitters, drawing hardly a second glance across the mahogany counter.
<</if>>

Near midnight, two regulars in tailored dinner jackets leave a crumpled cocktail napkin beside an untouched glass of rye—scrawled with a table number and three four-digit ledger codes.

[[Pocket the torn napkin discreetly and finish closing the bar -> after_shift_alley | | addItem("vault_ledger_scrap"); skill += 5; femininity += 3; payShiftWage(); advanceShift()]]
[[Leave the napkin alone and focus purely on spotless service and tips -> after_shift_alley | | debt -= 200; skill += 4; suspicion -= 4; payShiftWage(); advanceShift()]]

:: after_shift_alley [casino shift_end]
@title: After Hours · Ledger Tally
@location: Service Alley · The Velvet Ledger

Cool harbor air hits your cheeks as the rear brass door latches shut behind you. Under the single amber sconce, you pull out your promissory tally and count what the shift shaved off Vincent Moretti's ledger.

Remaining Debt: {{debt | currency}} · Shifts Completed: {{shiftsCompleted}} · Rank: {{rankTitle}}.

<<if hasItem("vault_ledger_scrap")>>
The damp napkin in your pocket carries three table codes—your first hard clue toward whatever Helena Vane keeps upstairs.
<</if>>

<<if canPromote()>>
Word from the head steward says there is an opening on the main floor tomorrow evening—your Presentation ({{presentation}}) and Skill ({{skill}}) meet the threshold for Floor Server!
<<else>>
To qualify for Floor Server ($1,100/shift), you'll need Presentation 40, Skill 28, and Suspicion 55 or lower.
<</if>>

[[Apply for promotion to Floor Server before heading home -> server_promotion_brief | canPromote() | promoteIfEligible(); unlockCloth("velvet_headband") | Requires Presentation 40 & Skill 28]]
[[Return to the Locker Room to refine your wardrobe and poise -> dressing_room | | suspicion -= 3]]
[[Clock in for another Backbar Apprentice shift -> first_shift_backbar | | heat += 3]]

:: server_promotion_brief [casino milestone]
@title: A Step Closer to the Tables
@location: Pit Steward's Alcove · The Velvet Ledger
@image: /src/assets/images/velvet_salon_interior_1796929151763.jpg

Matron Vane slides a bordeaux velvet ribbon across the baize counter—the insignia of a Floor Server. From tomorrow night onward, you carry trays past the blackjack felt and the curtained alcoves where the real money changes hands.

"Don't disappoint me, Valerie," Vane says quietly, locking the brass ledger cabinet behind her. "Girls who last on my floor learn to read the room before anyone speaks."

Your shift payout rises to $1,100 per shift, and the Bordeaux Velvet Ribbon is now available in your Wardrobe.

[[Return to the Service Corridor to prepare for your next shift -> dressing_room | | willpower += 5]]
`;
