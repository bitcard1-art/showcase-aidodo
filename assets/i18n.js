/* ============================================================
   showcase.aidodo.kr — KO/EN 토글
   한국어 문장은 index.html에 그대로 두고, 처음 로드할 때 원문을
   보관한 뒤 EN 사전으로 바꿔 끼웁니다.
   ============================================================ */
(function () {
  'use strict';

  var EN = {
    skipMain: 'Skip to content',

    navShift: 'Why judgment',
    navBuild: 'Try a record',
    navSamples: 'Showcases',
    navMatch: 'For companies',
    navHow: 'How it works',
    account: 'My account',

    heroEyebrow: 'Life judgment showcase · AIDODO SHOWCASE',
    heroH1: 'AI handles the knowledge.<br>Companies look at your <em>judgment and process</em>.',
    heroLead: 'When AI can supply the answers, one question remains in hiring: <b>\u201cWhat did this person see on the ground, what did they weigh, and how did they decide?\u201d</b> Record the calls you made at a part-time job, in a club, on a project or an internship, the way you would write a note. The record becomes a portfolio when you apply \u2014 and training material for your own AI persona later.',
    ctaBuild: 'Build a judgment record',
    ctaMatch: 'Matching demo for companies',
    heroLead2: 'The same habit carries into daily life. Record breakfast, medication, supplements and how you feel \u2014 <b>only within what you consent to</b> \u2014 and it becomes <b>de-identified group statistics</b> used in research by pharmaceutical and supplement companies, with the results returning to participants.',
    ctaCohort: 'How the health data works',
    micro1: 'Free · 3 minutes, no sign-up',
    micro2: 'What you type never leaves this browser',
    micro3: 'Not data that sells people',

    hcKicker: 'TRACE showcase',
    hcSealed: 'Sealed record',
    hcRole: 'Caf\u00e9 barista, 3 years · 14 records',
    hcSituation: '3 p.m., two shots of beans left. A party of six is booked in 10 minutes, 12 guests are waiting.',
    hcDecision: 'Set aside the booking\u2019s share of beans first, then offered the waiting guests cold brew instead with a \u20a92,000 discount.',
    hcReason: 'I judged that losing the booking would cost more in reviews and repeat visits than that day\u2019s sales.',
    hcResult: 'Booking kept, two 5-star reviews. Sales down 8% that day, weekly repeat visits up 11%.',
    hcVerify: 'Immutable · timestamped',
    heroSideNote: 'The question hiring never loses \u2014 \u201cHow does this person decide?\u201d',

    lblSituation: 'Situation',
    lblDecision: 'Decision',
    lblReason: 'Reason',
    lblResult: 'Result',

    navTracks: 'Two tracks',
    navCohort: 'Life & health data',

    trackEyebrow: 'TWO TRACKS',
    trackH2: 'Records build along two paths.',
    trackLead: 'A career decision and a daily routine sit in the same ledger (TRACE), but they go to different places. One becomes a showcase that proves you; the other becomes evidence about a group, never a person.',
    trackTagA: 'TRACK A',
    trackAK: 'Career',
    trackAH: 'Records of judgment and process',
    trackAP: 'Write the decisions you made at a part-time job, club, project or internship as situation, decision, reason and result. They become a TRACE showcase you can apply with, and companies meet the people who match how the organization decides (PPR).',
    trackA1: 'Free for anyone \u2014 students, part-timers, employees',
    trackA2: 'Organised with PPR judgment tendency tags',
    trackA3: 'Company priority matching · training material for your own AI persona (PANC)',
    trackABtn: 'Try a record',
    trackABtn2: 'See showcases',
    trackTagB: 'TRACK B',
    trackBK: 'Daily & health',
    trackBH: 'Records of daily and health routines',
    trackBP: 'Anyone, housewives and older adults included, records breakfast, medication, supplements, sleep and how they feel in about 30 seconds. Only records you consent to are fully de-identified and become pilot research data for pharmaceutical and health-supplement companies.',
    trackB1: '30 seconds \u2014 meals, medication, sleep, condition',
    trackB2: 'No individual-level data \u2014 group statistics only',
    trackB3: 'Participants get rewards and their own routine report',
    trackBBtn: 'Try a routine record',
    trackBBtn2: 'How the data works',
    trackNote: 'Both tracks are private by default. A record goes out only within the scope you agree to \u2014 for publishing or for research use.',

    shiftEyebrow: 'THE SHIFT',
    shiftH2: 'Credentials get compared.<br>Judgment gets explained.',
    shiftLead: 'Hiring criteria are moving from what you know to how you decide. Yet there is still nowhere to show that judgment as a record.',
    shift1h: 'Knowledge is already free',
    shift1p: 'Certificates and memorised facts are supplied instantly by AI. The moment an interview asks \u201cdo you know this?\u201d, the difference is already gone.',
    shift2h: 'A r\u00e9sum\u00e9 keeps only outcomes',
    shift2p: '\u201cThree years of experience\u201d does not say what you decided. What you gave up, and why, is not restored by a 30-minute interview.',
    shift3h: 'Judgment is proven only by records',
    shift3p: 'What you saw, what you traded it against, how it turned out \u2014 sealed so it cannot be edited later, it becomes evidence rather than a claim.',

    buildEyebrow: 'TRY IT · 3 MINUTES',
    buildH2: 'One thing that happened today,<br>one showcase card.',
    buildLead: 'Pick a scenario and an example fills in. Rewrite it in your own words. The card on the right updates as you type. It does not need to be well written \u2014 it needs to have happened.',
    tab1: 'Part-time job',
    tab2: 'Student project',
    tab3: 'Junior role',
    tab4: '🏠 Daily & supplements',
    cpTitle: 'De-identified cohort tags',
    cpBadge: 'No name, contact or address collected',
    cpAge: 'Age band',
    cpSex: 'Sex',
    cpItems: 'Items taken',
    sexF: 'Female',
    sexM: 'Male',
    sexX: 'Undisclosed',
    itemOmega: 'Omega-3',
    itemProbio: 'Probiotics',
    itemVitD: 'Vitamin D',
    itemBP: 'BP medication',
    itemDM: 'Diabetes medication',
    itemMg: 'Magnesium',
    itemGinseng: 'Red ginseng',
    itemProtein: 'Protein',
    itemBreakfast: 'Breakfast',
    cpNote: 'These tags describe a group segment, not an identifiable person. In the real service only records with separate research-use consent are aggregated.',
    pCohortNote: 'This combination is used only as group statistics, never as an individual. Withdrawing consent removes the record from future aggregation.',
    fSituation: 'Situation',
    fSituationHint: 'what happened',
    fDecision: 'The decision I made',
    fDecisionHint: 'what I did',
    fReason: 'Why',
    fReasonHint: 'what I weighed against what',
    fResult: 'Result',
    fResultHint: 'numbers or reactions, if any',
    phSituation: 'e.g. 3 p.m., only two shots of beans left.',
    phDecision: 'e.g. I set aside the booking\u2019s share and offered the waiting guests an alternative first.',
    phReason: 'e.g. I judged reviews and repeat visits would suffer more than that day\u2019s sales.',
    phResult: 'e.g. Booking kept, two 5-star reviews, repeat visits up 11% that week.',
    makeBtn: 'Create TRACE card',
    copyBtn: 'Copy as text',
    buildNote: 'Cards made on this screen are not saved or sent. In the real service, only records you choose to publish are shown to companies.',
    prevLabel: 'Preview',
    pcKicker: 'TRACE showcase card',
    pcName: 'My judgment record',
    pnote: 'Tags are a demo extraction from keywords in your sentences. In the real service they are reviewed against PPR criteria and confirmed by you. The hash is also an example, computed in this browser.',

    s1name: 'Kim Haneul · 24',
    s1role: 'Caf\u00e9 barista, 3 years · Seoul',
    s1meta: '14 records · 36 months',
    s1situation: '3 p.m., only two shots of beans left. A party of six is booked in 10 minutes, the neighbouring branch is out of stock, 12 guests are waiting.',
    s1decision: 'Set aside the booking\u2019s share first, then offered the waiting guests cold brew instead with a \u20a92,000 discount.',
    s1reason: 'Losing the booking would cost more in reviews and repeat visits than sales that afternoon. The alternative was already what one guest in three ordered, so few would refuse it.',
    s1result: 'All six kept, two 5-star reviews. Sales down 8% that day, weekly repeat visits up 11%.',
    s2name: 'Park Junhyeok · 26',
    s2role: 'Capstone team lead · Computer science',
    s2meta: '9 records · 8 months',
    s2situation: 'Three days before the presentation, a delayed API approval left two of four core features unfinished. The team wanted to pull an all-nighter and ship all four.',
    s2decision: 'Dropped two features and persuaded the team to spend the remaining days testing the other two with five real users.',
    s2reason: 'I judged that the panel scores why you built it, not how many features shipped. Two features with evidence are easier to defend than four half-finished ones.',
    s2result: 'Grade A. Feedback: \u201ccutting scope was the persuasive call.\u201d Two teammates proposed the same approach on the next project.',
    s3name: 'Lee Seoyeong · 27',
    s3role: 'E-commerce CS intern · 6 months',
    s3meta: '11 records · 6 months',
    s3situation: 'A customer asked to return opened cosmetics, which policy does not allow. She had complained three times, said it was a gift, and threatened to write a review.',
    s3decision: 'Refused the refund as policy requires, but offered an exchange, a 15% coupon and free shipping first \u2014 then filed the case as a policy-improvement request.',
    s3reason: 'If I opened the rule myself, thirty other agents would face the same pressure. There were other ways to reduce her loss.',
    s3result: 'Customer accepted, left a 4-star review. Three weeks later, partial refunds for opened cosmetics were adopted as a pilot policy.',
    s4name: 'Jung Minjae · 29',
    s4role: 'Logistics startup operations · 2 years',
    s4meta: '18 records · 24 months',
    s4situation: 'Friday, 4 p.m. A hub outage confirmed delays on 320 shipments. Sales wanted to tell customers on Monday, after the weekend.',
    s4decision: 'Sent delay notices with a pick-a-new-date link before 6 p.m., and shared the cause and expected recovery time internally.',
    s4reason: 'I judged that a customer waiting all weekend costs more than the company\u2019s image. Past logs also showed calls climb the later we notify.',
    s4result: '12 cancellations out of 190 complaints, inbound CS down 38%. Sales made it the standard afterwards.',

    samplesEyebrow: 'VERIFIED SHOWCASES',
    samplesH2: 'Instead of three lines of credentials,<br>four decisions.',
    samplesLead: 'Examples of judgment logs from part-time jobs, clubs and internships, organised by PPR tendency tags and sealed with TRACE hashes. What a reader checks is not the size of the outcome but the basis of the decision.',
    samplesNote: 'These four people are illustrative examples for this screen, and the figures are made up. Real showcases are published only with the person\u2019s confirmation, and only for records they choose to publish.',
    sealed: 'Sealed · cannot be edited',

    tagCrisis: 'Crisis response',
    tagCustomer: 'Customer focus',
    tagCost: 'Cost optimization',
    tagEvidence: 'Evidence-based',
    tagCollab: 'Team coordination',
    tagPrinciple: 'Rule integrity',
    tagSystem: 'System improvement',
    tagPriority: 'Prioritization',
    tagTransparency: 'Transparency',

    matchEyebrow: 'FOR COMPANIES · PRIORITY TALENT',
    matchH2: 'Start with the people who<br>already match how your organization decides.',
    matchLead: 'Choose the judgment competencies you need and we surface the showcases where those competencies appear as actual decisions. When a company joins, it registers its own judgment criteria (PPR) as the sorting basis.',
    chipKicker: 'Judgment competencies',
    chipHint: 'select several',
    queryLabel: 'Search by job-posting sentence',
    queryPh: 'e.g. Someone to handle complaints and manage stock in a store on weekends',
    queryBtn: 'Search',
    resetBtn: 'Clear selection',
    resCountUnit: 'showcases',
    resHint: 'Select competencies to rank',
    empty1: 'No competencies selected yet.',
    empty2: 'Try \u2018crisis response + customer focus\u2019 \u2014 records where someone actually decided during an outage or a complaint come up first.',
    resNote: 'Matching here is a demo tag-overlap calculation. The real service reviews records against the organization\u2019s PPR criteria and the evidence behind them, and companies can send a priority hiring offer first.',

    cohortEyebrow: 'TRACK B · LIFE & HEALTH DATA',
    cohortH2: 'Everyday meals and medication<br>become a group\u2019s evidence.',
    cohortLead: 'Record breakfast, medication, supplements, sleep and how you feel, in about 30 seconds. The individual record stays yours; only records you consent to are fully de-identified and become pilot research data for pharmaceutical and health-supplement companies.',
    flowK: 'From a record to research',
    flow1: '30-second record',
    flow1d: 'Meals, medication, sleep, condition',
    flow2: 'TRACE seal',
    flow2d: 'Text and time fixed',
    flow3: 'De-identified aggregation',
    flow3d: 'Names and contacts removed',
    flow4: 'Minimum-sample check',
    flow4d: 'Small groups excluded',
    flow5: 'Company research',
    flow5d: 'Group statistics only',
    flowNote: 'On the other side of step five sit participant returns \u2014 rewards and a personal routine report.',
    giveYesH: 'What a company receives',
    giveYes1: 'Aggregate statistics by cohort definition \u2014 e.g. women in their 50s combining Omega-3, probiotics and blood pressure medication',
    giveYes2: 'Response distributions and change over time',
    giveYes3: 'Method information such as sample size, collection period and response rate',
    giveNoH: 'What a company never receives',
    giveNo1: 'Names, contacts, addresses, accounts',
    giveNo2: 'Individual raw records or single responses',
    giveNo3: 'Groups smaller than the minimum sample',
    giveNo4: 'Location or device identifiers, anything that re-identifies',
    exBadge: 'Example',
    rCollect: 'Fields',
    rProvide: 'Delivered as',
    rSample: 'Sample rule',
    r1cohort: 'Women in their 50s · Omega-3 + probiotics + blood pressure medication',
    r1collect: 'Whether breakfast was eaten, time of medication, condition (1\u20135), sleep hours',
    r1provide: 'Weekly distribution over 8 weeks (aggregated only)',
    r1sample: 'Provided once the minimum sample is reached (example rule)',
    r2cohort: 'Men in their 40s\u201350s · blood pressure medication only',
    r2collect: 'Skipping breakfast, caffeine, sleep hours, condition (1\u20135)',
    r2provide: 'Condition distribution, breakfast vs no breakfast (aggregated only)',
    r2sample: 'Provided once the minimum sample is reached (example rule)',
    rewardK: 'What returns to participants',
    reward1h: 'Rewards',
    reward1d: 'Records used in research return as points or coupons.',
    reward2h: 'My routine report',
    reward2d: 'A summary of your meals, medication and sleep. A routine summary, not a diagnosis.',
    reward3h: 'Cohort result summary',
    reward3d: 'The published summary of the group you belong to.',
    prinK: 'Data principles',
    prin1h: 'No aggregation without consent',
    prin1d: 'Research-use consent is taken record by record.',
    prin2h: 'We do not sell individuals',
    prin2d: 'No individual-level data goes to companies.',
    prin3h: 'Small groups are not released',
    prin3d: 'Cohorts below the minimum sample are never provided.',
    prin4h: 'You can withdraw',
    prin4d: 'Withdrawing consent removes the record from future aggregation. Statistics already delivered cannot be recalled, and we say so in advance.',
    cohortNote: 'Before launch we will finalise the privacy policy, pseudonymisation and anonymisation standards, and company contract terms. We make no claims of supplement efficacy or of treating disease; if you have a condition, follow your clinician\u2019s guidance. The research cards above are examples for explaining the structure.',
    cohortCta1: 'Research desk for companies',
    cohortCta2: 'Ask about cohort research',

    howEyebrow: 'HOW IT WORKS',
    howH2: 'From a record to a connection, in four steps.',
    howLead: 'Both tracks share one ledger and split only at step three.',
    how1h: 'Record',
    how2h: 'Seal',
    how2p: 'The text and submission time are bound into a hash in the TRACE ledger. It cannot be rewritten afterwards.',
    how3h: 'Organise & aggregate',
    how4h: 'Connect',
    brA: 'Career',
    brB: 'Daily',
    brBoth: 'Both',
    how1a: 'Situation, decision, reason and result in a three-minute note.',
    how1b: 'Meals, medication, sleep and condition in 30 seconds.',
    how3a: 'PPR tendency tags turn records into showcase cards. You confirm the tags yourself.',
    how3b: 'De-identified cohorts are aggregated. Only groups above the minimum sample become statistics.',
    how4a: 'Companies see the showcases that fit their criteria first, then send hiring offers.',
    how4b: 'Pharmaceutical and supplement companies receive group statistics only; participants receive rewards and a report.',
    honestTitle: 'What you are seeing is a screen prototype',
    honest1: 'Records are not sent to a server. Your sentences and the card you build stay in this browser.',
    honest2: 'The TRACE hash is an example computed in the browser. The real service seals records in a server ledger with signatures.',
    honest3: 'The four sample talents are illustrative people. No real person\u2019s records were copied.',
    honest4: 'Records are private by default. Only cards you publish are visible to companies, and you will be able to withdraw them at any time.',

    joinEyebrow: 'START',
    joinH2: 'One record is enough to start.',
    joinAK: 'Individual · free',
    joinAH: 'Start with a part-time job, project or internship',
    joinAP: 'Until the service opens, build a card on this screen \u2014 you can carry the sentences you write here straight over. Records accumulate into training material for your own AI persona (PANC).',
    joinABtn: 'Build a judgment card',
    joinABtn2: 'PANC card',
    joinCK: 'Individual · daily & health',
    joinCH: 'Breakfast, medication, how you feel today',
    joinCP: 'Thirty seconds a day builds into your routine report and \u2014 within what you consent to \u2014 group statistics. Individual records are never sold.',
    joinC1: 'Meals, medication, sleep and condition in 30 seconds',
    joinC2: 'Research use needs consent for each record',
    joinC3: 'Rewards plus your own routine report',
    joinCBtn: 'Build a routine card',
    joinCBtn2: 'Data principles',
    joinBK: 'Company · join',
    joinBH: 'Verified judgment and a group\u2019s evidence',
    joinBP: 'Hiring through showcases that fit your criteria (PPR), research through consent-based cohort statistics. Not a r\u00e9sum\u00e9 filter \u2014 decision records and group data first.',
    joinB1: 'Browse showcases by competency',
    joinB2: 'Priority offers, only with the candidate\u2019s consent',
    joinB3: 'Pilot research on daily and health cohorts',
    joinBBtn: 'See the matching demo',
    joinBBtn2: 'Contact us',

    footTag: 'Judgment becomes a record; a routine becomes a group\u2019s evidence. Instead of selling people, we build the basis for better decisions from records people choose to share.',

    svK: 'COHORT SURVEY',
    svH: 'Ask the cohort directly \u2014 targeted demand research',
    svLead: 'A company picks the group it needs and sends a question; only participants who consented to research use receive it. Responses come back as an aggregate, never person by person, and participants are rewarded.',
    svL1: '1 · Target cohort',
    svL2: '2 · Research purpose',
    svL3: '3 · Question',
    svQPh: 'e.g. Would you try a new combined Omega-3 and probiotic product for a month?',
    svC1: 'Women 50s · Omega-3 + probiotics + BP med',
    svC2: 'Men 40\u201350s · BP med only',
    svC3: 'Women 30\u201340s · skips breakfast, protein',
    svC4: '60s and over · red ginseng, vitamin D',
    svT1: 'New product demand',
    svT2: 'Usability & satisfaction',
    svT3: 'Price sensitivity',
    svT4: 'Habit & frequency',
    svSend: 'See the send flow (demo)',
    svRule: 'Only cohorts above the minimum sample can be targeted',
    svF1: 'Check the target cohort',
    svF1d: 'The minimum sample is verified first (example rule).',
    svF2: 'Check consent',
    svF2d: 'Only participants who consented to research use receive it.',
    svF3: 'Send the survey',
    svF3d: 'It arrives as an app notification and takes about 40 seconds.',
    svF4: 'Collect and aggregate',
    svF4d: 'Individual responses are never handed over \u2014 only distributions.',
    svF5: 'Participant reward',
    svF5d: 'Points are paid on completion.',
    svDemo: 'This is a demo \u2014 nothing was actually sent.',
    svPrevK: 'What a respondent sees',
    svPhoneTag: 'Research',
    svReward: 'On completion',
    svRewardTime: '· about 40 seconds',
    svPhoneNote: 'This response is aggregated without personal identifiers. No name or contact is collected.',
    svPrevNote: 'A participant can leave the cohort at any time, and will not receive further surveys once they withdraw.',
    svReportK: 'What the company receives',
    svRep1: 'Response distribution (share by option)',
    svRep2: 'Cross-tabs by cohort segment (e.g. by combination taken)',
    svRep3: 'Summary of open answers (individual sentences de-identified)',
    svRep4: 'Sample size, collection period and method',

    ecoKicker: 'Related sites · AIDODO ecosystem',
    ecoLead: 'Six sites run by the same team on the same engine.',
    eco0n: 'AIDODO SHOWCASE',
    eco0r: 'Life judgment showcase \u2014 a r\u00e9sum\u00e9 that becomes a record',
    eco1n: 'AIDODO · Author Lino',
    eco1r: 'Unattended AX diagnostic \u2014 one workflow into a four-page report',
    eco2n: 'AIDODO B2B · Global trade',
    eco2r: 'Cross-border sourcing and trade desk across seven industries',
    eco3n: 'KR AX Cloud',
    eco3r: 'The same engine for your company \u2014 enterprise AI work infrastructure',
    eco4n: 'AIDODO AI outsourcing',
    eco4r: 'AI BPO for call centres, CS, trade documents and settlement',
    eco5n: 'AIDODO Pay',
    eco5r: 'Cross-border payment and settlement routing (non-custodial)',
    modeWrite: 'Write it',
    modeWriteD: 'in the four fields',
    modeKeyword: 'Drop keywords',
    modeKeywordD: 'just a few words',
    modeVoice: 'Speak it',
    modeVoiceD: 'talk, we tidy',
    kwLabel: 'A few keywords',
    kwPh: 'e.g. caf\u00e9 shift, 3 p.m., two shots of beans, party of six, cold brew instead, two reviews',
    kwBtn: 'Tidy up',
    kwNote: 'Keeps your own words and sorts them into situation, decision, reason and result. (Rule-based drafting · demo)',
    voiceLabel: 'Speak it',
    voiceStart: 'Start recording',
    voiceIdle: 'Ready',
    voiceMake: 'Tidy what I said',
    voiceNote: 'Press tidy when you finish. If this browser has no speech recognition, an example line is used instead.',
    emotionLabel: 'How it felt',
    em1: 'Flustered',
    em2: 'Anxious',
    em3: 'Calm',
    em4: 'Proud',
    em5: 'Regretful',

    tlName: 'Sujin · 38 · ten years with \u2018Hodu\u2019, a Norwegian Forest cat',
    tlRole: 'Hospital costs and treatment decisions for a cat · 32 records',
    tlBadge: 'Time-axis showcase',
    tlLead: 'What worries me now, someone has already been through. The record of hospital costs and treatment choices that began in year two becomes the timeline a guardian in year three reads at the same point \u2014 and ten years on, the album that stays with her.',
    tlY1: 'Year 2',
    tlY2: 'Year 4',
    tlY3: 'Year 7',
    tlY4: 'Year 10',
    tlT1: 'First seizure, choosing an emergency hospital',
    tlP1: 'I compared two hospitals with overnight emergency care and chose the one 40 minutes away; the nearer one had its ultrasound unit off that night. I looked at what could be done now before what it cost.',
    tlT2: 'Kidney values, switching prescription food',
    tlP2: 'I compared three products two weeks at a time, checking bloodwork. I kept the one Hodu actually ate, not the most expensive, and logged the monthly cost as the basis for the next choice.',
    tlT3: 'Palliative care instead of surgery',
    tlP3: 'Three hospitals disagreed. After reading a record from someone in year twelve, I chose palliative care and wrote down my reason that night. Guardians in year three read this paragraph most.',
    tlT4: 'The last three days, at home',
    tlP4: 'Between admission and home, I chose home. The last three days are not a decision log but photos and short lines \u2014 it now opens as Hodu\u2019s album.',
    tlTag1: 'Companion animal care',
    tlTag2: 'Cost decisions',
    tlTag3: 'Time axis · 10 years',
    tlSeal: 'Sealed · append only',
    tlNote: 'The person and records above are examples. Worries that run for years \u2014 a companion animal, a child, caring for a parent \u2014 accumulate under the \u201ctime axis\u201d category, and later readers start from the earlier years.',

    legalProto: 'Screen prototype · sample people and figures are illustrative.'
  };

  var META = {
    ko: {
      title: 'SHOWCASE · AIDODO — 생애 판단 쇼케이스 | showcase.aidodo.kr',
      desc: '지식은 AI가 합니다. 기업은 당신의 판단과 과정을 봅니다. 알바·프로젝트·인턴에서 내린 결정을 3분 메모로 남기면 조작할 수 없는 TRACE 검증 쇼케이스가 쌓이고, 기업은 우리 조직의 판단 기준(PPR)에 맞는 인재를 먼저 찾습니다.',
      ogTitle: '지식은 AI가 합니다 · 기업은 당신의 판단과 과정을 봅니다'
    },
    en: {
      title: 'SHOWCASE · AIDODO — Life Judgment Showcase | showcase.aidodo.kr',
      desc: 'AI handles the knowledge; companies look at your judgment and process. Decisions at work or on projects become a TRACE-verified showcase for priority hiring, while breakfast, medication, supplement and condition records become consent-based de-identified cohorts for pharmaceutical and supplement research.',
      ogTitle: 'AI handles the knowledge · Companies look at your judgment and process'
    }
  };

  var KO_TEXT = {};
  var KO_PH = {};
  var nodes = document.querySelectorAll('[data-i18n]');
  var phNodes = document.querySelectorAll('[data-i18n-ph]');
  var i;

  for (i = 0; i < nodes.length; i++) {
    var k = nodes[i].getAttribute('data-i18n');
    if (!(k in KO_TEXT)) KO_TEXT[k] = nodes[i].innerHTML;
  }
  for (i = 0; i < phNodes.length; i++) {
    var pk = phNodes[i].getAttribute('data-i18n-ph');
    if (!(pk in KO_PH)) KO_PH[pk] = phNodes[i].getAttribute('placeholder') || '';
  }

  var listeners = [];
  var current = 'ko';

  function setMeta(lang) {
    var m = META[lang] || META.ko;
    document.title = m.title;
    var d = document.querySelector('meta[name="description"]');
    if (d) d.setAttribute('content', m.desc);
    var ot = document.querySelector('meta[property="og:title"]');
    if (ot) ot.setAttribute('content', m.ogTitle);
  }

  function apply(lang) {
    if (lang !== 'en' && lang !== 'ko') lang = 'ko';
    current = lang;
    document.documentElement.lang = lang;

    for (var j = 0; j < nodes.length; j++) {
      var key = nodes[j].getAttribute('data-i18n');
      var val = (lang === 'en' && EN[key] !== undefined) ? EN[key] : KO_TEXT[key];
      if (val !== undefined && nodes[j].innerHTML !== val) nodes[j].innerHTML = val;
    }
    for (var p = 0; p < phNodes.length; p++) {
      var phKey = phNodes[p].getAttribute('data-i18n-ph');
      var phVal = (lang === 'en' && EN[phKey] !== undefined) ? EN[phKey] : KO_PH[phKey];
      if (phVal !== undefined) phNodes[p].setAttribute('placeholder', phVal);
    }
    setMeta(lang);

    var btns = document.querySelectorAll('.lang-btn');
    for (var b = 0; b < btns.length; b++) {
      var on = btns[b].getAttribute('data-lang') === lang;
      btns[b].classList.toggle('is-on', on);
      btns[b].setAttribute('aria-pressed', on ? 'true' : 'false');
    }
    for (var l = 0; l < listeners.length; l++) {
      try { listeners[l](lang); } catch (e) { /* noop */ }
    }
  }

  window.AIDODO_I18N = {
    apply: apply,
    lang: function () { return current; },
    onChange: function (fn) { listeners.push(fn); },
    t: function (pair) {
      if (!pair) return '';
      return (current === 'en' ? (pair.en !== undefined ? pair.en : pair.ko) : pair.ko);
    }
  };

  function init() {
    var q = new URLSearchParams(location.search).get('lang');
    var stored = null;
    try { stored = localStorage.getItem('showcase-lang'); } catch (e) { /* noop */ }
    var lang = (q === 'en' || q === 'ko') ? q : (stored === 'en' ? 'en' : 'ko');

    var btns = document.querySelectorAll('.lang-btn');
    for (var b = 0; b < btns.length; b++) {
      btns[b].addEventListener('click', function () {
        var l = this.getAttribute('data-lang');
        try { localStorage.setItem('showcase-lang', l); } catch (e) { /* noop */ }
        var url = new URL(location.href);
        if (l === 'ko') url.searchParams.delete('lang'); else url.searchParams.set('lang', l);
        history.replaceState(null, '', url.toString());
        apply(l);
      });
    }
    apply(lang);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
