// These are short editorial illustrations of a changing assignment, not tasks
// classified by the model. The three scenes follow the selected years in order.
type Example = [string, string, string, string];

const fields: Record<string, Example> = {
  "architecture-and-engineering": [
    "AI could mark where two drawings disagree before a team starts work.",
    "A design change could update the drawings and material estimates together.",
    "A team could test a design against years of readings from similar projects before building it.",
    "Compare a drawing with the finished project. Explain one change the crew had to make.",
  ],
  "arts-and-design": [
    "AI could turn a sketch into several options for a client.",
    "A designer could show how a change in color or material affects the whole project during a meeting.",
    "Clients could make their own mockups. More commissions might start with refining an idea they already have.",
    "Give a client two options. Explain which one fits their audience and budget better.",
  ],
  "building-and-grounds-cleaning": [
    "Software could schedule work around weather and visitors.",
    "Robots could cover open areas while crews handle tight corners and obstacles.",
    "Crews could manage equipment at several sites and spend more time on unusual problems.",
    "Inspect a finished area and point out a spot a machine might miss.",
  ],
  "business-and-financial": [
    "AI could collect figures from several reports and flag gaps.",
    "A change in prices could automatically update several budget options.",
    "Clients could run their own forecasts and pay for help deciding which risks to take.",
    "Change one assumption in a forecast and explain how it changes your advice.",
  ],
  "community-and-social-service": [
    "With permission, AI could draft notes after an appointment.",
    "Software could match a family with services that have room this week.",
    "Workers could spend more time with families whose situations fall outside standard programs.",
    "Practice explaining two options to someone who has very little time to decide.",
  ],
  "computer-and-information-technology": [
    "AI could sort help requests and suggest fixes for common problems.",
    "Software could test a change on a copy of the system and flag unexpected effects.",
    "Teams could spend more time deciding how separate systems should work together.",
    "Use a small test project to show how you’d spot and reverse a bad change.",
  ],
  "construction-and-extraction": [
    "AI could turn site measurements into a materials list.",
    "Robots could move supplies between marked stations on large sites.",
    "Crews could spend more time adapting prefabricated parts to older buildings.",
    "Compare an estimate with the finished job and find where time went over budget.",
  ],
  "education-training-and-library": [
    "AI could adapt a reading assignment to several reading levels.",
    "Software could group students’ questions by the ideas that confuse them.",
    "Students could work through drills independently and spend more class time explaining their reasoning.",
    "Ask a learner to explain a wrong answer. Try a different example to address the misunderstanding.",
  ],
  "entertainment-and-sports": [
    "AI could find specific moments in a recording of a performance.",
    "A team could try different versions of a routine before rehearsal.",
    "Performers could tailor practice sessions to their own recordings and spend more time rehearsing as a group.",
    "Review a recording and identify one change worth trying in the next rehearsal.",
  ],
  "farming-fishing-and-forestry": [
    "AI could use weather reports to help schedule fieldwork.",
    "Machines could move loads and sort products by size.",
    "Crews could spend more time checking quality while machines handle routine sorting.",
    "Keep a record of when weather or local conditions made the original plan impractical.",
  ],
  "food-preparation-and-serving": [
    "Software could estimate how much food to prepare for the evening rush.",
    "Machines could portion standard orders while staff handle special requests.",
    "A kitchen could change the menu throughout the day to use ingredients before they spoil.",
    "Compare a day’s orders with what was left over and adjust tomorrow’s plan.",
  ],
  healthcare: [
    "AI could draft a visit summary for staff to check.",
    "Robots could deliver supplies while software tracks missing records.",
    "Staff could spend more time coordinating follow-up care for patients with several providers.",
    "Check a sample visit summary for missing details before handing it to a colleague.",
  ],
  "installation-maintenance-and-repair": [
    "AI could look up parts and organize service records before a visit.",
    "Sensors could flag worn parts early, so crews can plan several repairs in one trip.",
    "Machines could inspect standard equipment while technicians investigate recurring problems.",
    "Use a past repair to show which clue helped you identify the underlying problem.",
  ],
  legal: [
    "AI could sort documents and build a timeline of events.",
    "Software could flag conflicting statements across thousands of pages.",
    "Legal teams could spend more time questioning witnesses about gaps in the record.",
    "Trace each claim in a sample brief to the exact passage that supports it.",
  ],
  "life-physical-and-social-science": [
    "AI could find studies that use a similar research method.",
    "Software could repeat an analysis using different assumptions and highlight where results change.",
    "Researchers could spend more time designing studies to distinguish competing explanations.",
    "Reproduce a published result using public data and document what you had to assume.",
  ],
  management: [
    "AI could collect updates from each team and flag missed deadlines.",
    "A manager could test staffing plans before a busy season.",
    "Teams could handle routine scheduling themselves, leaving managers to settle conflicts over resources.",
    "Practice explaining why one project should get staff before another.",
  ],
  math: [
    "AI could check for missing data and draft an initial analysis.",
    "A team could compare several models against the same past events.",
    "Clients could run standard forecasts themselves and seek advice on decisions with unusual risks.",
    "Find a case where a model failed and explain what you would change.",
  ],
  "media-and-communication": [
    "AI could index interviews and recordings by topic.",
    "An editor could prepare versions of a story for several audiences at once.",
    "More of the work could involve verifying the origin of recordings and explaining what really happened.",
    "Trace a published claim to the original interview, recording or document.",
  ],
  "office-and-administrative-support": [
    "AI could turn messages into draft forms and appointments.",
    "Routine requests could move from inbox to completion without retyping details.",
    "Staff could spend more of the day resolving records that disagree across systems.",
    "Follow a request from start to finish and spot where a missing detail could delay it.",
  ],
  "personal-care-and-service": [
    "Software could fill cancellations by offering the opening to people on a waiting list.",
    "AI could prepare a client’s preferences and requests before each visit.",
    "More clients could handle booking themselves, leaving staff more time for personal service.",
    "Practice asking what a client wants and checking that the result meets their expectations.",
  ],
  production: [
    "AI could spot unusual patterns in product photos or equipment readings.",
    "Robots could handle more sorting and packing between workstations.",
    "Workers could spend more time adapting equipment when a product changes.",
    "Trace a sample defect back to the step where it first appeared.",
  ],
  "protective-service": [
    "Software could organize shift notes and routine paperwork.",
    "AI could flag missing information before staff hand work to the next shift.",
    "Teams could spend more time answering questions from the public.",
    "Write a clear handoff that distinguishes what you observed from what others reported.",
  ],
  sales: [
    "AI could prepare a shortlist of products that fit a customer’s budget.",
    "A salesperson could compare prices, stock and delivery times in one conversation.",
    "Buyers could handle routine orders directly, leaving staff to untangle unusual requests.",
    "Practice finding out why a customer rejected the cheapest option.",
  ],
  "transportation-and-material-moving": [
    "AI could adjust schedules when bad weather delays a trip.",
    "Robots could move more goods between storage and loading areas.",
    "Staff could spend more time getting people and goods to their destination when a route closes.",
    "Compare two routes and explain which one works better if a connection runs late.",
  ],
  military: [
    "An office could use AI to sort routine forms.",
    "Software could check whether records are complete before a deadline.",
    "Staff could spend more time helping people with unusual requests.",
    "Practice explaining an administrative process in plain language.",
  ],
};

