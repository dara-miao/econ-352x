const note = (noteId, section, label) => ({ kind: 'note', noteId, section, label })
const slide = (docId, page, label) => ({ kind: 'slide', docId, page, label })

export const units = [
  {
    id: 'method',
    title: 'How she wants the material studied',
    kicker: 'Do this before the models',
    onFinal: true,
    summary: 'The final is the second half of the course, plus business cycles and AD–AS from Exam 2. She wants slides, notes, and problem sets used together.',
    items: [
      {
        id: 'scope',
        title: 'What the final covers',
        detail: 'December 1: emphasis on the latter half, with aggregate demand/supply and business cycles from Exam 2 included. December 3: the final is about 30–35% of the grade, and questions come from topics covered in lecture. The written study guide in announcements.md was not in the workspace, so this roadmap follows the spoken lists from December 1 and December 3.',
        flag: 'Exam 2 material is included. The rest of the early course is not the focus.',
        links: [
          note('presentations-dec1', 'exam-guidance', 'Dec 1 · scope'),
          note('final-class', 'scope', 'Dec 3 · weight and method'),
        ],
      },
      {
        id: 'side-by-side',
        title: 'Slides next to the problem sets',
        detail: 'November 24: the slides are designed to overlap the problem sets, and she said to study them side by side. December 3: work a numerical example, a conceptual example, and an analytical example slowly. Problem-set PDFs were not in this build, so individual question numbers are not linked.',
        flag: 'She said this directly on November 24.',
        links: [
          note('wrap-up', 'study-advice', 'Nov 24 · study side by side'),
          note('final-class', 'scope', 'Dec 3 · three kinds of practice'),
          slide('ps1', 1, 'Problem set 1'),
          slide('ps2', 1, 'Problem set 2'),
          slide('ps3', 1, 'Problem set 3'),
        ],
      },
    ],
  },
  {
    id: 'adas',
    title: 'Business cycles and AD–AS',
    kicker: 'Exam 2 material, explicitly on the final',
    onFinal: true,
    summary: 'Learn the shock stories before monetary and fiscal intervention. Topics 8 and 9 in the slide list.',
    items: [
      {
        id: 'bc-included',
        title: 'Business cycles from Exam 2',
        detail: 'December 1 named business cycles, with AD–AS, as the Exam 2 block to review. The dedicated business-cycle lecture note and the Topic 8 PDF were not in this build, so this item has no page-level slide match.',
        flag: 'She called this out as the exception to a non-cumulative final.',
        links: [
          note('presentations-dec1', 'exam-guidance', 'Dec 1 · Exam 2 exception'),
          slide('topic8', 1, 'Topic 8 deck'),
        ],
      },
      {
        id: 'shifters',
        title: 'What shifts AD, SRAS, and LRAS',
        detail: 'December 3 said to know the shifters. The recovered notes do not list them. Topic 9 was not in this build, so the list is not supplied from memory.',
        flag: 'Final class. The shifter list is not in the recovered notes.',
        unsettled: true,
        links: [
          note('final-class', 'ad-as', 'Dec 3 · know the shifters'),
          slide('topic9', 1, 'Topic 9 deck'),
        ],
      },
      {
        id: 'neg-demand',
        title: 'Negative demand shock, with and without intervention',
        detail: 'Without intervention: output and employment fall, prices fall, workers accept lower wages, SRAS shifts right, and the economy moves back toward potential at a lower price. That adjustment can take time. With expansionary monetary policy: money is injected, interest rates fall, borrowing and investment rise, output returns faster, and the price level is higher. Also review contractionary policy. COVID was the example of a negative AD shock and a negative AS shock at once. The price level is then ambiguous, and it rises if the AS shift is the larger one.',
        flag: 'Final class: trace output, employment, wages, and prices both ways.',
        links: [
          note('ad-as', 'shocks', 'Nov 10 · the shock paths'),
          note('final-class', 'ad-as', 'Dec 3 · with and without the Fed'),
          slide('topic9', 1, 'Topic 9 deck'),
        ],
      },
    ],
  },
  {
    id: 'money',
    title: 'Money and the payment system',
    kicker: 'Topic 10, before the Fed and the multiplier',
    onFinal: true,
    summary: 'Functions, the textbook aggregates, and the quantity equation.',
    items: [
      {
        id: 'functions',
        title: 'Three functions of money',
        detail: 'December 1: medium of exchange, unit of account, and store of value.',
        links: [
          note('presentations-dec1', 'topic-list', 'Dec 1 study list'),
          slide('topic10', 1, 'Topic 10 deck'),
        ],
      },
      {
        id: 'm1m2',
        title: 'Textbook M1 and M2, not FRED',
        detail: 'M1 = currency + checking accounts + traveler’s checks. M2 = M1 + savings + CDs under $100,000 + money-market accounts or funds. December 3: use the textbook definitions. FRED’s updated classification puts savings inside M1. Do not use that on the exam.',
        flag: 'She corrected the definition in the final class.',
        links: [
          note('final-class', 'money-velocity', 'Dec 3 · textbook vs FRED'),
          note('presentations-dec1', 'topic-list', 'Dec 1 · shorter wording'),
          slide('topic10', 1, 'Topic 10 deck'),
        ],
      },
      {
        id: 'mvpy',
        title: 'Quantity equation and velocity',
        detail: 'MV = PY. PY is nominal GDP, so velocity = nominal GDP / M. Higher velocity was connected with more transactions. Saving instead of spending can affect velocity.',
        links: [
          note('final-class', 'money-velocity', 'Dec 3'),
          note('presentations-dec1', 'topic-list', 'Dec 1'),
          slide('topic10', 1, 'Topic 10 deck'),
        ],
      },
      {
        id: 'mvpy-growth',
        title: 'MV = PY in percentage changes',
        detail: 'December 3 asked for the quantity equation in growth rates: money growth, velocity, inflation, and output growth. The recording does not pin down the expression, and the slides are not here, so it is not written on the formulas page.',
        flag: 'Final class. Expression not captured.',
        unsettled: true,
        links: [
          note('final-class', 'money-velocity', 'Dec 3 · recording unclear'),
          slide('topic10', 1, 'Topic 10 deck'),
        ],
      },
    ],
  },
  {
    id: 'fed',
    title: 'Federal Reserve structure and balance sheet',
    kicker: 'Topics 11 and the structure she said she would ask',
    onFinal: true,
    summary: 'Who sits where, who holds which tool, and how the balance sheet moved in three episodes.',
    items: [
      {
        id: 'fed-structure',
        title: 'Fed structure',
        detail: '12 District Banks, owned by member banks in their districts. Board of Governors: seven members, nominal 14-year terms, chair selected by the president. FOMC: the Board plus five district presidents voting at a time, with New York permanent. Advisory council: one representative from each district.',
        flag: 'She flagged a question on the Fed’s structure.',
        links: [
          note('final-class', 'fed-structure', 'Dec 3 · structure'),
          note('presentations-dec1', 'topic-list', 'Dec 1 study list'),
          slide('topic11', 1, 'Topic 11 deck'),
          slide('topic13', 1, 'Topic 13 deck'),
        ],
      },
      {
        id: 'who-decides',
        title: 'Which tool belongs to the Board, the FOMC, or the Treasury',
        detail: 'December 3: be able to say whether a tool is decided by the Board, the Fed/FOMC, or the Treasury. Tools named across the notes: open market operations, the discount rate, interest on reserves, reserve requirements, quantitative easing, quantitative tightening, large-scale asset purchases, and forward guidance. The only explicit assignment in the recovered notes: the required reserve ratio is set by the Board of Governors, and the base is moved by the Fed through open market operations (buying Treasuries injects reserves). A full Board-versus-FOMC-versus-Treasury map is not in the notes, and the slides are not here.',
        flag: 'Final class. Only part of the map is in the notes.',
        unsettled: true,
        links: [
          note('final-class', 'fed-structure', 'Dec 3 · who decides'),
          note('money-multiplier', 'ratios', 'Nov 5 · reserve ratio is the Board'),
          slide('topic12', 1, 'Topic 12 deck'),
          slide('topic13', 1, 'Topic 13 deck'),
        ],
      },
      {
        id: 'fed-biggest',
        title: 'Largest Fed asset and largest Fed liability',
        detail: 'December 3 said to review both from her notes. The recording does not name them. Topic 11 is not in this build, so they are not guessed.',
        flag: 'Final class. Not named in the recording.',
        unsettled: true,
        links: [
          note('final-class', 'fed-structure', 'Dec 3 · not named'),
          slide('topic11', 1, 'Topic 11 deck'),
        ],
      },
      {
        id: 'balance-episodes',
        title: 'Balance sheet in the Depression, 2007–08, and COVID',
        detail: 'December 1: know the major assets and liabilities and how they changed in those three episodes. The episode comparison that was actually captured is in the November 5 multiplier class and the December 3 recap: see the next unit, which traces base, multiplier, and money supply. The balance-sheet line items themselves are on Topic 11, which is not in this build.',
        links: [
          note('presentations-dec1', 'topic-list', 'Dec 1 study list'),
          note('money-multiplier', 'crises', 'Nov 5 · the three episodes'),
          slide('topic11', 1, 'Topic 11 deck'),
        ],
      },
    ],
  },
  {
    id: 'multiplier',
    title: 'Money supply and the multiplier',
    kicker: 'Topic 12 in the file list; your note cites Topic 13, page 36',
    onFinal: true,
    summary: 'Derive the multiplier, name every ratio, and run the three historical cases through base, multiplier, and money supply.',
    items: [
      {
        id: 'multiplier-derivation',
        title: 'Derivation and every ratio',
        detail: 'Money supply = multiplier × base. Base = currency + reserves. In levels, M/B = (currency + deposits) / (currency + required reserves + excess reserves). Divide numerator and denominator by deposits to get (C/D + 1) / (C/D + RR/D + ER/D). Who moves each piece: the Fed moves the base with open market operations; households and firms set C/D; the Board sets RR/D; banks set ER/D. Class example: multiplier of 2, so $1 billion of base raises the money supply by $2 billion. Another example: a $100,000 deposit, $10,000 required, $90,000 excess. Banks can lend, buy T-bills, or leave funds at the Fed for interest. Your private note from this lecture says “topic 13 page 36.” That page is linked. The PDF was not available to confirm it.',
        flag: 'Final class: derivation, the base, and every ratio. Practice an increase in the base, in C/D, in required reserves, and in excess reserves.',
        links: [
          note('money-multiplier', 'mechanics', 'Nov 5 · levels and the divide-by-deposits step'),
          note('money-multiplier', 'ratios', 'Nov 5 · who sets each ratio'),
          note('presentations-dec1', 'topic-list', 'Dec 1 · ratio form'),
          note('final-class', 'money-supply-cases', 'Dec 3 · what to practice'),
          slide('topic13', 36, 'Cited in your notes as Topic 13, p. 36'),
          slide('topic12', 1, 'Topic 12 deck, money supply'),
        ],
      },
      {
        id: 'three-crises',
        title: 'Depression, 2007–08, and COVID through base, multiplier, and money supply',
        detail: 'Depression: bank withdrawals raised the currency–deposit ratio. 2007–08: deposit insurance (FDIC up to $250,000 in the Nov 5 note) kept the currency–deposit ratio from rising the same way; excess reserves rose; the base soared (Fed lending to $993 billion by December 2008); the multiplier fell (1.9 in 2000 to below 1 in 2020); by fall 2017 the base was up 350% and the money supply was up only modestly. QE rounds 1–3 bought Treasuries and mortgage-backed securities, and the discount window was opened to investment banks. COVID: required reserve ratio to zero, and the same pattern as the recession — base up, money supply up modestly, multiplier down — because banks held excess reserves instead of lending.',
        flag: 'Final class: trace each case. Do not memorize only the labels.',
        links: [
          note('money-multiplier', 'crises', 'Nov 5 · numbers and the contrast'),
          note('final-class', 'money-supply-cases', 'Dec 3 · how to trace them'),
          slide('topic12', 1, 'Topic 12 deck'),
        ],
      },
      {
        id: 'borrowed-reserves',
        title: 'Borrowed versus nonborrowed reserves',
        detail: 'December 3 mentioned the distinction. The recording is unclear. It is not reconstructed here. She pointed at the one-page cheat sheet.',
        flag: 'Mentioned, not captured.',
        unsettled: true,
        links: [
          note('final-class', 'money-supply-cases', 'Dec 3 · recording unclear'),
          slide('topic12', 1, 'Topic 12 deck'),
        ],
      },
    ],
  },
  {
    id: 'policy',
    title: 'Monetary policy goals and models',
    kicker: 'Topic 13 after the multiplier is in hand',
    onFinal: true,
    summary: 'Goals, the policy chain, and the Taylor rule as she described it.',
    items: [
      {
        id: 'goals',
        title: 'Goals and the dual mandate',
        detail: 'November 5 named six goals: price stability, high employment, economic growth, financial-market stability, interest-rate stability, and foreign-exchange stability. The dual mandate is price stability and high employment, with price stability described as the FOMC’s priority. December 1’s study list names price stability, high employment, GDP growth, interest-rate stability, and exchange-rate stability. Transmission order from November 5: tools, then policy instruments, then monetary targets, then goals. Do not skip a step.',
        links: [
          note('money-multiplier', 'goals', 'Nov 5 · six goals and the chain'),
          note('presentations-dec1', 'topic-list', 'Dec 1 study list'),
          slide('topic13', 1, 'Topic 13 deck'),
        ],
      },
      {
        id: 'taylor',
        title: 'Taylor rule: two gaps, weight 0.5',
        detail: 'Inflation gap = actual inflation minus target inflation. Output gap = actual GDP minus potential GDP. Equal weight of 0.5 on each. The US was described as using forward guidance and an informal target around 2%, against formal targeting in the UK, Australia, and Japan. The pre-2008 funds rate was treated in class as below the rule, which opened the question of the housing bubble. The preferred response discussed for bubbles was microprudential regulation, not a rate hike aimed at the bubble. The note does not write a full algebraic Taylor equation.',
        links: [
          note('ad-as', 'taylor', 'Nov 10 · gaps and weights'),
          slide('topic13', 1, 'Topic 13 deck'),
        ],
      },
      {
        id: 'intervention',
        title: 'Intervention versus non-intervention',
        detail: 'This is the same AD–AS experiment as the first unit, now as a policy choice. Expansionary policy speeds the return to potential and accepts a higher price level. Review the contractionary case as well. 2022 inflation drivers named on November 5: supply chains, demand, energy, COVID relief, a tight labor market, low rates, and expectations.',
        links: [
          note('ad-as', 'shocks', 'Nov 10 · with and without the Fed'),
          note('final-class', 'ad-as', 'Dec 3 · practice both'),
          note('money-multiplier', 'goals', 'Nov 5 · 2022 inflation drivers'),
          slide('topic13', 1, 'Topic 13 deck'),
        ],
      },
    ],
  },
  {
    id: 'fiscal',
    title: 'Fiscal policy and debt',
    kicker: 'Topic 14',
    onFinal: true,
    summary: 'Slower than monetary policy. Know the four deficits, Social Security, and why debt dynamics change when growth falls below the interest rate.',
    items: [
      {
        id: 'fiscal-types',
        title: 'Automatic versus discretionary, and the lags',
        detail: 'Fiscal policy changes federal taxes and government purchases. Automatic stabilizers named in class: unemployment insurance and food stamps. Discretionary example: the Biden infrastructure bill. Both the classical and Keynesian accounts, as she presented them on November 10, treat fiscal policy as slow: revision lag, legislation lag, implementation lag. Classical view in that class: Ricardian equivalence, tax cuts do not raise consumption. Keynesian view: tax cuts raise disposable income and spending. Spending areas named December 3: infrastructure, health, education, and research and development. US government expenditure was given as about 38% of GDP, with transfers about half of federal spending.',
        links: [
          note('ad-as', 'fiscal-ss', 'Nov 10 · stabilizers, lags, the two schools'),
          note('final-class', 'fiscal', 'Dec 3 · slower than monetary policy'),
          slide('topic14', 1, 'Topic 14 deck'),
        ],
      },
      {
        id: 'four-deficits',
        title: 'Four deficit types',
        detail: 'Regular, primary, current, and primary current. December 3: primary excludes interest payments. Current excludes government investment spending.',
        flag: 'Final class. She defined primary and current out loud.',
        links: [
          note('final-class', 'fiscal', 'Dec 3 · the four names'),
          note('presentations-dec1', 'topic-list', 'Dec 1 study list'),
          slide('topic14', 1, 'Topic 14 deck'),
        ],
      },
      {
        id: 'social-security',
        title: 'Social Security problems and fixes',
        detail: 'November 10: pay-as-you-go, about 2.9 workers per retiree now and 1.7 projected by 2030, entitlement spending projected at 5–7% of GDP by 2050. Fixes named that day: raise taxes, raise the retirement age from 65 to 67, reduce benefits, invest the trust fund in equities (called high risk), reduce healthcare costs. December 3 said to review the problems and fixes and did not restate them. The slides were not available to cross-check this list.',
        flag: 'Final class named it. The November 10 note is the list.',
        links: [
          note('ad-as', 'fiscal-ss', 'Nov 10 · the fixes'),
          note('final-class', 'fiscal', 'Dec 3 · review them'),
          slide('topic14', 1, 'Topic 14 deck'),
        ],
      },
      {
        id: 'debt-dynamics',
        title: 'Debt sustainability when growth and the interest rate cross',
        detail: 'The November 10 discussion labeled this Topic 14: debt is sustainable when G > R. Once growth falls below the interest rate, the debt ratio rises on its own. December 1 stated US debt at about $41T. December 3 named government borrowing, bond issuance, debt monetization, hyperinflation, the costs of persistent inflation, and central-bank independence, without defining each one in the recording. The debt-ratio difference equation is not in the notes and is not added.',
        links: [
          note('debt-traps', 'course-relations', 'Nov 10 · G > R'),
          note('presentations-dec1', 'topic-list', 'Dec 1 · debt figure'),
          note('final-class', 'fiscal', 'Dec 3 · monetization and independence'),
          slide('topic14', 1, 'Topic 14 deck'),
        ],
      },
    ],
  },
  {
    id: 'fx',
    title: 'Foreign exchange',
    kicker: 'Topic 15, after interest rates and the price level',
    onFinal: true,
    summary: 'The accounts, nominal versus real, and the interest-rate story for the dollar. Two formulas were assigned and not captured.',
    items: [
      {
        id: 'bop',
        title: 'Current, capital, and financial accounts',
        detail: 'December 1 and December 3 both say to review the three accounts and their roles in the balance of payments. The recovered notes name the accounts and do not define each one’s contents. S − I = NX, from the November 10 discussion, is the goods-market relation that sits behind the current account.',
        flag: 'Final class: know the three accounts.',
        links: [
          note('final-class', 'fx', 'Dec 3'),
          note('presentations-dec1', 'topic-list', 'Dec 1 study list'),
          note('debt-traps', 'course-relations', 'Nov 10 · S − I = NX'),
          slide('topic15', 1, 'Topic 15 deck'),
        ],
      },
      {
        id: 'real-rate-problems',
        title: 'Nominal versus real, and percentage-change problems',
        detail: 'December 3: distinguish the two rates and practice the percentage-change problems in the course materials. December 1 also named the real exchange rate formula and its growth form. Neither expression is in the notes. Topic 15 is not in this build, so the formulas are not guessed. Practice the problems from the slides when you have them.',
        flag: 'Final class. The formula itself was not captured.',
        unsettled: true,
        links: [
          note('final-class', 'fx', 'Dec 3 · formula unclear'),
          note('presentations-dec1', 'topic-list', 'Dec 1 · formula and growth form'),
          slide('topic15', 1, 'Topic 15 deck'),
        ],
      },
      {
        id: 'ppp-factors',
        title: 'Purchasing power parity and what shifts the market',
        detail: 'December 1 named purchasing power parity and the factors that shift foreign-exchange supply and demand. The notes do not write the PPP condition and do not list the shifters.',
        unsettled: true,
        links: [
          note('presentations-dec1', 'topic-list', 'Dec 1 study list'),
          slide('topic15', 1, 'Topic 15 deck'),
        ],
      },
      {
        id: 'dollar',
        title: 'Interest rates, the dollar, and the four currencies',
        detail: 'December 3: higher US interest rates relative to another country bring inflows into dollars and dollar appreciation. A stronger dollar makes US exports more expensive and imports cheaper. Currencies named: pound, yen, euro, and yuan. December 1’s study list names the same four. Long-run exchange-rate determination was assigned and not spelled out in the recording.',
        links: [
          note('final-class', 'fx', 'Dec 3 · the dollar story'),
          note('presentations-dec1', 'topic-list', 'Dec 1 study list'),
          slide('topic15', 1, 'Topic 15 deck'),
        ],
      },
    ],
  },
  {
    id: 'background',
    title: 'Topics 1–7, background',
    kicker: 'Not the focus of this final',
    onFinal: false,
    summary: 'The early measurement, labor, saving, and growth topics stay available. They are not the final. Several lecture notes from that part of the term were not recovered.',
    items: [
      {
        id: 'early-topics',
        title: 'Topics 1 through 7',
        detail: 'Course overview, GDP, inflation and interest rates, production and the labor market, saving and investment, growth accounting and Solow, endogenous growth. The November 10 debt discussion used S − I = NX and the Solow point that a dam raises K and not A. Those two uses are on the formulas page. The growth-model, saving-and-investment, and long-run-growth notes were not recovered, so their equations are not reconstructed.',
        links: [
          slide('topic1', 1, 'Topic 1'),
          slide('topic2', 1, 'Topic 2'),
          slide('topic3', 1, 'Topic 3'),
          slide('topic4', 1, 'Topic 4'),
          slide('topic5', 1, 'Topic 5'),
          slide('topic6', 1, 'Topic 6'),
          slide('topic7', 1, 'Topic 7'),
          note('debt-traps', 'course-relations', 'Nov 10 · S − I = NX and Solow'),
        ],
      },
    ],
  },
]
