import type { Role, Year } from "./model";

type Pathway = {
  start: string; pay: string; watch: string;
  stages: Record<Year, { title: string; work: string; entry: string }>;
};

export const paths: Record<Role, Pathway> = {
  support: {
    start: "Today, a first job answering straightforward questions can lead to difficult accounts, then supervision. Someone else pays for the hours a beginner needs to learn the rules.",
    pay: "I expect wider pay gaps. Following a script gets cheaper. Staff with authority to settle a disputed bill can command more, especially if the firm tracks repeat complaints.",
    watch: "Track how often a first-year employee can issue a credit without permission, and whether the same customer returns within 30 days.",
    stages: {
      2031: { title: "From reading scripts to fixing exceptions",
        work: "The easy calls go first. Billing teams replace fewer people who leave. A smaller intake handles customers who have already tried self-service, so the emotional demands of a first shift rise.",
        entry: "I’d expect the most useful first assignment to be checking ten proposed credits with a senior rep. Keep a record of which corrections held up on the next bill." },
      2036: { title: "One appeal can change a thousand bills",
        work: "An experienced rep can ask which other customers got the same wrong answer. Some move into quality review. Others negotiate settlements with landlords, insurers or service providers.",
        entry: "A new hire starts with closed disputes, then moves to live appeals with a small refund limit. Promotion depends on finding a recurring mistake and showing the fix worked." },
      2046: { title: "A smaller team gets real authority",
        work: "Routine renegotiations run between automated services. I expect fewer phone desks and a paid specialty in representing customers when two automated records conflict. Some of that work moves into compliance.",
        entry: "Look for employers that let trainees own a case through the next statement. A job spent forwarding every disputed decision offers little preparation for the better-paid work." },
    },
  },
  software: {
    start: "Today, a small bug fix can teach a junior developer how a large system works. It gives a senior engineer a low-cost way to check the junior’s judgment.",
    pay: "I expect routine implementation contracts to face price pressure. People trusted to release, reverse and explain a change can earn a premium if customers bear a real cost when it fails.",
    watch: "Count developers in their first two years who can ship a small change and handle its first failure with supervision. Lines of code tell us little about either skill.",
    stages: {
      2031: { title: "Getting hired by breaking the demo",
        work: "Small teams can serve another client without adding a junior for every project. I expect more software work overall and a harder first interview. The useful demonstration is finding a flaw the generated tests missed.",
        entry: "Start in product support, testing or a supervised coding placement. Show the original bug, the failed shortcut and the test that would catch it next time." },
      2036: { title: "The junior owns a small release",
        work: "The teams that cut too many beginner assignments face a shortage of people who know why old decisions were made. I expect some to bring back paid rotations through customer support, maintenance and release review.",
        entry: "Take responsibility for one low-stakes feature, from a user interview through a limited release and a follow-up a month later. A senior engineer still approves the rollout." },
      2046: { title: "A career built around a public promise",
        work: "A developer may maintain one promise, such as a rider never paying twice, across several suppliers. Writing the implementation takes less time. Settling the rule, testing it in unusual situations and explaining failures takes more.",
        entry: "A transit worker with programming training can enter through simulation and testing. Promotion requires showing who would be harmed by a change, then managing a real trial." },
    },
  },
  nursing: {
    start: "A nursing assistant may gain patient experience while studying. Becoming a registered nurse still requires an approved nursing education, examination and licensure. A care job alone does not confer that authority.",
    pay: "I expect the largest bargaining advantage where experienced nurses can supervise a team or coordinate complex care. Reimbursement and staffing budgets will decide how much of that advantage reaches paychecks.",
    watch: "Measure charting after the shift, time with patients, return visits and supervised hours for new nurses. A faster note is little help if the unit simply adds another patient.",
    stages: {
      2031: { title: "A nurse checks what the note missed",
        work: "Voice tools draft more records. Nurses spend part of the saving confirming whether the plan is possible at home. Some units use the rest to finish on time. I expect fewer hours of late charting before I expect smaller nursing teams.",
        entry: "A newly licensed nurse works with a preceptor. Ask the patient to describe the plan, compare it with the draft and explain any difference before the preceptor signs off." },
      2036: { title: "The handover crosses the front door",
        work: "More follow-up moves between hospital, clinic and home. Experienced nurses make judgment calls about incomplete information, check handovers and coach relatives. A new route opens into care coordination.",
        entry: "A supervised rotation across a ward and a home team teaches what happens after discharge. The important feedback is whether the receiving team could carry out the plan." },
      2046: { title: "One team follows a patient across settings",
        work: "If payment follows a whole episode of care, a senior nurse can oversee a small team spanning beds and homes. Bedside skills remain essential. More of the working day goes to deciding when remote information is insufficient.",
        entry: "An RN can progress from direct care to supervising transitions and teaching new staff. I expect employers to protect in-person clinical rotations even when simulations are excellent." },
    },
  },
  electrical: {
    start: "The paid apprenticeship already puts a beginner beside an experienced electrician. Most routes take four or five years. Local licensing rules still govern who can perform and approve the work.",
    pay: "I expect less billable time for estimates and more value in finding a site problem before it forces a return trip. Apprentices benefit if contractors share the savings through training and higher pay.",
    watch: "Follow completed apprenticeships, first-time inspection passes and return trips. More installations alone could hide a shortage of people ready to lead a crew.",
    stages: {
      2031: { title: "A better estimate meets an old building",
        work: "Software prepares material lists and routes crews. The apprentice’s time shifts from fetching parts to comparing the plan with the room. Remodels still expose conditions that a photograph missed.",
        entry: "Enter a registered apprenticeship. Ask to compare the original estimate with what the crew used, then explain the difference to the supervisor." },
      2036: { title: "Some of the work moves to a factory",
        work: "Standard components increasingly arrive as kits. I expect more jobs coordinating factory and site work. A smaller crew can complete a predictable job, while older buildings still need experienced local tradespeople.",
        entry: "Rotate between the shop and the site. Learn which mistakes in a digital plan lead to a bad fit, a rejected inspection or an extra visit." },
      2046: { title: "The crew specializes in exceptions",
        work: "A contractor may know the routine part of the job before anyone arrives. The crew leader’s value lies in deciding which plan fits the building, documenting deviations and making sure the owner understands the result.",
        entry: "An experienced electrician can move into retrofit planning, inspection where qualified, or training. The route depends on protected field hours for apprentices as kits take over the simplest jobs." },
    },
  },
};
