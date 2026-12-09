/**
 * Prewritten text for demo mode's "Fill in" buttons, one set per writing
 * assignment. Kept here (not in the content JSON) because it is a
 * presentation aid, not student-facing content, and `npm run convert` must
 * never touch it. A scenario or assignment without an entry gets a generic
 * fill built from the assignment itself.
 */
import type { LetterAssignment } from '../content/types'

export interface DemoFill {
  /** Letter body. */
  body: string
  /** Public notice. */
  headline: string
  slogan: string
  reasons: [string, string, string]
  /** Added to the piece when revising after the first reply. */
  revise: string
}

const FILLS: Record<string, Record<string, DemoFill>> = {
  rev_1775_boycott: {
    a1: {
      body:
        "I am writing because the whole town is watching your shop. You may think one merchant's cloth and tea can't matter, but a boycott only works if every shop holds the line. Mrs. Porter told me the committee will publish the names of anyone who breaks the agreement. If your name is printed, neighbors may stop buying anything from you, British or not. I know you need your trade. But if we all hold firm now, Parliament has to listen, and trade can open again on fair terms. I ask you to put the British goods away and stand with the town.",
      headline: 'MR. HALE, STAND WITH YOUR TOWN!',
      slogan: 'One shop can break a boycott. One shop can save it.',
      reasons: [
        'Because a boycott only works if every shop takes part, even the biggest one in town.',
        'Ask yourself what happens to a merchant whose name the committee prints.',
        'Mrs. Porter says the town will remember who held firm when it counted.',
      ],
      revise:
        'I know this costs you real money, so I will buy my own goods from your shop, as long as they are not British.',
    },
    a2: {
      body:
        "I am writing to ask you not to publish Mr. Hale's name. I support the boycott, but printing his name will not just punish him. Mr. Bray told me he owes money at Mr. Hale's shop, and if Mr. Hale is ruined, he may have to call in every debt to survive. Families like the Brays would pay for his mistake. You may think shame is the only way to keep people in line, but a private warning could work just as well. Give Mr. Hale a week to clear his shelves. If he still refuses, then you can act.",
      headline: 'WARN BEFORE YOU SHAME',
      slogan: 'Hold the line without breaking our neighbors.',
      reasons: [
        'Because printing a name can ruin a family over one mistake.',
        "Ask yourself who pays when a shop closes. Mr. Bray owes money at Mr. Hale's.",
        'Mr. Bray says a ruined merchant calls in every debt he is owed.',
      ],
      revise: 'If Mr. Hale still sells British goods after a week, I will stand with the committee myself.',
    },
    a3: {
      body:
        "I am writing because your voice matters more than you think. You may believe nobody at the meeting will ask a farmer what he thinks, but you are exactly who this vote affects. You owe money at Mr. Hale's shop, and you need a fair price for your crops. If the boycott fails, Parliament keeps taxing us and nothing changes. Mrs. Porter told me the committee needs every family to stand together. I ask you to stand up tonight, say you support the boycott, and ask the town to make sure debts like yours are not used against you.",
      headline: 'FARMERS, SPEAK UP TONIGHT!',
      slogan: 'The town meeting is yours too.',
      reasons: [
        'Because the vote decides prices and debts for every farm in town.',
        'Ask yourself who will speak for farmers if farmers stay quiet.',
        'Mrs. Porter says the boycott only works if every family stands together.',
      ],
      revise:
        'You do not need a long speech. One sentence from a farmer who owes money will mean more than an hour from a merchant.',
    },
    a4: {
      body:
        'I am writing because I know the news from here must sound strange in London. Our town is refusing British goods, even though it hurts people I know. Mr. Hale, who sells cloth and tea, may lose much of his trade. But Parliament taxes us without asking us, and petitions have changed nothing. Mrs. Porter told me a boycott is the one thing London merchants feel in their own pockets. If they lose our business, they will press Parliament to change course. I ask you to tell your neighbors why we are doing this. We are not against you. We want a voice.',
      headline: 'WHY WE REFUSE BRITISH GOODS',
      slogan: 'Not against Britain. For a voice.',
      reasons: [
        'Because Parliament taxes us without asking us.',
        'Ask yourself what else London merchants would listen to.',
        'Mrs. Porter says empty shelves in London speak louder than petitions.',
      ],
      revise: 'When Parliament listens, I will be the first to buy British cloth again.',
    },
    a5: {
      body:
        "I am writing because strict enforcement will cost more than we think. If the committee punishes every small mistake, Mr. Hale's shop could close. Mr. Bray told me he owes money there, and a failing merchant will call in every debt. That means farm families could lose their land over a quarrel with Parliament. You may think going easy will make the boycott fail, but a boycott that ruins our own neighbors will not last either. I ask you to support the boycott with warnings and patience, not public shaming. Let us hold firm without turning on each other.",
      headline: "DON'T TURN ON YOUR NEIGHBORS",
      slogan: 'Fight Parliament, not each other.',
      reasons: [
        "Because if Mr. Hale's shop closes, the families who owe him pay too.",
        'Ask yourself if a boycott that ruins our own town can last.',
        'Mr. Bray says one failing shop could cost farmers their land.',
      ],
      revise: 'I still want the boycott to win. I just want our town to be standing when it does.',
    },
    a6: {
      body:
        'I am writing because a boycott nobody enforces is no boycott at all. If even one shop keeps selling British goods, London merchants will never feel the pressure. Mrs. Porter told me the committee needs the whole town behind it. You may think enforcement is too harsh on neighbors like Mr. Hale, but every family is giving something up. It is not fair if some sacrifice while others profit. If we hold firm now, Parliament has a reason to listen. I ask you to buy nothing British, and to stand with the committee at the town meeting.',
      headline: 'NEIGHBORS, HOLD FIRM!',
      slogan: 'A boycott nobody enforces is no boycott at all.',
      reasons: [
        'Because London only listens when it loses money.',
        'Ask yourself if it is fair that some families sacrifice while others profit.',
        'Mrs. Porter says the committee needs every one of us behind it.',
      ],
      revise: 'Holding firm does not mean being cruel. Give anyone who slips a warning first.',
    },
  },
  gilded_1892_homestead: {
    a1: {
      body:
        'I am writing because the contract runs out soon, and a fight now could cost the company far more than a small difference in pay. You may think holding firm shows strength, but Mr. Evans told me the men are ready to strike if talks end. A strike means a closed mill, lost orders, and trouble in the streets. I ask you to meet the union in the middle and keep talking past the deadline. A deal both sides can live with will keep the furnaces running and the town calm. Please do not let this end with the gates closed.',
      headline: 'KEEP TALKING, KEEP WORKING',
      slogan: 'A fair deal beats a long fight.',
      reasons: [
        'Because a strike shuts the mill and costs everyone.',
        'Ask yourself who wins if talks end and the gates close.',
        'Mr. Evans says the men will strike if the company stops talking.',
      ],
      revise: 'Even one more week of talks would show the men the company wants a deal, not a fight.',
    },
    a2: {
      body:
        'I am writing to support holding firm at $23, but I urge you to keep the mill open while you do. Mr. Whitcomb told me the company cannot keep paying the old scale. You may think closing the mill will make the union give in faster, but locking the gates will turn the whole town against the company. Mrs. Novak told me most families here live week to week. If the gates stay open, many men will keep working while talks go on. I ask you to stand by $23 and give every man who wants to work a place to do it.',
      headline: '$23, AND THE GATES STAY OPEN',
      slogan: 'Firm on pay. Open for work.',
      reasons: [
        'Because the company cannot keep paying the old scale.',
        'Ask yourself how a locked gate helps any family in Homestead.',
        'Mr. Whitcomb says the offer is fair for the times.',
      ],
      revise: 'Keeping the mill open is what makes holding firm look fair to the town.',
    },
    a3: {
      body:
        'I am writing because I think the union should accept $23 before the contract runs out. I know that is less than you hoped for. But Mr. Whitcomb told me the company is ready to close the mill if there is no deal, and Mr. Frick does not back down. You may think a strike will force the company to pay more, but a long strike means no wages at all. Mrs. Novak told me families are already struggling to pay rent. If you take the offer now, you keep your jobs and your union, and you can fight for more in the next contract.',
      headline: 'TAKE THE DEAL, KEEP YOUR JOBS',
      slogan: 'A smaller check beats no check.',
      reasons: [
        'Because a long strike means no wages for anyone.',
        'Ask yourself how long your family can last without pay.',
        'Mr. Whitcomb says the company will close the mill if there is no deal.',
      ],
      revise: 'Accepting now is not giving up. It keeps the union strong enough to fight next time.',
    },
    a4: {
      body:
        'I am writing because the workers need this town behind them. The company wants to cut their pay. Mr. Evans told me the men are only asking to keep what they earned before. You may think this fight is only between the union and the company, but every shop, boarding house, and church here depends on those paychecks. Mrs. Novak told me her boarders already struggle to pay. If wages fall, the whole town falls with them. I ask you to stand with the workers, help their families, and refuse to help anyone who tries to replace them.',
      headline: 'HOMESTEAD STANDS WITH ITS WORKERS',
      slogan: 'Their paychecks keep this town alive.',
      reasons: [
        'Because every shop and boarding house here runs on mill wages.',
        'Ask yourself what happens to Homestead if pay is cut.',
        'Mrs. Novak says families already struggle to pay rent.',
      ],
      revise: 'Standing with the workers can be simple: food for a striking family, or a kind word at church.',
    },
    a5: {
      body:
        "I am writing because you have a hard choice to make if the union strikes. The union mostly protects skilled men like Mr. Evans, not laborers like Mrs. Novak's husband. You may think it is not your fight. But Mr. Evans told me that if the company breaks the union, it can cut pay for everyone next, including you. Mrs. Novak told me her family cannot go long without a paycheck, and that matters too. I think you should stand with the union, but ask its leaders to fight for laborers' pay as well. Together, you are much harder to replace.",
      headline: 'LABORERS, STAND TOGETHER',
      slogan: 'Divided, we are easy to replace.',
      reasons: [
        "Because if the union breaks, laborers' pay can be cut next.",
        'Ask yourself who will speak for laborers if they stand alone.',
        'Mrs. Novak says her family cannot go long without a paycheck.',
      ],
      revise: 'Standing with the union should come with a promise from its leaders to speak for laborers too.',
    },
    a6: {
      body:
        'I am writing to tell you what is happening at Homestead while you are away. The contract runs out soon, and Mr. Frick is offering $23. The union says that is too low, and Mr. Evans told me the men are ready to strike. Mrs. Novak told me families here already live week to week. You may think Mr. Frick has this under control, but a strike could turn into a fight neither side can stop. Your name is on this mill. I ask you to step in, tell Mr. Frick to keep talking, and find a deal before the gates close.',
      headline: 'MR. CARNEGIE, YOUR TOWN NEEDS YOU',
      slogan: 'Your name is on this mill.',
      reasons: [
        'Because a fight at Homestead will be remembered as your fight.',
        'Ask yourself what you would want done if you were here.',
        'Mr. Evans says the men are ready to strike if talks end.',
      ],
      revise: 'A short letter from you to Mr. Frick could stop this before it starts.',
    },
  },
}

