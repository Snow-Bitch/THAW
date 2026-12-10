export const OPENING_TWEE_SOURCE = `
:: cafe_waiting [prologue cafe scene]
@title: A Corner Table
@location: Harborview Café · Late Afternoon
@locationId: cafe
@onEnter: flags.prologue_started = true

The Harborview Café sits two blocks from the ferry terminal, the kind of place that still prints its specials on a chalkboard and keeps the same chipped mugs year after year. Rain streaks the front windows. You have been nursing the same cup of coffee for twenty minutes.

Your parent’s message had been short and unexpected.

*I know it’s been years. The doctors gave me a number. I don’t have much time left. Please meet me. I just want to see you once before the end.*

You almost didn’t come. Orphans learn early that hope is expensive. Still, here you are—watching the door, listening for a voice you only half-remember.

A server refills your cup without asking. Outside, a bus sighs to a stop. The café door opens with a soft chime.

Someone steps in, scanning the room. Their eyes find you. Recognition, or something close enough to it, softens their face.

They take a half-step forward and call out a name—your name—across the quiet café.

@input: playerName -> cafe_reunion | What do they call you? | Answer

:: cafe_reunion [prologue cafe]
@title: Across the Table
@location: Harborview Café · Late Afternoon
@onEnter: flags.met_parent = true

“{{flags.playerName}}.”

The name lands with the weight of years you never shared. Your parent slides into the chair opposite you, rain still beading on their coat. Up close they look thinner than the voice in the message suggested—tired around the eyes, but smiling like someone who has been waiting a long time.

“I wasn’t sure you’d come,” they say. “I wouldn’t have blamed you.”

They order nothing. Their hands stay folded on the table, restless. When they finally speak again the words come carefully, as if rehearsed.

“The doctors say the treatment might buy me another year, maybe two. But the clinic wants the money up front. Insurance won’t touch it. I’ve already borrowed everything I can under my own name.”

A pause. The café hums around you—espresso machine, low conversation, the scrape of a chair.

“There’s a private lender who will cover the rest. The rates are ugly, but the terms are simple. They only need a co-signer. Someone with a clean record. Someone who… still has years ahead of them.”

Their eyes meet yours.

“I know I have no right to ask. I disappeared. I left you with nothing. But if I can walk out of that clinic with a little more time, I want to spend some of it making things right. I just need you to sign.”

[[Ask how much the loan is for -> cafe_amount]]
[[Ask why they waited until now to contact you -> cafe_why_now]]
[[Sit in silence for a moment, then ask to see the papers -> cafe_papers]]

:: cafe_amount [prologue cafe]
@title: The Number
@location: Harborview Café

“Forty-eight thousand five hundred,” they say without flinching. “It covers the full course plus a small buffer for recovery. The lender already has the paperwork drawn up. We can go this afternoon if you’re willing.”

They slide a folded brochure across the table—glossy photos of a private oncology wing, smiling staff, soft lighting. It looks expensive. It looks real.

[[Ask why they waited until now to contact you -> cafe_why_now]]
[[Ask to see the loan papers -> cafe_papers]]
[[Tell them you need a day to think about it -> cafe_hesitate]]

:: cafe_why_now [prologue cafe]
@title: Years of Silence
@location: Harborview Café

They look down at their hands.

“Pride. Shame. The usual excuses. I told myself I’d come back when I had something to offer besides an empty apology. Then the diagnosis arrived and the clock started. I didn’t want the last thing you ever heard from me to be nothing at all.”

A long breath.

“I’m not asking for forgiveness today. I’m asking for a signature. After that… we can talk about the rest, if you still want to.”

[[Ask how much the loan is for -> cafe_amount]]
[[Ask to see the loan papers -> cafe_papers]]
[[Tell them you need a day to think about it -> cafe_hesitate]]

:: cafe_papers [prologue cafe]
@title: The Signature
@location: Harborview Café → Notary Office
@onEnter: flags.saw_loan_papers = true

The papers are waiting at a small notary two streets over—an unremarkable office above a dry cleaner. The lender’s representative is a soft-spoken man in a gray suit who never quite meets your eyes. The contract is thick, the interest rate brutal, the collateral clause written in language designed to be skipped.

Your parent signs first. Then the pen is offered to you.

For a moment the only sound is the rain against the window and the tick of a wall clock.

You sign.

The notary stamps the final page. Copies are made. Hands are shaken. The gray-suited man disappears into the afternoon with the original.

Your parent hugs you—brief, awkward, fierce. “Thank you,” they whisper against your shoulder. “I’ll call tomorrow. We’ll figure out the rest together.”

You watch them walk toward the ferry terminal until the rain swallows their silhouette.

[[A week later… -> one_week_later]]

:: cafe_hesitate [prologue cafe]
@title: One Day
@location: Harborview Café

“Of course,” they say quickly. “Take the night. Sleep on it. I’ll be at the same number.”

They leave a folded clinic brochure on the table when they go. You stay until your coffee goes cold.

In the end you call them the next morning.

[[Continue to the signing -> cafe_papers]]

:: one_week_later [prologue aftermath scene]
@title: One Week Later
@location: Your Apartment · Evening
@locationId: apartment
@onEnter: flags.parent_vanished = true

Seven days pass.

No calls. No messages. The number you were given rings once and goes to a disconnected tone. The clinic on the brochure does not exist—the address belongs to a long-shuttered print shop. The ferry manifests show no record of the name they used.

Then the letter arrives.

Cream bond paper. A familiar signature at the bottom that is no longer yours alone. A balance line that reads forty-eight thousand five hundred dollars, now accruing interest by the day. The letterhead belongs to a man named Vincent Moretti.

The final line is simple:

*We should talk. Come alone.*

An address in the Lower Harbor is written beneath it in the same careful hand.

[[Go to the address -> opening_note]]

:: opening_note [prologue harbor scene]
@title: The Promissory Note
@location: Moretti's Backroom · Lower Harbor
@locationId: harbor_office
@image: /src/assets/images/velvet_ledger_title_bg_1796929151339.jpg
@onEnter: flags.met_moretti = true; debt = 48500; addItem("promissory_note")

Rain drums against the frosted transom while Vincent Moretti slides a single sheet of cream bond paper across the mahogany desk. Your own signature sits at the bottom right—inked one week ago beside a hospital stamp that turned out to be counterfeit.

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
Tucked beneath the promissory copy you spotted earlier is a shipping manifest ink-stamped with the same harbour notary seal that authenticated the clinic letterhead. Someone went to considerable trouble to make the fiction hold.
<<else>>
He taps the forged ID. "Harborview Lounge references are already in place. Don’t test them."
<</if>>

<<if flags.challenged_moretti == true>>
Moretti’s mouth tightens at the memory of your earlier accusation, but he doesn’t raise the interest rate. “Boldness has a shelf life in my employ. Spend it carefully.”
<<else>>
He closes the portfolio with a soft, final click. “Miss a payment and the arrangement changes. Permanently.”
<</if>>

Your Satchel now holds your cover credentials, and the Locker Room kit has been added to your Wardrobe.

[[Take the service keycard and slip into the alley toward The Velvet Ledger -> dressing_room | | setRank("bartender"); unlockLocation("velvet_ledger"); unlockLocation("canal_arcade"); advanceShift()]]

:: dressing_room [casino locker_room hub]
@title: The Staff Locker Room
@location: Service Corridor · The Velvet Ledger
@locationId: velvet_ledger
@onEnter: flags.entered_salon = true; unlockLocation("velvet_ledger"); unlockLocation("canal_arcade"); triggerText("moretti_prep_ping")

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

The shift ends with a sealed envelope of cash and a single instruction from the pit: report for the next evening rotation. Matron Vane’s ledger has a new line with your cover name on it.

[[Return to the Service Corridor to prepare for your next shift -> dressing_room | | payShiftWage(); advanceShift(); willpower += 3]]
[[Linger near the private alcoves and try to overhear the high-stakes tables -> private_alcove | skill >= 20 | suspicion += 5; skill += 4 | Requires Skill 20]]

:: private_alcove [casino shift mature]
@title: The Curtained Alcove
@location: Upper Floor · The Velvet Ledger
@image: /src/assets/images/velvet_salon_interior_1796929151763.jpg
@onEnter: flags.visited_alcove = true; heat += 5

Thick velvet swallows the sound of the main floor. A single brass lamp lights a low table where two players and a hostess lean over a private faro layout. No one looks up when you approach with a tray of reserve rye.

You catch fragments: a shipping schedule, a name that matches one of Moretti’s rivals, a payout code spoken just once.

When the hostess finally glances your way, her expression is unreadable.

[[Set the drinks down cleanly and withdraw without speaking -> dressing_room | | skill += 5; suspicion -= 2; addItem("vault_ledger_scrap")]]
[[Linger half a breath too long, trying to memorize the code -> dressing_room | | skill += 3; suspicion += 6; heat += 4; addItem("vault_ledger_scrap")]]

:: promotion_server [casino promotion]
@title: Floor Assignment
@location: Matron Vane’s Office · The Velvet Ledger
@onEnter: setRank("server")

Matron Vane does not waste words. She slides a Bordeaux velvet ribbon across the desk and a revised schedule.

"You keep your hands steady and your mouth closed. From tonight onward, you carry trays past the blackjack felt and the curtained alcoves where the real money changes hands."

"Don't disappoint me, Valerie," Vane says quietly, locking the brass ledger cabinet behind her. "Girls who last on my floor learn to read the room before anyone speaks."

Your shift payout rises to $1,100 per shift, and the Bordeaux Velvet Ribbon is now available in your Wardrobe.

[[Return to the Service Corridor to prepare for your next shift -> dressing_room | | willpower += 5]]

:: loc_apartment [apartment hub]
@title: Your Apartment
@location: Lower Harbor · Studio 4B
@locationId: apartment

Thin morning light filters through the slatted blinds onto mismatched furniture and an unmade narrow bed. Outside, seagulls wheel over slick slate rooftops and harbor fog curls past the fire escape.

<<if hasItem("parent_ferry_stub")>>
Pinned beside the mirror is the damp Pier 4 ferry ticket—evidence that your parent stayed in town long enough to cash the lender’s draft before boarding the coastal boat.
<<else>>
A framed vanity mirror leans against the radiator beside a stack of unpaid utility envelopes.
<</if>>

You can drop the Valerie Mercer posture here, brew bitter stove-top coffee, or catch up on rest before your next evening rotation.

[[Sleep until the next shift and steady your nerves -> loc_apartment | | advanceShift(); willpower += 10; heat -= 8; suspicion -= 2]]
[[Brew black coffee and review your cover notes -> loc_apartment | | skill += 2; willpower += 3]]

:: loc_cafe [cafe hub]
@title: Harborview Café
@location: Harborfront · Ferry Row
@locationId: cafe

Rain beads along the front glass while the old espresso brass hisses behind the counter. Two blocks down, ferry horns echo across the water whenever a boat clears the breakwater.

<<if shift == "Late Night">>
Only the night janitor’s porch bulb burns above the awning; the chairs are stacked upside down on the tables until morning.
<<else>>
Warm steam drifts across the chipped marble counter, carrying snippets of dockside gossip alongside roasted chicory.
<</if>>

[[Order a mug of black coffee and watch the street -> loc_cafe | shift != "Late Night" | willpower += 4; suspicion -= 2; heat -= 3]]
[[Study the ferry schedule board by the payphone -> loc_cafe | | skill += 2]]

:: loc_harbor_office [harbor_office hub]
@title: Moretti’s Backroom
@location: Lower Harbor · Pier 7
@locationId: harbor_office

Behind the frosted freight office door, ledger books lie open beside brass scales and a damp ashtray. The balance inked under your name still reads {{debt | currency}}.

<<if shift == "Morning">>
The outer shutters are padlocked until midday; only a mail slot slits the painted steel door.
<<else>>
Yellow desk light spills over shipping manifests and the folded copy of your co-signed promissory note.
<</if>>

[[Check the posted repayment terms on the corkboard -> loc_harbor_office | | willpower += 1]]

:: loc_canal_arcade [canal_arcade hub]
@title: Maison Céleste
@location: Canal Arcade · Haberdashery
@locationId: canal_arcade

Velvet mannequins behind curved plate glass wear bias-cut silk and understated pearls designed for Canal Street’s late-night clientele. The shop bell chimes softly over oiled hardwood floors.

<<if shift == "Late Night">>
Heavy iron grilles lock across the glass arcade at midnight, though lamplight still glints off the mannequin collars inside.
<<else>>
Bolts of ivory satin, matte crepe, and boxed hosiery line the walnut shelving from floor to ceiling.
<</if>>

[[Browse the tailoring catalog and practice silk drape etiquette -> loc_canal_arcade | shift != "Late Night" | femininity += 3; skill += 2]]

:: talk_clara [cafe npc scene]
@title: Clara Lin — Counter Conversation
@location: Harborview Café · Espresso Bar
@locationId: cafe

Clara wipes a porcelain saucer dry with crisp, practiced flicks of her linen towel before leaning one elbow near the register.

"Back again?" she asks, lowering her voice under the rattle of the steam wand. "You look steadier than you did the afternoon you met that coat-and-raincoat ghost in the corner booth."

[[Ask if she noticed anything about your parent that afternoon -> talk_clara | !flags.asked_clara_parent | skill += 3; flags.asked_clara_parent = true]]
<<if flags.asked_clara_parent == true>>
Clara glances toward the misty window. "Only that they paid in crisp hundred-dollar bills from a folded grey envelope before walking out toward Pier 4—not the ferry counter, the side pier."
<</if>>
[[Ask which Canal Street regulars stop by before evening shifts -> talk_clara | | suspicion -= 2; skill += 2]]
[[Thank Clara and step back from the counter -> loc_cafe]]

:: talk_moretti [harbor_office npc scene]
@title: Vincent Moretti — Backroom Accounting
@location: Moretti's Backroom · Pier 7
@locationId: harbor_office

Moretti doesn't look up from his column of figures until the heavy brass latch clicks behind you. He unscrews his silver fountain pen and rests it beside the blotter.

"Time is interest," he says evenly. "If you walked all the way down to Pier 7, you either brought numbers from Vane's floor or you're asking how wide the leash runs."

[[Hand over the torn bar-tab cipher from the upstairs alcove -> loc_harbor_office | hasItem("vault_ledger_scrap") | removeItem("vault_ledger_scrap"); debt -= 750; suspicion -= 4; flags.delivered_alcove_intel = true]]
[[Ask how long Vane has controlled the Canal Street ledger -> talk_moretti | | skill += 2; willpower += 2]]
[[Report that your cover at The Velvet Ledger is holding -> loc_harbor_office | | suspicion -= 2]]

:: talk_vane [velvet_ledger npc scene]
@title: Matron Helena Vane — Floor Check
@location: The Velvet Ledger · Curtain Threshold
@locationId: velvet_ledger

Helena Vane holds a silver fountain clipboard tucked neatly against her forearm. Even off the main floor, her voice stays cool and measured.

<<if presentation >= 24>>
She glances over your collar, cuffs, and stance with quiet efficiency. "Clean lines tonight, Valerie. Keep your wrists relaxed when setting stemware and remember who pays for privacy."
<<else>>
Her gaze sharpens immediately at your street clothes. "This is a staff corridor, Miss Mercer, not a dockside boardinghouse. Do not set a single heel beyond this curtain until your kit meets salon standards."
<</if>>

[[Ask about expectations for moving up to Floor Server -> talk_vane | | skill += 2; heat += 2]]
[[Give a composed nod and step back to the locker corridor -> dressing_room | | suspicion -= 2; willpower += 2]]

:: talk_nadia [velvet_ledger npc scene]
@title: Nadia Novak — Locker-Room Tip
@location: Service Corridor · The Velvet Ledger
@locationId: velvet_ledger

Nadia leans against the edge of the gilt mirror, adjusting an emerald cufflink while watching the hallway door in the reflection.

"Matron Vane spots stiff shoulders faster than short pours," Nadia murmurs, tossing you a spare linen bar towel. "Breathe from your ribs, let the skirt shorten your stride instead of fighting it, and never look twice at the private booth tags."

[[Ask Nadia to coach your posture and glass balance -> dressing_room | | femininity += 3; skill += 3; heat += 2]]
[[Ask how long she has dealt at The Velvet Ledger -> talk_nadia | | skill += 2; willpower += 2]]
[[Thank Nadia and return to your locker -> dressing_room]]

:: talk_celeste [canal_arcade npc scene]
@title: Madame Céleste — Tailor's Desk
@location: Maison Céleste · Canal Arcade
@locationId: canal_arcade

Madame Céleste peers over silver half-moon spectacles as you step onto the Persian fitting runner, a linen measuring tape already draped across her collar.

"You carry yourself like someone learning silk for the first time," she observes softly, smoothing a crease near your shoulder. "Waiters at Vane’s house last six months if they stiffen up, or six years if the fabric moves with them."

[[Ask her for pointers on poise and evening salon presentation -> loc_canal_arcade | | femininity += 4; skill += 2; heat += 2]]
[[Thank Céleste and browse the arcade floor -> loc_canal_arcade]]

:: scene_apt_envelope [apartment scene]
@title: A Damp Envelope Under the Door
@location: Your Apartment · Threshold
@locationId: apartment

The brass key sticks slightly in the deadbolt. When the door swings inward, your boot brushes a folded manila slip wedged beneath the cracked linoleum threshold.

Inside isn’t a bill—it’s an uncollected forwarding envelope from the harbor post, stamped "Return to Sender." Wedged inside the torn crease is a Pier 4 coastal ferry ticket stub punched two hours after you signed Moretti’s loan paper, along with an ink-smudged baggage claim number.

They hadn't gone to an oncology clinic at all. They booked passage out before the ink dried.

[[Pocket the ferry stub and steady your breathing -> loc_apartment | | addItem("parent_ferry_stub"); willpower += 4; skill += 3]]

:: scene_apt_mirror [apartment scene]
@title: Quiet Mirror Practice
@location: Your Apartment · Studio Vanity
@locationId: apartment

With the blinds drawn against the harbor drizzle, nobody is watching your hands shake or timing your pours. You stand before the tilted dresser glass and practice keeping your chin level, wrists relaxed, and tone even.

An hour slips by before the canal fog thickens outside.

[[Finish rehearsing and note the improvement -> loc_apartment | | femininity += 4; willpower += 2; advanceShift()]]

:: scene_cafe_return [cafe scene]
@title: The Empty Corner Booth
@location: Harborview Café · Corner Window
@locationId: cafe

The chalkboard specials haven't changed since the afternoon you co-signed your life away, and nobody is sitting at the corner table by the rain-streaked glass.

Watching the booth from the doorway hits differently now that you carry Valerie Mercer’s municipal card in your pocket. Across the counter, two harbor clerks trade folded receipts with a runner wearing Pier 7 wool—proof that Moretti’s eyes reach clear across the waterfront.

[[Take a quiet seat and keep your head down -> loc_cafe | | skill += 3; heat += 2]]

:: scene_cafe_whispers [cafe scene]
@title: Dockside Crates
@location: Harborview Café · Back Booth
@locationId: cafe

Over the clatter of stoneware plates, two stevedores near the coal stove lower their voices just enough to make you listen closer.

They mention a midnight barge docking behind Canal Street twice a week—unmarked cases stamped with a crescent seal straight into Matron Vane's cellar lift.

[[Memorize the barge schedule and return to the counter -> loc_cafe | | skill += 4; suspicion -= 2; flags.heard_barge_rumor = true]]

:: scene_harbor_audit [harbor_office scene]
@title: First Shift Margin
@location: Moretti's Backroom · Desk Audit
@locationId: harbor_office

Moretti slides an amber glass aside and checks his pocket watch as you step across the oilcloth rug.

"First shift cleared without Vane calling Pier 7," he notes, making a crisp ink tick beside your account line. "Keep your poise above suspicion and your ears near the private booths. Here—consider this an advance credit against tonight's interest."

[[Take the small concession and step back out -> loc_harbor_office | | willpower += 3; debt -= 200]]

:: scene_salon_afterhours [velvet_ledger scene]
@title: Late-Night Alley Delivery
@location: Service Corridor · The Velvet Ledger
@locationId: velvet_ledger

A cold draft rolls down the brick stairs as a hooded porter props open the brass delivery door with a cedar crate. You flatten against the row of lockers, smoothing your cuffs before he spots your wrist tag.

As he passes under the sconce, you catch sight of the crescent wax stamp on the crate lid—matching the rumor along the waterfront—before the service door thuds shut.

[[Slip quietly back to the locker mirrors -> dressing_room | | skill += 4; suspicion -= 2; heat += 3]]

:: scene_arcade_fitting [canal_arcade scene]
@title: Private Silk Fitting
@location: Maison Céleste · Fitting Alcove
@locationId: canal_arcade

Behind a pleated velvet drape, Madame Céleste lifts a cedar hatbox tied with champagne ribbon from her back shelf. Inside rests a sheer mulberry headscarf folded cleanly between tissue leaves.

"From Moretti’s account—paid in advance for Valerie Mercer," she says softly, draping the silk once across your hair to show how cleanly it softens the brow under amber salon lamps. "Wear it when you want fewer eyes counting lines at the rail."

[[Accept the silk headscarf for your Wardrobe -> loc_canal_arcade | | unlockCloth("silk_headscarf"); femininity += 4]]
`;
