import type { Role, Year } from "./model";

type Pathway = {
  start: string; pay: string; watch: string;
  stages: Record<Year, { title: string; work: string; entry: string }>;
};

export const paths: Record<Role, Pathway> = {
  support: {
    start: "New hires usually learn the rules by answering simple questions. If a chatbot handles those, the first calls a beginner takes will be the ones the chatbot couldn’t solve.",
    pay: "I expect a pay gap between people who can settle a dispute and those who can only pass it on to a manager.",
    watch: "Ask how soon a new hire can approve a refund. Do customers have to call back about the same problem?",
    stages: {
      2031: { title: "Fewer calls, harder questions",
        work: "AI answers questions about delivery dates and approves simple returns. I expect stores to replace fewer people who leave. The people they hire will spend more time helping frustrated shoppers.",
        entry: "Look for a team where you can review rejected returns with a supervisor. Practice explaining why the customer should get a refund." },
      2036: { title: "Fixing a mistake for every affected shopper",
        work: "One customer calls about a missing refund. An employee can ask AI to find every similar return, check a sample and get the store to repay everyone it missed.",
        entry: "Practice on cases the store has already settled. Then handle small refunds yourself, with a manager checking your decisions." },
      2046: { title: "People decide who pays when a return goes wrong",
        work: "Robots may collect a package at the door and inspect it at the warehouse. When the two records disagree, a smaller team will investigate the damage and decide who pays.",
        entry: "Look for a job that lets you follow a claim from the first call until the money reaches the customer. That experience can lead to managing returns for a store." },
    },
  },
  software: {
    start: "Fixing a small bug used to teach a beginner how a much larger program worked. If AI fixes it first, employers will need another way to teach that skill.",
    pay: "I expect programmers who can safely put a change into use and undo it when something goes wrong to earn more than people who only write code.",
    watch: "Look at how many junior developers get to put a change in front of real users and learn from the results.",
    stages: {
      2031: { title: "Finding the mistake in AI’s code",
        work: "AI can draft a change to a bus ticket app in minutes. A developer still has to notice when the change would charge a family twice. I expect more software projects but fewer small assignments for beginners on each one.",
        entry: "Build a small app and ask someone to try it. At an interview, show where it failed, how you fixed it and what you did to catch the same mistake next time." },
      2036: { title: "Testing a new feature with real riders",
        work: "A developer can ask AI to test thousands of trips. If every test assumes the rider has a phone, the team may still miss a problem with paper tickets.",
        entry: "I expect more paid training that starts in customer support. Take one rider’s complaint, work with a senior developer on a fix and try it at one station." },
      2046: { title: "Making several systems work together",
        work: "One trip may involve a driverless shuttle and two bus companies. I expect developers to spend more time making sure the companies agree on what a rider owes when a trip changes.",
        entry: "Experience working for a transit company could help you move into software testing. Learn enough programming to recreate a trip that went wrong and test a proposed fix." },
    },
  },
  nursing: {
    start: "Working as a nursing assistant can give you experience with patients while you study. To become a registered nurse you still need to complete an approved program, pass an exam and get a license.",
    pay: "Experienced nurses who can lead teams may earn more. Staffing budgets and the rates that insurers pay will limit how much wages can rise.",
    watch: "Ask whether nurses spend less time writing notes after a shift and more time with each patient, or whether the hospital simply assigns more patients.",
    stages: {
      2031: { title: "Less paperwork at the end of a shift",
        work: "AI drafts notes and robots deliver supplies. A nurse can use the extra time to check whether a patient understands what to do at home. Some nurses may simply get to leave on time.",
        entry: "As a newly licensed nurse, work alongside an experienced nurse. Compare the AI draft with what the patient told you and flag anything that doesn’t match." },
      2036: { title: "Helping patients through their first night home",
        work: "As robots take on more lifting and errands, I expect nurses to spend more of the day talking with families and home care staff. A plan that works in a hospital may be hard to follow at home.",
        entry: "Look for training that includes both hospital and home visits. Follow up with a family after a patient leaves to learn what the hospital missed." },
      2046: { title: "Deciding when a patient needs someone there",
        work: "Home devices can report changes and robots can help a patient move. A nurse still has to decide when a phone call is enough and when someone needs to visit.",
        entry: "I expect bedside experience to remain the starting point. An experienced nurse could lead a team caring for patients at home and train new nurses on visits." },
    },
  },
  electrical: {
    start: "Most electricians learn through a paid apprenticeship lasting four or five years. Licensing requirements vary by location.",
    pay: "I expect employers to pay more for people who can supervise equipment and spot a problem before a crew has to come back.",
    watch: "Are firms still hiring and training apprentices as robots take on the simplest installations? Count how many finish training and can lead a crew.",
    stages: {
      2031: { title: "Less time measuring and marking",
        work: "Software lists the parts a crew needs. A robot marks where lights should go. An electrician checks that the plan matches the ceiling before the crew starts.",
        entry: "Look for a paid apprenticeship. Compare the original plan with the finished job and ask why the crew changed it." },
      2036: { title: "More of the job happens before the crew arrives",
        work: "A factory can build parts to fit a room. On site, robots help position them. A smaller crew can finish a row of identical classrooms, but an older building still needs someone to spot a poor fit.",
        entry: "Look for training in both the shop and the building. Learn how a small error in a measurement can force a crew to redo a job." },
      2046: { title: "A smaller crew can cover more buildings",
        work: "I expect robots to install standard fixtures in many buildings. Electricians will spend more of their day adapting plans to older rooms, supervising machines and checking the finished work.",
        entry: "Ask how much practice apprentices get in real buildings. Experience with older buildings can lead to planning renovations or teaching apprentices." },
    },
  },
  warehouse: {
    start: "Stockers and order fillers usually learn on the job. The national figures include store workers. Maya’s example follows a warehouse that adopts robots early.",
    pay: "A smaller crew might handle more orders for the same hourly wage. I’d look for a written pay increase for learning to check robot work or train new hires.",
    watch: "Watch paid hours per 1,000 correct orders, including time spent fixing mistakes. Also count how many seasonal hires get permanent jobs.",
    stages: {
      2031: { title: "Robots bring the shelves to the worker",
        work: "At large warehouses, carts carry goods and robot arms pick up sturdy boxes. People still pack fragile items. I expect some employers to get through the holiday rush with fewer seasonal hires.",
        entry: "Start at a packing station. Learn to spot a damaged item and trace it back to the right shelf so the next customer gets a good one." },
      2036: { title: "Robots pack more of the order",
        work: "Better cameras and grips let robots handle bags, clothes and mixed orders. A worker who used to pick every item may now spend half the shift fixing orders the machines got wrong.",
        entry: "Look for paid training in checking orders. Practice comparing the weight of a sealed box with the list of goods inside and finding what went wrong." },
      2046: { title: "One crew covers several packing lines",
        work: "At the biggest warehouses I expect robots to handle most goods from shelf to truck. Smaller stores may still hire people to stock shelves where customers are shopping.",
        entry: "A first job might combine stocking, returns and damaged goods. Robot repair is a separate trade. Ask whether the employer offers a paid route into it." },
    },
  },
};
