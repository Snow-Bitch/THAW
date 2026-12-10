export const OPENING_TWEE_SOURCE = `
:: loc_apartment [hub prologue]
@title: Studio 4B
@location: Your Apartment · Lower Harbor
@locationId: apartment
@mode: hub

A narrow fourth-floor walk-up. Rain ticks against the single window. The radiator clanks. Last night’s takeout has gone cold on the counter.

This is the only place in the Lower Harbor that still feels like it belongs to you.

<<if flags.signed_loan == true && flags.parent_vanished != true>>
A week has passed since the signing. The silence from your parent has gone from odd to alarming.
<</if>>

<<if flags.met_moretti == true && flags.agreed_to_undercover == true>>
Somewhere across the canal, The Velvet Ledger is waiting. Your cover kit is packed. The debt on Moretti’s books is not going to pay itself.
<</if>>

:: scene_apartment_unknown_text [prologue apartment scene]
@title: Unknown Number
@location: Your Apartment · Lower Harbor
@locationId: apartment
@mode: scene
@onEnter: flags.read_parent_text = true

Your phone buzzes against the scuffed table.

Unknown number. One new message—then another before you can unlock the screen.

**Unknown:**
I know it’s been years.
I don’t have the right to ask for anything.
The doctors gave me a number. It isn’t a good one.
Please. Just coffee. Harborview Café, this afternoon.
I only want to see you once before the end.

A third bubble arrives.

**Unknown:**
I’ll be at the corner table by the window. 3 o’clock.

The number is local. The tone is careful, almost formal—like someone practicing how to sound human again.

[[Reply that you’ll come -> scene_apartment_reply_yes | | flags.agreed_to_meet = true]]
[[Reply asking who this is -> scene_apartment_reply_who]]
[[Leave it unanswered for now -> loc_apartment | | flags.saw_parent_invite = true]]

:: scene_apartment_reply_who [prologue apartment scene]
@title: Unknown Number
@location: Your Apartment · Lower Harbor
@locationId: apartment
@mode: scene

You type:

*Who is this?*

The reply comes almost immediately.

**Unknown:**
It’s me. Your parent.
I don’t expect you to believe that over text.
Just come. If you look at my face and want to leave, leave.

[[Agree to meet them -> scene_apartment_reply_yes | | flags.agreed_to_meet = true]]
[[Put the phone down -> loc_apartment | | flags.saw_parent_invite = true]]

:: scene_apartment_reply_yes [prologue apartment scene]
@title: Unknown Number
@location: Your Apartment · Lower Harbor
@locationId: apartment
@mode: scene
@onEnter: flags.agreed_to_meet = true; unlockLocation("cafe")

You type a short confirmation and hit send.

The typing indicator appears, then vanishes. No further messages.

Harborview Café is unlocked on your map—fifteen minutes on foot if you cut through the alley behind the dry cleaner.

Open **Travel** when you are ready to go.

[[Stay in the apartment a moment longer -> loc_apartment]]

:: scene_apartment_week_later [prologue apartment scene]
@title: One Week Later
@location: Your Apartment · Lower Harbor
@locationId: apartment
@mode: scene
@onEnter: flags.parent_vanished = true; advanceDay(7)

Seven days since the signing.

No calls. No messages. The number you were given rings once and goes to a disconnected tone. The clinic on the brochure does not exist—the address belongs to a long-shuttered print shop. Ferry manifests show no record of the name they used.

Your phone buzzes.

A new number.

**V. Moretti:**
We need to talk about the half-million on my books.
Iron Anchor, Pier 9. Tonight. Come alone.

[[Try to message your parent -> scene_apartment_blocked]]
[[Check the map for the Iron Anchor -> loc_apartment | | unlockLocation("iron_anchor")]]

:: scene_apartment_blocked [prologue apartment scene]
@title: Blocked
@location: Your Apartment · Lower Harbor
@locationId: apartment
@mode: scene
@onEnter: flags.tried_parent_text = true; unlockLocation("iron_anchor")

You open the old thread and type.

*Where are you? The clinic isn’t real. Call me.*

The message fails to send.

**This number has blocked you.**

A second attempt produces the same result.

Whatever door was open a week ago is closed.

The Iron Anchor is now on your map—Pier 9, a bar that does not bother with tourists.

[[Return to the apartment -> loc_apartment]]

:: loc_cafe [hub prologue]
@title: Harborview Café
@location: Harborview Café · Ferry Row
@locationId: cafe
@mode: hub

Chipped mugs. Rain-streaked glass. The espresso machine wheezes like it is dying on purpose. Dockworkers trade rumors near the stove before the evening boats depart.

<<if flags.met_parent != true>>
You have not taken a table yet. The corner by the window is empty.
<</if>>

<<if flags.signed_loan == true>>
The corner table where you signed your life into someone else’s ledger is occupied by strangers now.
<</if>>

:: scene_cafe_waiting [prologue cafe scene]
@title: Corner Table
@location: Harborview Café · Ferry Row
@locationId: cafe
@mode: scene
@onEnter: flags.arrived_cafe = true

You take the corner table by the window.

Twenty minutes pass. Then thirty.

The door opens with the soft chime of the bell. Someone steps in out of the drizzle, scans the room, and stops when their eyes find you.

Recognition—or something close enough—softens their face.

They take a half-step forward and call a name across the quiet café. Your name.

@input: playerName -> scene_cafe_reunion | What do they call you? | Answer

:: scene_cafe_reunion [prologue cafe scene]
@title: Across the Table
@location: Harborview Café · Ferry Row
@locationId: cafe
@mode: scene
@onEnter: flags.met_parent = true

“{{flags.playerName}}.”

The name lands heavier than it should. Your parent slides into the chair opposite you, coat still beaded with rain. Up close they look thinner than memory, tired around the eyes, but the smile is real enough to hurt.

“I wasn’t sure you’d come,” they say. “I wouldn’t have blamed you.”

They do not order anything. Their hands stay folded on the table, restless.

For a while the talk is careful and small—years compressed into polite questions. Where you’ve been living. Whether the apartment is warm enough in winter. Nothing that touches the gap between you.

Then the careful version runs out.

[[Let the silence stretch -> scene_cafe_cancer]]
[[Ask why they contacted you now -> scene_cafe_why_now]]
[[Tell them you almost didn’t come -> scene_cafe_almost]]

:: scene_cafe_almost [prologue cafe scene]
@title: Across the Table
@location: Harborview Café · Ferry Row
@locationId: cafe
@mode: scene

“I almost didn’t,” you say.

They nod as if they expected that. “I almost didn’t write. Pride is a stupid reason to die alone.”

A breath.

“I should just say it.”

[[Continue -> scene_cafe_cancer]]

:: scene_cafe_why_now [prologue cafe scene]
@title: Years of Silence
@location: Harborview Café · Ferry Row
@locationId: cafe
@mode: scene

They look at the rain on the glass.

“Pride. Shame. The usual excuses. I told myself I’d come back when I had something to offer besides an empty apology. Then the diagnosis arrived and the clock started.”

A long breath.

“I didn’t want the last thing you ever heard from me to be nothing at all.”

[[Continue -> scene_cafe_cancer]]

:: scene_cafe_cancer [prologue cafe scene]
@title: The Ask
@location: Harborview Café · Ferry Row
@locationId: cafe
@mode: scene
@onEnter: flags.heard_cancer = true

“The doctors say the treatment might buy me another year. Maybe two. But the clinic wants the money up front. Insurance won’t touch experimental protocols. I’ve already borrowed everything I can under my own name.”

They finally look at you directly.

“There’s a private lender who will cover the rest. The rates are ugly. The terms are simple. They only need a co-signer—someone with a clean record. Someone who still has years ahead of them.”

A folded brochure slides across the table. Glossy photos of a private oncology wing. Soft lighting. Smiling staff. It looks expensive. It looks real.

“Five hundred thousand,” they say quietly. “It covers the full course and a buffer for recovery. The lender already has the paperwork. We can go this afternoon if you’re willing.”

The number sits between you like a third person at the table.

[[Ask to see the papers -> scene_cafe_papers]]
[[Ask what happens if the treatment doesn’t work -> scene_cafe_what_if]]
[[Tell them you need time to think -> scene_cafe_hesitate]]

:: scene_cafe_what_if [prologue cafe scene]
@title: The Ask
@location: Harborview Café · Ferry Row
@locationId: cafe
@mode: scene

“Then at least I tried,” they say. “And you would still be free of me either way.”

It is not a comforting answer.

[[Ask to see the papers -> scene_cafe_papers]]
[[Tell them you need time to think -> scene_cafe_hesitate]]

:: scene_cafe_hesitate [prologue cafe scene]
@title: One Night
@location: Harborview Café · Ferry Row
@locationId: cafe
@mode: scene

“Of course,” they say quickly. “Take the night. Sleep on it. I’ll be at the same number.”

They leave the brochure on the table when they go.

In the end you call them the next morning.

[[Continue to the signing -> scene_cafe_papers]]

:: scene_cafe_papers [prologue cafe scene]
@title: The Signature
@location: Notary Office · Two Streets Over
@locationId: cafe
@mode: scene
@onEnter: flags.signed_loan = true; debt = 500000; addItem("promissory_note")

The papers are waiting at a small notary above a dry cleaner. The lender’s representative is a soft-spoken man in a gray suit who never quite meets your eyes. The contract is thick. The interest rate is brutal. The collateral language is designed to be skipped.

Your parent signs first.

Then the pen is offered to you.

Rain ticks against the window. A wall clock counts the seconds.

You sign.

The notary stamps the final page. Copies are made. Hands are shaken. The gray-suited man disappears into the afternoon with the original.

Your parent hugs you—brief, awkward, fierce. “Thank you,” they whisper against your shoulder. “I’ll call tomorrow. We’ll figure out the rest together.”

You watch them walk toward the ferry terminal until the drizzle takes them.

The café—and your apartment—are still on the map. A week of silence is about to begin.

[[Return to the city -> loc_cafe]]

:: loc_iron_anchor [hub prologue]
@title: The Iron Anchor
@location: Iron Anchor · Pier 9
@locationId: iron_anchor
@mode: hub

A low-ceilinged bar that does not cater to tourists. Neon beer signs buzz over a scuffed rail. The back booth is occupied.

<<if flags.met_moretti != true>>
Vincent Moretti is waiting.
<</if>>

<<if flags.agreed_to_undercover == true>>
You have already taken his deal. The whiskey in front of the empty booth is a reminder, not an invitation.
<</if>>

:: scene_iron_anchor_terms [prologue moretti scene]
@title: Terms
@location: Iron Anchor · Pier 9
@locationId: iron_anchor
@mode: scene
@onEnter: flags.met_moretti = true

Moretti does not stand when you approach. A manila folder sits on the table beside an untouched whiskey. He gestures at the seat across from him.

“Sit. You’re already late on the interest.”

He opens the folder. Your signature looks very small at the bottom of the top page.

“Your parent took five hundred thousand in cashier’s checks and stepped off a ferry that never filed a passenger list,” he says. “The oncology clinic is a P.O. box and a stolen letterhead. I don’t chase ghosts. I collect from the name on the note.”

He taps the balance line: {{debt | currency}}.

“I don’t break legs over paper this size. Too messy. Too public. I recover value.”

A second sheet slides forward—an address on Canal Street, a sketch of a rear alley door, a name.

“Across the canal sits The Velvet Ledger. Helena Vane’s women-only salon. Private tables. Serious money. Nobody from my crew can walk through those brass doors. You can.”

His eyes are flat and patient.

“You go in under a cover. You work the floor. You feed me what I need to open her operation up. Every useful name, every payout route, every weakness. In return, your debt starts moving in the right direction instead of the wrong one.”

He closes the folder.

“Or I recover the principal the other way. Organs still fetch a price on the quiet market. You’re young. Good baseline metrics. It would be efficient.”

The bar noise seems very far away.

[[Agree to work for him -> scene_iron_anchor_accept]]
[[Refuse -> scene_iron_anchor_refuse]]

:: scene_iron_anchor_accept [prologue moretti scene]
@title: The Arrangement
@location: Iron Anchor · Pier 9
@locationId: iron_anchor
@mode: scene
@onEnter: flags.agreed_to_undercover = true; unlockLocation("velvet_ledger"); unlockLocation("harbor_office"); addItem("fake_id_valerie"); addItem("service_keycard"); unlockCloth("ivory_silk_blouse"); unlockCloth("obsidian_pencil_skirt"); unlockCloth("kitten_heel_pumps"); unlockCloth("pearl_studs"); unlockCloth("lace_camisole"); setRank("bartender")

Moretti does not smile. He simply nods once, as if a column in a ledger has resolved.

“As of tonight your name on their payroll is Valerie Mercer. References are already planted at a hotel lounge that knows how to keep its mouth shut. Start behind the backbar. Keep your head down. Learn the pours. Bring me the names inside Vane’s private book.”

He slides a cedar garment box and a laminated municipal card across the table.

“Miss a check-in and the arrangement changes. Permanently.”

The Velvet Ledger is now unlocked on your map. The service alley keycard is in your satchel. Your cover kit is ready.

[[Return to the bar floor -> loc_iron_anchor]]

:: scene_iron_anchor_refuse [prologue bad_end scene]
@title: Efficient
@location: Iron Anchor · Pier 9
@locationId: iron_anchor
@mode: scene
@onEnter: flags.early_bad_ending = true

Moretti studies you for a long moment.

“I gave you the civilized option,” he says. “Remember that.”

He closes the folder, stands, and signals toward the bar. Two men who had been drinking nothing detach from their stools.

There is no chase worth describing. The alley behind the Iron Anchor is narrow, the rain is steady, and the city does not look in that direction after midnight.

What remains of you is inventoried, priced, and moved before morning.

**BAD ENDING — Principal Recovered**

The debt is cleared.
You are not.

[[Start over from the beginning -> loc_apartment | | flags.early_bad_ending = false]]

:: dressing_room [hub casino]
@title: The Staff Locker Room
@location: Service Corridor · The Velvet Ledger
@locationId: velvet_ledger
@mode: hub
@onEnter: flags.entered_salon = true

Behind the brass-bound delivery door, the air smells of cedarwood polish, bergamot soap, and faint cigar smoke drifting from the main room above. Narrow vanity mirrors line the brick corridor beside a row of numbered lockers.

<<if hasItem("fake_id_valerie")>>
Locker 12 has your cover name on the tag in neat block letters: **VALERIE MERCER**.
<</if>>

<<if presentation >= 25>>
In the warm vanity light, the tailored silk begins to turn your silhouette into someone who could belong behind the salon’s velvet curtains. Current Presentation: {{presentation}}/100.
<<else>>
Your reflection still looks like an outsider in street clothes (Presentation: {{presentation}}/100). Open the Wardrobe and put on the cover kit before anyone of rank sees you.
<</if>>

[[Practice posture and glasswork at the vanity -> scene_locker_practice]]
[[Present yourself for Matron Vane’s inspection -> scene_floor_inspection | presentation >= 24 | | Open Wardrobe & reach Presentation 24]]

:: scene_locker_practice [casino scene]
@title: Vanity Practice
@location: Service Corridor · The Velvet Ledger
@locationId: velvet_ledger
@mode: scene

You run the same motions until your hands stop shaking: posture, pour count, the neutral smile that does not invite conversation.

[[Return to the locker corridor -> dressing_room | | femininity += 6; skill += 4; heat += 3]]

:: scene_floor_inspection [casino scene]
@title: Matron Vane’s Inspection
@location: Velvet Salon Floor · Pre-Opening
@locationId: velvet_ledger
@mode: scene
@image: /src/assets/images/velvet_salon_interior_1796929151763.jpg

Emerald and crimson decanters catch the low amber lamps along the walnut bar. Matron Helena Vane stands near the roulette rail with a silver clipboard, slate-gray eyes measuring every new hire from hem to collar.

“Valerie Mercer,” she reads without looking up at first. “Your references list the Harborview Lounge. Tell me why a quiet hotel pourer applies to a closed-door club at midnight.”

<<if presentation >= 34>>
She pauses as her gaze takes in the crisp drape of your blouse and measured stance—not a flicker of doubt crosses her brow.
<<elseif presentation >= 24>>
Her eyes linger a fraction of a second on your shoulders before returning to the clipboard. You pass muster, though barely.
<</if>>

[[Offer a poised smile and cite private cellar hours -> scene_first_shift | | skill += 4; suspicion -= 3; heat += 4]]
[[Keep your eyes lowered and say you need steady evening wages -> scene_first_shift | | willpower += 3; suspicion += 2]]

:: scene_first_shift [casino scene]
@title: Behind the Brass Rail
@location: Main Bar · The Velvet Ledger
@locationId: velvet_ledger
@mode: scene
@image: /src/assets/images/velvet_salon_interior_1796929151763.jpg
@onEnter: flags.completed_first_shift = true

By ten the velvet drapes part and the room fills with low laughter, ice, and the dry whir of roulette. Behind the polished brass rail every pour is watched.

<<if effectiveSuspicion >= 30>>
Twice during the rush a floor steward leans close to check your wrist tag. Your elevated suspicion ({{effectiveSuspicion}}%) makes every spill feel twice as loud.
<<else>>
You settle into chilled coupes and measured bitters, drawing hardly a second glance.
<</if>>

The shift ends with a sealed envelope and a note to report for the next evening rotation. Matron Vane’s ledger has a new line with your cover name on it.

[[Return to the service corridor -> dressing_room | | payShiftWage(); advanceShift(); willpower += 3]]

:: loc_harbor_office [hub]
@title: Moretti's Backroom
@location: Moretti's Backroom · Pier 7
@locationId: harbor_office
@mode: hub

A smoke-stale import office behind shuttered freight doors. Ledgers, ferry schedules, and the quiet mathematics of other people’s mistakes.

:: loc_canal_arcade [hub]
@title: Maison Céleste
@location: Canal Arcade · Haberdashery
@locationId: canal_arcade
@mode: hub

A dimly lit boutique along the covered arcade. Silk, stage hosiery, and discreet fittings for people who need to become someone else after dark.
`;
