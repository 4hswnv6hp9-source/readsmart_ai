// Original practice passages written for ReadSmart AI (not official IELTS material).
// They are shorter than real test passages. Answer keys live here; explanations come from the AI function.
const C = (type, text, ans, ev, opts) => ({ type, text, ans: [].concat(ans), ev, opts });
const TF = ["TRUE", "FALSE", "NOT GIVEN"], YN = ["YES", "NO", "NOT GIVEN"];
const TFI = "Do the following statements agree with the information in the passage? Choose TRUE, FALSE or NOT GIVEN.";
const PASSAGES = [
{ id: "a1", exam: "academic", part: 1, title: "Harnessing the Tides", paras: [
 { l: "A", t: "Tides are among the most predictable forces on Earth. Because the moon’s pull can be calculated years ahead, engineers know exactly when a tidal turbine will turn and how much power it will make. Wind and solar output, by contrast, depends on the weather." },
 { l: "B", t: "The first large tidal barrage opened on the Rance estuary in France in 1966. It uses a dam across the river mouth, and turbines generate electricity as water flows in and out. Although it has run reliably for decades, the barrage changed the estuary’s ecosystem, and early plans for similar dams in other countries were dropped." },
 { l: "C", t: "Modern designs avoid dams. Underwater turbines, similar to wind turbines, are fixed to the seabed where currents are strongest. A trial array in a Scottish channel has supplied homes since 2016. Operators report that the main difficulty is not the technology but the cost of maintenance in salt water." },
 { l: "D", t: "Supporters believe tidal energy could supply a modest but steady share of national electricity. Critics point out that only a limited number of coastlines have strong enough currents, so it is unlikely to replace other sources entirely." }],
 groups: [
 { instr: "Choose the correct letter, A, B, C or D.", qs: [C("mc", "What advantage of tidal power is described in paragraph A?", "B", "engineers know exactly when a tidal turbine will turn and how much power it will make", ["It costs less than solar power.", "Its output can be forecast in advance.", "It needs no turbines.", "It is stronger than wind power."])] },
 { instr: TFI, qs: [
  C("tfng", "The Rance barrage opened before 1970.", "TRUE", "The first large tidal barrage opened on the Rance estuary in France in 1966", TF),
  C("tfng", "Underwater turbines are placed where currents are weakest.", "FALSE", "fixed to the seabed where currents are strongest", TF),
  C("tfng", "Tidal turbines in the Scottish trial cost less to run than wind turbines.", "NOT GIVEN", "The passage never compares running costs with wind turbines.", TF)] },
 { instr: "Complete the sentence. Write NO MORE THAN TWO WORDS.", qs: [C("sc", "Operators say the main difficulty is the cost of ______ in salt water.", "maintenance", "the main difficulty is not the technology but the cost of maintenance in salt water")] },
 { instr: "Answer the question. Write NO MORE THAN TWO WORDS AND/OR A NUMBER.", qs: [C("sa", "In which year did the Scottish trial array begin supplying homes?", "2016", "A trial array in a Scottish channel has supplied homes since 2016")] }] },

{ id: "a2", exam: "academic", part: 2, title: "Why Waiting Feels Longer", paras: [
 { l: "A", t: "Most people believe that a minute in a queue lasts exactly as long as a minute at a desk, yet psychologists have shown that perceived time stretches when we have nothing to do. Boredom, it seems, makes us watch the clock, and watching the clock makes time slow down." },
 { l: "B", t: "Companies have understood this for a long time. Hotels, for example, once installed mirrors beside lifts after guests complained about delays; the complaints fell, although the lifts were no faster. Giving people something to look at, in other words, changes how they feel about the wait without changing its length." },
 { l: "C", t: "Uncertainty matters even more than length. Studies of airport passengers suggest that people tolerate a longer delay when they are told how long it will last. I would argue that honest information is therefore a better investment than any entertainment a company can provide." },
 { l: "D", t: "Fairness also plays a part. A single queue feeding several counters is judged far more satisfying than several separate lines, even when the average waiting time is identical. Nobody enjoys watching a neighbouring line move faster than their own." }],
 groups: [
 { instr: "The passage has four paragraphs, A–D. Choose the correct heading for paragraphs B, C and D from the list.", extra: ["i  Distraction as a cure", "ii  The importance of knowing", "iii  A question of fairness", "iv  Why clocks mislead", "v  The cost of boredom to business"], qs: [
  C("mh", "Paragraph B", "i", "Giving people something to look at … changes how they feel about the wait", ["i", "ii", "iii", "iv", "v"]),
  C("mh", "Paragraph C", "ii", "people tolerate a longer delay when they are told how long it will last", ["i", "ii", "iii", "iv", "v"]),
  C("mh", "Paragraph D", "iii", "Fairness also plays a part.", ["i", "ii", "iii", "iv", "v"])] },
 { instr: "Do the following statements agree with the views of the writer? Choose YES, NO or NOT GIVEN.", qs: [
  C("ynng", "The writer thinks that boredom has no effect on how we judge time.", "NO", "perceived time stretches when we have nothing to do", YN),
  C("ynng", "The writer believes information about delays is worth more than entertainment.", "YES", "I would argue that honest information is therefore a better investment", YN),
  C("ynng", "The writer thinks every airport should introduce single queues.", "NOT GIVEN", "Single queues are discussed, but the writer never recommends them for airports.", YN)] },
 { instr: "Which paragraph contains the following information? Choose A, B, C or D.", qs: [
  C("mi", "an example of a change that did not alter actual speed", "B", "the complaints fell, although the lifts were no faster", ["A", "B", "C", "D"]),
  C("mi", "a comparison of two ways of organising queues", "D", "A single queue feeding several counters is judged far more satisfying than several separate lines", ["A", "B", "C", "D"])] }] },

{ id: "a3", exam: "academic", part: 3, title: "How Sleep Shapes Memory", paras: [
 { l: "A", t: "For centuries, sleep was regarded as a passive state in which the brain simply rested. Research since the 1950s has overturned that view. During sleep the brain replays the day’s experiences, strengthening some connections and letting others fade." },
 { l: "B", t: "In one experiment, volunteers learned a list of word pairs and were then divided into two groups. One group slept for eight hours; the other stayed awake. When tested twelve hours later, the sleepers remembered about 20 per cent more pairs." },
 { l: "C", t: "Deep sleep appears to matter most for facts and figures, whereas dreaming sleep is linked to creative problem-solving and emotional memories. Students who sacrifice sleep to revise may therefore gain study time but lose the very process that fixes learning in place." }],
 groups: [
 { instr: "Complete the summary. Write ONE WORD ONLY for each answer.", qs: [
  C("sum", "Sleep was once thought to be a ______ state.", "passive", "sleep was regarded as a passive state"),
  C("sum", "In fact, the brain ______ the day’s experiences during sleep.", "replays", "the brain replays the day’s experiences"),
  C("sum", "Some connections grow stronger while others ______.", "fade", "letting others fade")] },
 { instr: "Complete the notes. Write ONE WORD AND/OR A NUMBER for each answer.", qs: [
  C("note", "Volunteers learned a list of word ______.", "pairs", "learned a list of word pairs"),
  C("note", "Memory test took place ______ hours later.", ["twelve", "12"], "When tested twelve hours later"),
  C("note", "Sleepers remembered about ______ per cent more.", "20", "the sleepers remembered about 20 per cent more pairs")] },
 { instr: "Choose the correct letter, A, B, C or D.", qs: [C("mc", "What does the writer suggest about students who sacrifice sleep to revise?", "C", "gain study time but lose the very process that fixes learning in place", ["They learn facts faster.", "They become more creative.", "They may lose the process that fixes learning.", "They dream more deeply."])] }] },

{ id: "g1", exam: "general", part: 1, title: "Willowbank Community Library", paras: [
 { l: "A", t: "Willowbank Community Library offers free membership to anyone living in the district. To join, bring one photo ID and one document showing your address, such as a utility bill. Children under sixteen must be signed up by a parent or guardian." },
 { l: "B", t: "Members may borrow up to eight books at a time for three weeks. Items can be renewed online twice, unless another member has reserved them. A fine of 20 pence per day applies to late books, but this is capped at five pounds. DVDs and audio books may be borrowed for one week only." },
 { l: "C", t: "The library runs free computer sessions every weekday morning and homework clubs for school pupils on Tuesday and Thursday afternoons. Meeting rooms can be hired by local groups at a reduced rate; bookings must be made at least two weeks in advance." }],
 groups: [
 { instr: TFI, qs: [
  C("tfng", "Anyone living in the district can join for free.", "TRUE", "free membership to anyone living in the district", TF),
  C("tfng", "Children under sixteen can join without an adult.", "FALSE", "Children under sixteen must be signed up by a parent or guardian", TF),
  C("tfng", "DVDs can be borrowed for three weeks.", "FALSE", "DVDs and audio books may be borrowed for one week only", TF),
  C("tfng", "The library plans to open on Sundays.", "NOT GIVEN", "Opening days are never mentioned.", TF)] },
 { instr: "Answer the question. Write NO MORE THAN TWO WORDS AND/OR A NUMBER.", qs: [C("sa", "How many times can an item be renewed online?", ["twice", "2", "two"], "Items can be renewed online twice")] },
 { instr: "Which paragraph contains the following information? Choose A, B or C.", qs: [
  C("mi", "a maximum amount for late fines", "B", "this is capped at five pounds", ["A", "B", "C"]),
  C("mi", "a lower price for community groups", "C", "Meeting rooms can be hired by local groups at a reduced rate", ["A", "B", "C"])] },
 { instr: "Complete the notes. Write ONE WORD AND/OR A NUMBER for each answer.", qs: [
  C("note", "Late fine: 20 pence per ______.", "day", "A fine of 20 pence per day applies to late books"),
  C("note", "Maximum fine: ______ pounds.", ["five", "5"], "this is capped at five pounds")] }] }
];
const TN = { mc: "Multiple Choice", tfng: "True / False / Not Given", ynng: "Yes / No / Not Given", mh: "Matching Headings", mi: "Matching Information", sc: "Sentence Completion", sum: "Summary Completion", note: "Note Completion", sa: "Short Answer" };
