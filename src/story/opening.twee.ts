export const OPENING_TWEE_SOURCE = `
:: cafe_waiting [prologue cafe]
@title: A Corner Table
@location: Harborview Café · Late Afternoon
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

:: one_week_later [prologue aftermath]
@title: One Week Later
@location: Your Apartment · Evening
@onEnter: flags.parent_vanished = true

Seven days pass.

No calls. No messages. The number you were given rings once and goes to a disconnected tone. The clinic on the brochure does not exist—the address belongs to a long-shuttered print shop. The ferry manifests show no record of the name they used.

Then the letter arrives.

Cream bond paper. A familiar signature at the bottom that is no longer yours alone. A balance line that reads forty-eight thousand five hundred dollars, now accruing interest by the day. The letterhead belongs to a man named Vincent Moretti.

The final line is simple:

*We should talk. Come alone.*

An address in the Lower Harbor is written beneath it in the same careful hand.

[[Go to the address -> opening_note]]

:: opening_note [prologue harbor]
@title: The Promissory Note
@location: Moretti's Backroom · Lower Harbor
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
`;
