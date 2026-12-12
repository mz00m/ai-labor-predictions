import type { DayYear, Role } from "./model";

export const kinds = ["Routine work", "Judgment & checks", "People & teaching", "Making & hands-on work"];
type Block = [minutes: number, kind: 0 | 1 | 2 | 3, scene: string];
type Day = { title: string; blocks: Block[] };
type Worker = { person: string; setting: string; start: number; days: Record<DayYear, Day> };
const day = (title: string, ...blocks: Block[]): Day => ({ title, blocks });

// Illustrations of the work at the same kind of workplace, not longitudinal
// observations of real employees. Insert an unpaid lunch after four blocks.
export const workers: Record<Role, Worker> = {
  support: {
    person: "Tess", setting: "A billing desk at a Pittsburgh internet provider", start: 8,
    days: {
      2026: day("One apartment, two bills",
        [45,0,"Tess opens yesterday’s unanswered tickets and sorts payments from service requests."],
        [75,0,"She verifies addresses, reads balances and emails duplicate statements."],
        [60,2,"A caller moved across the hall. The old apartment and the new one both show a full month due. Tess asks for the move date."],
        [60,1,"She compares two account histories with a technician’s visit log. The old service was never closed."],
        [90,0,"She copies dates into a credit form, finds a supervisor and returns to the queue for routine calls."],
        [60,2,"She phones the customer with the approved credit. They agree on what the next bill should show."],
        [45,0,"She logs the adjustment in the second billing system and sends a confirmation."],
        [45,1,"She samples closed tickets with her team lead and flags three cases missing a final bill."]),
      2031: day("The bot has already said no",
        [30,0,"Tess checks the overnight list. The assistant has answered balance requests and drafted a short history for every appeal."],
        [60,1,"She checks proposed refunds against receipts. One charge appears twice under different apartment numbers."],
        [90,2,"The customer has already told a bot the story twice. Tess listens, asks when the keys changed hands and agrees to pause collection."],
        [60,1,"She finds the move order in a separate system. The assistant had read both apartments as active subscriptions."],
        [60,2,"Tess and a new hire work through yesterday’s disputed moves. The trainee has to decide before seeing the suggested credit."],
        [75,1,"They test a batch of similar appeals, check the service dates and send large credits to a supervisor."],
        [60,2,"She calls customers with corrected balances and arranges a paper copy for one who cannot sign in."],
        [45,0,"She signs off on the assistant’s case summaries and schedules checks after the next billing run."]),
      2036: day("An appeal turns into a building-wide fix",
        [30,0,"A morning digest groups complaints from one apartment tower. Tess opens the underlying records."],
        [75,1,"She samples both rejected and approved credits. The system has combined households with the same last name."],
        [75,2,"She talks to two tenants separately. One moved in during the billing cycle. The other has lived there for years."],
        [60,1,"She drafts a rule for when a shared address requires a second identifier. A manager pauses automated denials in this building."],
        [60,3,"Tess builds a test set of anonymized moves, including roommates and tenants who swap units."],
        [60,2,"A trainee argues that one refund would expose a former tenant’s address. They change the letter together."],
        [75,1,"She checks the revised decisions against the original contracts and records which families still need a call."],
        [45,2,"She briefs the evening team and takes personal responsibility for two outstanding appeals."]),
      2046: day("Who has the authority to reverse a decision?",
        [30,0,"Tess reviews a handover of unresolved disputes. Routine plan changes now happen between customer and provider software."],
        [75,2,"A tenant adviser joins a call with permission. The customer wants the disputed charge removed before a scheduled move."],
        [60,1,"Tess reconstructs the two automated negotiations and finds where a change of address became a second contract."],
        [75,2,"She negotiates a reversal with the partner provider and gives the customer a named contact."],
        [75,1,"She checks how many closed cases used the same contract language. Silence from a customer no longer counts as success."],
        [60,3,"She writes examples for the next set of acceptance tests and a plain-language explanation of appeal rights."],
        [75,2,"Two apprentices defend opposite decisions in a replay. Tess introduces a missing receipt halfway through."],
        [30,1,"She signs a decision log and schedules a check for repeat complaints and unpaid credits."]),
    },
  },
  software: {
    person: "Dev", setting: "A software team that maintains transit fares", start: 9,
    days: {
      2026: day("A rider gets charged twice",
        [30,0,"Dev sorts overnight reports and links duplicate complaints to the same ticket."],
        [60,2,"A station supervisor describes what riders saw after a machine lost its connection."],
        [90,3,"Dev writes a small program that recreates the failed purchase and repeats the payment."],
        [60,1,"He compares the receipt with the payment record. The second attempt generated a fresh order number."],
        [105,3,"He writes a fix and tests it with failed, delayed and successful payments."],
        [45,1,"A teammate spots a case where a family buys two identical tickets on purpose."],
        [45,3,"Dev adds a separate example for two deliberate purchases and changes the code."],
        [45,0,"He updates the ticket and release notes and puts the change in tomorrow’s review queue."]),
      2031: day("The fastest fix breaks the family ticket",
        [30,0,"Dev scans three potential fixes produced overnight and the rider reports attached to them."],
        [60,2,"He asks a station supervisor when two identical fares can be legitimate. The answer changes the test."],
        [90,1,"The shortest fix blocks every second purchase. He checks it against trips by adults traveling with children."],
        [60,3,"He builds a simulation where a reader loses its signal between charging a card and printing a ticket."],
        [75,3,"An assistant drafts code. Dev rewrites the section that distinguishes a retry from a new purchase."],
        [60,2,"A junior developer explains a failing test without looking at the generated explanation. Together they replay the event."],
        [75,1,"Dev compares old and new decisions on a sample of past trips. He checks the refund count with finance."],
        [30,0,"He records the decision and assigns someone to watch the first station trial."]),
      2036: day("A thousand proposed tests miss one passenger",
        [30,0,"Dev reads the overnight test summary and a list of fare rules that have changed."],
        [75,1,"Automated tests pass. He notices that every simulated traveler has a smartphone."],
        [75,2,"He visits a station and watches a family load one shared paper fare card."],
        [60,3,"He records that trip as a reusable test and adds an interrupted top-up."],
        [60,1,"Dev checks which versions of the software wrongly reverse the second fare."],
        [75,3,"He connects the new test to a spare physical reader and reproduces the fault."],
        [60,2,"A trainee must defend the test and explain when the team should stop the rollout."],
        [45,1,"They review results from one station and hold the wider release until refunds reconcile."]),
      2046: day("A city asks what a fair fare means",
        [30,0,"Dev reads proposed changes from several transport providers and collects the disputed transfers."],
        [90,2,"Riders and the transit authority disagree about whether a missed connection should count as a new trip."],
        [60,3,"He turns the agreed rule into worked examples covering delays, paper tickets and overnight journeys."],
        [60,1,"He checks the proposals against those examples. Two providers start the same transfer clock at different moments."],
        [75,1,"He compares the distribution of charges by route. A small average increase conceals a large jump on one late bus."],
        [60,2,"An apprentice and a rider advocate try to find anyone the new rule still misses."],
        [60,3,"Dev builds a replay that each supplier can run locally before adopting the rule."],
        [45,1,"He approves a limited trial, names the person who can suspend it and checks the refund budget."]),
    },
  },
  nursing: {
    person: "Jo", setting: "A hospital unit preparing patients to go home", start: 7,
    days: {
      2026: day("The ride home falls through",
        [30,2,"Jo takes handover from the night nurse. One patient is expecting to leave by noon."],
        [90,3,"She checks on patients, helps with morning routines and watches a patient walk to the door."],
        [45,0,"She enters observations into the chart and retypes the changes in the discharge checklist."],
        [75,2,"A patient mentions the neighbor who planned to pick him up is at work. His apartment has stairs."],
        [60,0,"Jo looks up transport numbers, leaves messages and updates the ward list."],
        [75,3,"She returns to the bedside for care and helps the patient rehearse the trip to the bathroom."],
        [45,1,"She compares the written plan with what the patient can manage and raises the stairs with the care team."],
        [60,2,"Jo confirms a family pickup, asks the patient to explain the plan back and briefs the incoming nurse."]),
      2031: day("The chart says a ride is booked",
        [30,1,"Jo checks an overnight summary against the recent notes. A transport request has been marked complete."],
        [90,3,"She makes her morning rounds. With permission, a voice tool prepares a draft record while she works."],
        [60,2,"She asks the patient who will meet him. He describes a bus stop two blocks from the entrance."],
        [60,1,"Jo checks the source of the transport entry. The system confused a referral with a confirmed booking."],
        [45,0,"She corrects the chart, sends a transport request and checks the response."],
        [90,3,"She spends the next rounds at the bedside, including another walk with the patient."],
        [60,2,"A student nurse takes the lead in a conversation with the family. Jo asks what would make the plan fail."],
        [45,1,"She confirms the pickup and home arrangements, reviews the drafted notes and signs the handover."]),
      2036: day("The apartment matters as much as the chart",
        [30,1,"Jo checks which overnight alerts were resolved by a person. Several messages point to the same patient."],
        [90,3,"She helps patients get up and observes how far one can walk comfortably."],
        [60,2,"A family member shows the entrance on video. The lift is out. Jo asks the team to revisit the discharge plan."],
        [60,3,"She and a colleague work with the patient in the unit’s practice apartment."],
        [30,0,"Scheduling software assembles the options. She sends the selected plan for confirmation."],
        [75,2,"Jo coordinates with a home nurse and a relative who cannot leave work until evening."],
        [75,3,"She covers a colleague’s patients during a complex handover, then returns to her own rounds."],
        [60,1,"A new nurse compares the suggested plan with the patient’s actual circumstances. Jo checks the reasoning before signing."]),
      2046: day("A hospital shift reaches into the home",
        [45,1,"Jo reviews the cases that moved between the ward and home overnight. A quiet home monitor has sent no data."],
        [75,3,"She attends to patients at the bedside and compares their movement today with yesterday."],
        [60,2,"The home nurse calls. The monitor was unplugged to make room for a lamp. The family wants fewer devices."],
        [60,2,"Jo brings the patient and the team together to agree on what support the family can actually provide."],
        [30,0,"She checks that each visit has a named person and sends a short schedule in the family’s preferred language."],
        [90,3,"Back on the ward, Jo and a junior nurse spend an uninterrupted round with two people who need help moving."],
        [60,1,"They review a case where an automatic summary omitted the patient’s wish to stay another night."],
        [60,2,"Jo calls the receiving team and has a trainee lead handover without reading the suggested script."]),
    },
  },
  electrical: {
    person: "Sam", setting: "An electrical contractor retrofitting older buildings", start: 7,
    days: {
      2026: day("The drawings end at the wall",
        [45,0,"Sam checks the job packet, collects materials and drives to an older apartment building."],
        [45,2,"The superintendent explains who needs uninterrupted access to the hall and when residents will be home."],
        [60,1,"The drawing shows an open passage. Sam finds a later addition in the way and asks for a revised plan."],
        [90,3,"The crew measures the accessible area and prepares the approved portion of the job."],
        [120,3,"Sam and an apprentice complete the scheduled installation work in the first two apartments."],
        [45,1,"Sam checks the finished work against the permit and makes a list for the next visit."],
        [45,2,"The apprentice sketches the obstruction from memory. They compare the sketch with the actual room."],
        [30,0,"Sam enters materials, sends a change request and checks tomorrow’s van list."]),
      2031: day("The estimate took minutes. The wall is still there.",
        [30,0,"A planning tool has grouped the stops and prepared the parts list. Sam checks the van and takes the crew to the building."],
        [60,1,"He compares a proposed route with the actual rooms. A locked utility space was missing from the scan."],
        [45,2,"He agrees on access with the building manager and explains the change in cost."],
        [105,3,"Sam and an apprentice fit the approved components for the first part of the retrofit."],
        [105,3,"The crew moves to the floor above. The apprentice takes a larger share of the supervised work."],
        [60,1,"Sam checks the result and reviews a discrepancy the inspection tool highlighted."],
        [45,2,"He asks the apprentice what was missing from the scan and how to explain the delay to the owner."],
        [30,0,"He approves draft records and sends the office a corrected inventory."]),
      2036: day("Every kit fits until the third floor",
        [30,0,"Sam collects site-specific kits assembled off site and reviews the work sequence with dispatch."],
        [45,1,"He checks the kit labels against the survey and notices two floors have the same plan number."],
        [105,3,"The crew completes the first floor with factory-prepared assemblies."],
        [60,2,"A tenant explains that two flats on the third floor were joined years ago. Sam gets permission to resurvey."],
        [60,1,"An apprentice compares the proposed revision with the building record. Sam checks the decision."],
        [105,3,"The crew completes a second unit. They set aside the mismatched kit for return."],
        [45,2,"Sam explains the revised schedule to residents and reviews the change with the inspector."],
        [30,0,"The office system drafts a supplier return. Sam confirms the details before leaving."]),
      2046: day("The crew is called for the unusual rooms",
        [30,0,"Sam reviews exceptions left by an automated site survey and collects two modular replacements."],
        [60,2,"He meets the building steward and a trainee. They agree which rooms can be unavailable and for how long."],
        [60,1,"The digital building record disagrees with a physical inspection. Sam marks the unverified areas for an engineer."],
        [90,3,"The crew adapts the approved assemblies to an irregular room that standard equipment cannot handle."],
        [90,3,"Sam supervises the trainee’s work in a second room while a machine records the finished layout."],
        [60,1,"They compare the record with the physical work and identify one item hidden from the camera."],
        [60,2,"Sam walks the owner through the changes. The trainee explains which decisions still need independent inspection."],
        [30,1,"He signs only the verified portions and sends a remaining issue back to the design team."]),
    },
  },
};

export function minutes(day: Day) {
  return kinds.map((_, i) => day.blocks.reduce((sum, [duration, kind]) => sum + (i === kind ? duration : 0), 0));
}

export function clock(m: number) {
  const hours = Math.floor(m / 60);
  return (hours % 12 || 12) + ":" + String(m % 60).padStart(2, "0") + (hours < 12 ? " am" : " pm");
}

export function schedule(role: Role, year: DayYear) {
  const { start, days } = workers[role];
  const blocks: [number, number, string][] = [...days[year].blocks];
  blocks.splice(4, 0, [30, -1, "Unpaid lunch break."]);
  let time = start * 60;
  return blocks.map(([duration, kind, scene]) => {
    const from = time;
    time += duration;
    return { from, to: time, kind, scene };
  });
}