/** Look-back answers for the History screen's reflection question. */
const REFLECTIONS: Record<string, string> = {
  rev_1775_boycott:
    'I was right that a boycott only works if almost everyone takes part, and that it would put real pressure on people like Mr. Hale and Mr. Bray. What nobody could have known in early 1775 was that fighting would start at Lexington and Concord within months, so the boycott became part of a much bigger war.',
  gilded_1892_homestead:
    'I was right that the two sides were far apart and that a fight would hurt families like the Novaks. What nobody could have known in June 1892 was how violent it would get, with the battle against the Pinkerton guards and the state militia coming in to end the strike.',
}

const GENERIC_REFLECTION =
  'I was right about some of the pressures people faced, because I listened to more than one side. What nobody could have known yet was how events outside the town would change everything.'

export function demoFill(scenarioId: string, assignment: LetterAssignment): DemoFill {
  const fill = FILLS[scenarioId]?.[assignment.id]
  if (fill) return fill
  return {
    body: `I am writing because this matters to everyone in town. ${assignment.task} You may think there is an easy answer, but the people I talked to each see this differently. I ask you to listen to all of them before you decide.`,
    headline: 'HEAR EVERY SIDE BEFORE YOU DECIDE',
    slogan: 'Listen first. Then choose.',
    reasons: [
      'Because the choice affects every family here.',
      'Ask yourself who pays if we get this wrong.',
      'The people I talked to each see it differently.',
    ],
    revise: 'I have thought about your answer, and I still believe this is the right choice for the town.',
  }
}

export function demoReflection(scenarioId: string): string {
  return REFLECTIONS[scenarioId] ?? GENERIC_REFLECTION
}