const roles: Record<string, Example> = {
  "graphic-designers": [
    "AI could swap a new product photo into every ad. You’d check that the crop works in each layout.",
    "A client could change the headline in a meeting and see every layout update at once.",
    "Clients could make routine ads themselves and hire designers to decide how an entire brand should look.",
    "Design one ad for a phone and a billboard. Explain what you removed from each version and why.",
  ],
  "software-developers": [
    "AI could draft a ticketing update. You’d check that it never charges a family twice.",
    "AI could test thousands of trips. You’d look for riders the tests miss, like people with paper tickets.",
    "A single fare could cover several operators. You’d settle what happens to the fare when one leg is canceled.",
    "Build a small app, watch someone use it and write a test for a problem they find.",
  ],
  "registered-nurses": [
    "AI could draft shift notes and robots could deliver supplies. That leaves more time to check on patients.",
    "Robots could handle more errands while nurses help families plan the first night home.",
    "Home monitors could alert a nurse who decides whether a call or a visit makes more sense.",
    "Review a sample handoff with an experienced nurse. What did the summary leave out?",
  ],
  electricians: [
    "A robot could mark fixture locations. You’d check the marks against the actual ceiling.",
    "A factory could build parts to fit a room. You’d check the fit when they arrive.",
    "Robots could install standard fixtures. More of your time could go to adapting plans for older buildings.",
    "Ask an experienced electrician to show you where a renovation departed from the original plan.",
  ],
  "customer-service-representatives": [
    "AI could handle routine returns, leaving you more calls from frustrated shoppers.",
    "You could use AI to find everyone affected by the same refund error.",
    "Robots could inspect returns. You’d settle disputes when the pickup and warehouse records disagree.",
    "Review a disputed refund with a supervisor and explain your decision to the customer.",
  ],
  "hand-laborers-and-material-movers": [
    "Robots could bring sturdy boxes to the packing station. People would still handle fragile items.",
    "Robots could pack mixed orders, leaving workers to check damaged or missing goods.",
    "One crew could oversee several lines at a warehouse where robots move goods from shelf to truck.",
    "Practice tracing a packing error back to the shelf where it started.",
  ],
  "accountants-and-auditors": [
    "AI could match receipts to payments and flag missing entries.",
    "You could check every transaction for unusual patterns before choosing which ones to investigate.",
    "With routine checks running daily, you could spend more time explaining why cash and profit moved differently.",
    "Reconcile a sample account and explain one difference without using accounting jargon.",
  ],
  "bookkeeping-accounting-and-auditing-clerks": [
    "AI could enter invoice details and suggest an account for each purchase.",
    "Software could match purchases to deliveries and flag duplicate bills.",
    "Bookkeepers could spend most of the month resolving disputed charges and explaining changes in cash flow.",
    "Trace a disputed invoice from the original order to the bank statement.",
  ],
  "interpreters-and-translators": [
    "AI could produce a first translation. You’d catch phrases that read differently in the other language.",
    "Live translation could cover routine conversations, leaving you more calls where the speakers disagree.",
    "Clients could hire you to establish how a particular term should be translated across an entire service.",
    "Translate the same phrase for two audiences and explain why your wording changes.",
  ],
  "heavy-and-tractor-trailer-truck-drivers": [
    "Software could update dock appointments when a delay puts a driver behind schedule.",
    "Trucks might drive some highway stretches on their own. Drivers could take over near busy loading docks.",
    "Some routes could split into automated highway trips and shorter local shifts.",
    "Compare two routes by total paid time, including waits at each dock.",
  ],
  "cashiers": [
    "AI could apply discounts automatically. You’d handle price disputes.",
    "Carts could total the bill as customers shop. You’d check missed items and returns.",
    "A store could combine checkout, online pickups and returns at a single desk.",
    "Walk a customer through a receipt and find a charge that doesn’t match the shelf price.",
  ],
  "web-developers": [
    "AI could turn a design into working pages at several screen sizes.",
    "Software could test new features automatically, leaving you to watch real users try them.",
    "Users could ask for a custom interface. You’d decide which changes preserve accessibility.",
    "Try using a checkout page with just a keyboard and fix the first place you get stuck.",
  ],
  "photographers": [
    "AI could build a first set of proofs while you’re still at the shoot.",
    "A client could preview different lighting setups before a studio session.",
    "As synthetic images become common, clients could pay extra for verified records of real events.",
    "Show a client how you preserved the original image and documented each edit.",
  ],
  "library-technicians-and-assistants": [
    "Software could flag missing catalog details.",
    "A reader could ask a question in their own language and get a list of books on the shelf.",
    "Staff could spend more time helping readers check whether a source is trustworthy.",
    "Help a reader track a claim back to the original publication.",
  ],
  "librarians": [
    "AI could suggest search terms and point to related collections.",
    "Catalogs could help patrons search several archives in their own language.",
    "More readers could ask librarians to verify disputed photos, documents and recordings.",
    "Demonstrate how two sources reached different conclusions about the same event.",
  ],
  "pharmacists": [
    "Software could flag differences between a patient’s records at two pharmacies.",
    "AI could draft questions about missing details for a prescribing clinician to review.",
    "Pharmacists could spend more time helping patients coordinate care across several clinics.",
    "Practice explaining an unfamiliar term to someone in a hurry.",
  ],
  "bakers": fields["food-preparation-and-serving"],
  "desktop-publishers": fields["arts-and-design"],
  "training-and-development-specialists": fields["education-training-and-library"],
  "training-and-development-managers": fields["education-training-and-library"],
  "medical-records-and-health-information-technicians": fields["office-and-administrative-support"],
  "medical-transcriptionists": fields["office-and-administrative-support"],
  "health-information-technologists-and-medical-registrars": fields["office-and-administrative-support"],
  "police-fire-and-ambulance-dispatchers": fields["protective-service"],
  "occupational-health-and-safety-specialists-and-technicians": fields["architecture-and-engineering"],
  psychologists: fields["community-and-social-service"],
  "veterinary-assistants-and-laboratory-animal-caretakers": fields["personal-care-and-service"],
  "models": fields["entertainment-and-sports"],
};

export function exampleFor(slug: string, category: string) {
  const [first, second, third, practice] = roles[slug] ?? fields[category] ?? fields["office-and-administrative-support"];
  return { stages: { 2031: first, 2036: second, 2046: third }, practice };
}
