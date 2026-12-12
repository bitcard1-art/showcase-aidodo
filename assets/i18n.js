/* SHOWCASE · AIDODO — KO · EN · VI · JA · ZH
   Korean lives in the HTML; this file swaps in the other four languages and
   carries the strings the app generates at runtime. */
(function () {
  'use strict';

  var EN = {
    skipMain: 'Skip to content',
    navAria: 'Menu',
    navMemo: 'Memo',
    navMoney: 'How it pays',
    navLater: 'Ten years on',

    memoKicker: 'MEMO FIRST',
    memoH1: 'I only write the memo.<br>What works behind it is <em>Showcase</em>.',
    memoLead: 'What you saw, what you did, why you did it. One line is enough.<br><b>The more precisely you write, the more Showcase can do.</b>',
    memoLabel: 'Today’s memo',
    voiceAria: 'Write by voice',
    photoAria: 'Attach one photo',
    examplesAria: 'Example memos',
    flowAria: 'Flow',
    memoPh: 'e.g. Took my pills this morning and my left hip hurt a little less. Check the hotel booking this afternoon.',
    photoClear: 'Remove',
    ex1: 'This morning · pills',
    ex2: 'Norwegian Forest cat vet bills',
    ex3: 'A decision at work',
    ex4: 'A thought today',
    goBtn: 'Leave it to Showcase',
    memoNote: 'Nothing you type is sent to a server · saved in this browser only',
    mineTitle: 'My memos',
    mineClear: 'Clear all',
    mineEmpty: 'Nothing yet. One line is enough.',

    moneyKicker: 'WHY IT PAYS',
    moneyH2: 'A memo alone earns nothing.<br><em>Together</em>, they do.',
    moneyLead: 'One person’s record is just a diary. When records from the same group pile up, they become the evidence a company will pay for. We don’t sell individuals — we build the evidence of a group.',

    flow1t: 'My memo',
    flow1d: 'One line a day · by voice, text or photo',
    flow2t: 'Showcase organises',
    flow2d: 'Tags · a timeline · the same group',
    flow3t: 'Where it is needed',
    flow3d: 'Companies · people who just reached that point',

    d1tag: 'Group data',
    d1h: 'Daily routines become<br>a group’s statistics',
    d1sub: 'What you eat and which pills you take — repeated, it becomes market research.',
    d1what: 'Breakfast · medication · supplements · sleep · condition',
    d1who: 'Early research by pharma, supplement and household brands',
    d1how: 'Only consented records, aggregated without names → group statistics and targeted surveys',
    d1mine: 'A participation reward + my routine report',
    d1no: 'Individual records and contact details are never handed over.',

    d2tag: 'Lived experience',
    d2h: 'A ten-year record reaches<br>the person in year two',
    d2sub: 'What worries me now is something someone has already been through.',
    d2what: 'Pet medical costs and treatment choices · parenting · caregiving · moving and job changes',
    d2who: 'People in the same group who just reached that point',
    d2how: 'Records threaded on a timeline, opened from the earliest year',
    d2mine: 'My experience becomes an asset — and I can read the records ahead of me',
    d2yes: 'It connects only people who have been through the same thing.',

    d3tag: 'Decisions',
    d3h: 'Not credentials —<br>how you decided',
    d3sub: 'When AI knows everything, what a company looks at is the process.',
    d3what: 'Decisions from part-time jobs, projects and internships (situation · decision · reason · result)',
    d3who: 'Companies that are hiring',
    d3how: 'They see records matching their own criteria first, then make an offer if you agree',
    d3mine: 'You become a candidate who was already seen before the interview',
    d3yes: 'Publishing is switched on by you, record by record.',

    dtWhat: 'What piles up',
    dtWho: 'Who sees it',
    dtHow: 'How',
    dtMine: 'What I get',

    prinTitle: 'There are lines even in how it earns',
    prinYesH: 'What we do',
    prinY1: 'We aggregate only consented records',
    prinY2: 'Group-level only — no names, no contact details',
    prinY3: 'Small groups stay out, because they can be re-identified',
    prinY4: 'Consent can be withdrawn at any time',
    prinNoH: 'What we never do',
    prinN1: 'Selling data about individuals',
    prinN2: 'Aggregating or sharing without consent',
    prinN3: 'Promising invented revenue figures or fixed sample sizes',
    prinN4: 'Claiming supplement efficacy or treatment effects',
    prinNote: 'Revenue share, pricing and the minimum sample threshold will be fixed before launch. This screen shows the structure of a prototype and promises no specific amount.',
    moneyNote: 'The more records, the clearer the group; the clearer the group, the sharper the question a company wants to ask. That is why collecting the first data matters most.',

    laterKicker: 'TEN YEARS ON',
    laterH2: 'Ten years on, <em>this memo</em>.',
    laterLead: 'A diary becomes a memoir. A medical record becomes a memory. A part-time job becomes a portfolio. That is what one line turns into.',
    u1k: 'Memoir · autobiography',
    u1h: 'The timeline of my life',
    u1p: 'Today’s line becomes a chapter years later. Read it by year, then take it straight into a manuscript. Not remembered — recorded.',
    u1ex: '<b>March 2019</b> first day · <b>Dec 2026</b> today’s line',
    u2k: 'Memory album',
    u2h: 'Pets · family',
    u2p: 'A worry about vet bills, the last three days together, one photo. Records of decisions turn into an album — things that vanish if you don’t keep them.',
    u2ex: '<b>10 years</b> together · <b>32 lines</b>',
    u3k: 'Career · showcase',
    u3h: 'A portfolio of judgement',
    u3p: 'Decisions from part-time jobs and projects pile into four decisions sent instead of three lines of credentials. Not what you know — how you decided.',
    u3ex: '<b>CV</b> 3 lines → <b>decisions</b> 4',
    tlSectionH: 'How the record of someone ahead of you reads',
    tlSectionD: 'Example · 10 years with a Norwegian Forest cat',
    tlAv: 'H',
    tlName: 'Hodu · Norwegian Forest · 10 years',
    tlRole: 'Records of vet bills and treatment choices · 32 lines',
    tlBadge: 'Timeline',
    tlLead: 'What worries me now is something someone has already lived through. What started in year two becomes a timeline for a guardian in year three, and an album ten years on.',
    tlY1: 'Year 2', tlT1: 'The first seizure, choosing an emergency vet',
    tlP1: 'I compared two clinics that could see him at night and chose the one 40 minutes away. The closer one had its ultrasound machine off that night. I put what could be done now ahead of the cost.',
    tlY2: 'Year 4', tlT2: 'Kidney values, switching to a prescription diet',
    tlP2: 'I compared three products two weeks at a time and checked with blood tests. I kept the one he actually ate, not the expensive one, and wrote down the monthly cost as the basis for the next choice.',
    tlY3: 'Year 7', tlT3: 'Palliative care instead of surgery',
    tlP3: 'Three clinics disagreed. Reading the record of a guardian in year twelve, I chose palliative care and wrote the reason down that night. A guardian in year three reads this paragraph most.',
    tlY4: 'Year 10', tlT4: 'The last three days, at home',
    tlP4: 'Between hospital and home, I chose home. The last three days stayed as photos and short lines rather than decision logs, and now they open as Hodu’s album.',
    tlTag1: 'Pets', tlTag2: 'Cost decisions', tlTag3: 'Timeline · 10 years',
    myNoteEmpty: 'An example person and record. As your memos pile up, your own timeline takes this place.',
    laterNote: 'The timeline above is an example for explaining the structure, not a real person or record. Long-running concerns — pets, children, caregiving — pile up as a “timeline”, and the person following behind sees the earlier years first.',

    footProtoB: 'This is a screen prototype.',
    footProto: 'Memos are not sent to a server; they stay in this browser. What Showcase does here is a rule-based imitation; the real service has you confirm every record.',
    ecoSummary: 'Related sites · AIDODO',
    footLinksAria: 'Footer links'
  };

  var VI = {
    skipMain: 'Chuyển đến nội dung',
    navAria: 'Menu',
    navMemo: 'Ghi chú',
    navMoney: 'Tiền từ đâu',
    navLater: 'Sau này',

    memoKicker: 'GHI CHÚ TRƯỚC TIÊN',
    memoH1: 'Tôi chỉ viết ghi chú.<br>Việc phía sau do <em>Showcase</em> lo.',
    memoLead: 'Bạn thấy gì, đã làm gì, vì sao lại làm thế. Một dòng là đủ.<br><b>Càng ghi chính xác, Showcase càng sắp xếp được nhiều.</b>',
    memoLabel: 'Ghi chú hôm nay',
    voiceAria: 'Ghi bằng giọng nói',
    photoAria: 'Đính kèm một ảnh',
    examplesAria: 'Ghi chú mẫu',
    flowAria: 'Dòng chảy',
    memoPh: 'Ví dụ: Sáng nay uống thuốc, hông trái đỡ đau hơn một chút. Chiều kiểm tra lại đặt phòng khách sạn.',
    photoClear: 'Bỏ',
    ex1: 'Sáng nay · thuốc',
    ex2: 'Viện phí mèo rừng Na Uy',
    ex3: 'Quyết định khi làm thêm',
    ex4: 'Suy nghĩ hôm nay',
    goBtn: 'Để Showcase lo',
    memoNote: 'Nội dung bạn nhập không gửi lên máy chủ · chỉ lưu trong trình duyệt này',
    mineTitle: 'Ghi chú của tôi',
    mineClear: 'Xóa tất cả',
    mineEmpty: 'Chưa có gì. Một dòng là đủ.',

    moneyKicker: 'VÌ SAO SINH TIỀN',
    moneyH2: 'Một ghi chú <em>đứng một mình</em> thì không ra tiền.<br>Nhiều ghi chú giống nhau mới khác.',
    moneyLead: 'Ghi chép của một người chỉ là nhật ký. Khi ghi chép của cùng một nhóm chồng lên nhau, chúng thành bằng chứng mà doanh nghiệp sẵn sàng trả tiền. Chúng tôi không bán cá nhân — chúng tôi tạo ra bằng chứng của cả nhóm.',

    flow1t: 'Ghi chú của tôi',
    flow1d: 'Mỗi ngày một dòng · nói, viết hoặc ảnh',
    flow2t: 'Showcase sắp xếp',
    flow2d: 'Thẻ · dòng thời gian · gom theo nhóm',
    flow3t: 'Nơi cần bằng chứng',
    flow3d: 'Doanh nghiệp · người vừa đến đúng điểm đó',

    d1tag: 'Dữ liệu nhóm',
    d1h: 'Thói quen mỗi ngày trở thành<br>thống kê của cả nhóm',
    d1sub: 'Sáng ăn gì, uống thuốc nào — lặp lại đủ lâu thì thành nghiên cứu thị trường.',
    d1what: 'Bữa sáng · thuốc · thực phẩm bổ sung · giấc ngủ · thể trạng',
    d1who: 'Nghiên cứu thử của hãng dược, thực phẩm bổ sung và hàng tiêu dùng',
    d1how: 'Chỉ tổng hợp bản ghi đã đồng ý, không kèm tên → thống kê theo nhóm và khảo sát riêng',
    d1mine: 'Thù lao tham gia + báo cáo thói quen của tôi',
    d1no: 'Bản ghi gốc và thông tin liên hệ của từng người không bao giờ được đưa đi.',

    d2tag: 'Kinh nghiệm đi trước',
    d2h: 'Ghi chép năm thứ 10 chạm tới<br>câu hỏi của năm thứ 2',
    d2sub: 'Điều tôi đang lo bây giờ là việc ai đó đã trải qua từ trước.',
    d2what: 'Viện phí và lựa chọn điều trị cho thú nuôi · nuôi con · chăm sóc người bệnh · chuyển nhà và đổi việc',
    d2who: 'Những người cùng nhóm vừa đến đúng điểm đó',
    d2how: 'Bản ghi nối thành dòng thời gian, mở từ những năm sớm nhất',
    d2mine: 'Kinh nghiệm của tôi thành tài sản — và tôi cũng đọc được ghi chép đi trước',
    d2yes: 'Chỉ những người đã trải qua cùng một chuyện mới được nối với nhau.',

    d3tag: 'Ghi chép quyết định',
    d3h: 'Thay vì bằng cấp,<br>xem cách bạn quyết định',
    d3sub: 'Khi AI biết mọi thứ, điều doanh nghiệp nhìn vào là quá trình.',
    d3what: 'Quyết định trong việc làm thêm, dự án, thực tập (tình huống · quyết định · lý do · kết quả)',
    d3who: 'Doanh nghiệp đang tuyển người',
    d3how: 'Họ xem trước những bản ghi khớp tiêu chí của mình, rồi mời nếu bạn đồng ý',
    d3mine: 'Bạn thành ứng viên đã được nhìn thấy trước buổi phỏng vấn',
    d3yes: 'Việc công khai do bạn bật, theo từng bản ghi.',

    dtWhat: 'Điều gì tích lại',
    dtWho: 'Ai xem',
    dtHow: 'Cách thức',
    dtMine: 'Tôi nhận được gì',

    prinTitle: 'Cách sinh tiền cũng có giới hạn',
    prinYesH: 'Chúng tôi làm thế này',
    prinY1: 'Chỉ tổng hợp những bản ghi đã có đồng ý',
    prinY2: 'Chỉ ở mức nhóm — không tên, không liên hệ',
    prinY3: 'Nhóm quá nhỏ thì không đưa ra, vì có thể bị nhận diện lại',
    prinY4: 'Có thể rút lại đồng ý bất cứ lúc nào',
    prinNoH: 'Chúng tôi không bao giờ làm',
    prinN1: 'Bán dữ liệu về cá nhân',
    prinN2: 'Tổng hợp hoặc chia sẻ khi chưa có đồng ý',
    prinN3: 'Hứa con số doanh thu bịa ra hay cỡ mẫu cố định',
    prinN4: 'Khẳng định hiệu quả thực phẩm bổ sung hay tác dụng chữa bệnh',
    prinNote: 'Cách chia doanh thu, giá và mức mẫu tối thiểu sẽ được chốt trước khi ra mắt. Màn hình này chỉ cho thấy cấu trúc của một bản thử nghiệm và không hứa một con số cụ thể nào.',
    moneyNote: 'Càng nhiều ghi chép, nhóm càng rõ; nhóm càng rõ, câu hỏi doanh nghiệp muốn hỏi càng cụ thể. Vì thế việc thu dữ liệu đầu tiên là quan trọng nhất.',

    laterKicker: 'MƯỜI NĂM SAU',
    laterH2: 'Mười năm sau, <em>ghi chú này</em>.',
    laterLead: 'Nhật ký thành hồi ký. Bệnh án thành ký ức. Việc làm thêm thành hồ sơ năng lực. Một dòng hôm nay sẽ thành như thế.',
    u1k: 'Hồi ký · tự truyện',
    u1h: 'Dòng thời gian của đời tôi',
    u1p: 'Một dòng hôm nay thành một chương sau vài năm. Đọc lại theo từng năm, rồi đưa thẳng vào bản thảo. Không phải nhớ lại — mà là đã ghi lại.',
    u1ex: '<b>Tháng 3/2019</b> ngày đầu đi làm · <b>Tháng 12/2026</b> dòng hôm nay',
    u2k: 'Album ký ức',
    u2h: 'Thú nuôi · gia đình',
    u2p: 'Nỗi lo viện phí, ba ngày cuối bên nhau, một tấm ảnh. Ghi chép của những quyết định thành album — những thứ sẽ mất nếu không giữ lại.',
    u2ex: '<b>10 năm</b> bên nhau · <b>32 dòng</b>',
    u3k: 'Hồ sơ · showcase',
    u3h: 'Hồ sơ của sự phán đoán',
    u3p: 'Quyết định từ việc làm thêm và dự án tích lại thành bốn quyết định gửi đi thay cho ba dòng bằng cấp. Không phải bạn biết gì — mà bạn đã quyết định thế nào.',
    u3ex: '<b>CV</b> 3 dòng → <b>quyết định</b> 4',
    tlSectionH: 'Ghi chép của người đi trước đọc ra như thế này',
    tlSectionD: 'Ví dụ · 10 năm với một chú mèo rừng Na Uy',
    tlAv: 'H',
    tlName: 'Hodu · mèo rừng Na Uy · 10 năm',
    tlRole: 'Ghi chép viện phí và lựa chọn điều trị · 32 dòng',
    tlBadge: 'Dòng thời gian',
    tlLead: 'Điều tôi lo bây giờ là việc ai đó đã sống qua từ trước. Chuyện bắt đầu từ năm thứ hai thành dòng thời gian cho người nuôi năm thứ ba, và thành album sau mười năm.',
    tlY1: 'Năm 2', tlT1: 'Cơn co giật đầu tiên, chọn bệnh viện cấp cứu',
    tlP1: 'Tôi so hai phòng khám có thể khám ban đêm và chọn nơi cách 40 phút. Nơi gần hơn tắt máy siêu âm đêm đó. Tôi đặt việc có thể làm ngay lên trước chi phí.',
    tlY2: 'Năm 4', tlT2: 'Chỉ số thận, chuyển sang thức ăn theo toa',
    tlP2: 'Tôi so ba sản phẩm, mỗi loại hai tuần, và kiểm tra bằng xét nghiệm máu. Tôi giữ loại mèo thực sự ăn, không phải loại đắt, và ghi lại chi phí mỗi tháng làm căn cứ cho lần chọn sau.',
    tlY3: 'Năm 7', tlT3: 'Chăm sóc giảm nhẹ thay vì phẫu thuật',
    tlP3: 'Ba phòng khám không thống nhất. Đọc ghi chép của một người nuôi ở năm thứ mười hai, tôi chọn chăm sóc giảm nhẹ và ghi lý do ngay đêm đó. Người nuôi ở năm thứ ba đọc đoạn này nhiều nhất.',
    tlY4: 'Năm 10', tlT4: 'Ba ngày cuối, ở nhà',
    tlP4: 'Giữa bệnh viện và ở nhà, tôi chọn ở nhà. Ba ngày cuối ở lại dưới dạng ảnh và những dòng ngắn chứ không phải nhật ký quyết định, và giờ mở ra thành album của Hodu.',
    tlTag1: 'Thú nuôi', tlTag2: 'Quyết định chi phí', tlTag3: 'Dòng thời gian · 10 năm',
    myNoteEmpty: 'Một nhân vật và ghi chép ví dụ. Khi ghi chú của bạn nhiều lên, dòng thời gian của bạn sẽ nằm ở chỗ này.',
    laterNote: 'Dòng thời gian trên là ví dụ để giải thích cấu trúc, không phải người hay dữ liệu thật. Những nỗi lo kéo dài nhiều năm — thú nuôi, con nhỏ, chăm sóc người bệnh — tích lại thành “dòng thời gian”, và người đi sau đọc được từ những năm trước.',

    footProtoB: 'Đây là bản thử nghiệm giao diện.',
    footProto: 'Ghi chú không được gửi lên máy chủ; chúng chỉ ở trong trình duyệt này. Việc Showcase làm ở đây là mô phỏng dựa trên quy tắc; dịch vụ thật để bạn xác nhận từng bản ghi.',
    ecoSummary: 'Các trang liên quan · AIDODO',
    footLinksAria: 'Liên kết chân trang'
  };

  var JA = {
    skipMain: '本文へスキップ',
    navAria: 'メニュー',
    navMemo: 'メモする',
    navMoney: '収益のしくみ',
    navLater: '10年後',

    memoKicker: 'メモが先',
    memoH1: '私はメモをするだけ。<br>後ろで働くのは<em>ショーケース</em>',
    memoLead: '見たこと、したこと、なぜそうしたか。一行で十分です。<br><b>正確に書くほど、ショーケースは多くを整理します。</b>',
    memoLabel: '今日のメモ',
    voiceAria: '音声で書く',
    photoAria: '写真を1枚添える',
    examplesAria: 'メモの例',
    flowAria: '流れ',
    memoPh: '例：朝に薬を飲んで、左のお尻の痛みが少しやわらいだ。ホテルの予約確認は午後に。',
    photoClear: '外す',
    ex1: '今朝・薬',
    ex2: 'ノルウェージャンの病院代',
    ex3: 'バイト中の判断',
    ex4: '今日の考え',
    goBtn: 'ショーケースに残す',
    memoNote: '入力した内容はサーバーに送信されません · このブラウザにだけ保存されます',
    mineTitle: '私のメモ',
    mineClear: '全部消す',
    mineEmpty: 'まだありません。一行で十分です。',

    moneyKicker: 'なぜ収益になるのか',
    moneyH2: 'メモは<em>ひとつでは</em>お金になりません。<br>同じメモが集まると変わります。',
    moneyLead: '一人の記録はただの日記です。同じ集団の記録が積み重なると、企業がお金を払う根拠になります。個人を売るのではなく、集団の根拠をつくります。',

    flow1t: '私のメモ',
    flow1d: '1日1行 · 音声、文字、写真で',
    flow2t: 'ショーケースが整理',
    flow2d: 'タグ · 時間軸 · 同じ集団にまとめる',
    flow3t: '根拠が要る場所',
    flow3d: '企業 · ちょうどその地点に立った人',

    d1tag: '集団データ',
    d1h: '毎日のルーティンが<br>集団の統計になります',
    d1sub: '朝に何を食べ、どの薬を飲むか——それが繰り返されると市場調査になります。',
    d1what: '朝食 · 服薬 · サプリ · 睡眠 · 体調',
    d1who: '製薬・健康食品・生活用品企業の試験的なリサーチ',
    d1how: '同意した記録だけを名前なしで集計 → 集団ごとの統計と個別アンケート',
    d1mine: '参加報酬 + 自分のルーティンレポート',
    d1no: '個人ごとの原本と連絡先は渡しません。',

    d2tag: '先に経験した人',
    d2h: '10年目の記録が<br>2年目の問いに届きます',
    d2sub: 'いま私が悩んでいることは、誰かが以前に経験したことです。',
    d2what: 'ペットの病院代と治療の選択 · 子育て · 介護 · 引っ越しと転職',
    d2who: 'ちょうどその地点に立った同じ集団の人',
    d2how: '時間軸でつないだ記録を、先の年から読む',
    d2mine: '自分の経験が資産になり、私も先の記録を読めます',
    d2yes: '同じ悩みを経験した人どうしだけがつながります。',

    d3tag: '判断の記録',
    d3h: 'スペックではなく<br>決め方を見ます',
    d3sub: 'AIが知識を持つ時代に、企業が見るのはプロセスです。',
    d3what: 'バイト・プロジェクト・インターンでの決定（状況・決定・理由・結果）',
    d3who: '人を採る企業',
    d3how: '組織の判断基準に合う記録を先に見て、本人が同意すれば採用の提案',
    d3mine: '面接の前にすでに見てもらった応募者になれます',
    d3yes: '公開は記録ごとに本人がスイッチを入れます。',

    dtWhat: '何が積み上がるか',
    dtWho: '誰が見るか',
    dtHow: 'どうやって',
    dtMine: '私に何が',

    prinTitle: 'お金になる仕組みにも線があります',
    prinYesH: 'こうします',
    prinY1: '同意した記録だけを集計します',
    prinY2: '名前・連絡先なしの集団単位だけで渡します',
    prinY3: '小さな集団は再識別の恐れがあるので外に出しません',
    prinY4: '同意はいつでも外せます',
    prinNoH: 'こうはしません',
    prinN1: '個人を売るデータ販売',
    prinN2: '同意のない集計と提供',
    prinN3: '架空の収益額・確定した標本数の約束',
    prinN4: '健康食品の効能・治療効果の主張',
    prinNote: '収益の配分方法と価格、最小標本の基準は正式リリース前に確定します。この画面は構造を示すプロトタイプで、特定の金額を約束するものではありません。',
    moneyNote: '記録が増えるほど集団が鮮明になり、集団が鮮明なほど企業が聞きたい問いも具体的になります。だから最初にデータを集めることが最も重要です。',

    laterKicker: '10年後',
    laterH2: '10年後、<em>このメモは</em>。',
    laterLead: '日記だったものが回想録になり、病院の記録が思い出になり、バイトの記録が履歴書になります。今日の一行がそう変わります。',
    u1k: '回想録 · 自伝',
    u1h: '私の人生の時間軸',
    u1p: '今日の一行が数年後に一章になります。年ごとに読み返し、そのまま原稿に移します。記憶ではなく記録で書いた自伝です。',
    u1ex: '<b>2019年3月</b> 初出勤 · <b>2026年12月</b> 今日の一行',
    u2k: '思い出のアルバム',
    u2h: 'ペット · 家族',
    u2p: '病院代の悩み、いっしょに過ごした最後の3日、写真1枚。判断の記録があるときアルバムになります。残さなければ消えていくものです。',
    u2ex: '<b>10年</b> いっしょに生きた時間 · <b>32行</b>',
    u3k: '履歴 · ショーケース',
    u3h: '判断のポートフォリオ',
    u3p: 'バイトやプロジェクトでの決定が積み重なると、応募のときにスペック3行の代わりに決定4件を送ります。何を知っているかではなく、どう決めたかで。',
    u3ex: '<b>履歴書</b> 3行 → <b>決定</b> 4件',
    tlSectionH: '先に経験した人の記録はこう見えます',
    tlSectionD: '例 · ノルウェージャン「ホドゥ」との10年',
    tlAv: 'ホ',
    tlName: 'ホドゥ · ノルウェージャン · 10年',
    tlRole: '病院代と治療選択の記録 · 32行',
    tlBadge: '時間軸',
    tlLead: 'いま私の悩みは、誰かが以前にやってきたことです。2年目に始まった記録は、いま3年目の保護者にタイムラインになり、10年後にはその飼い主に残るアルバムになります。',
    tlY1: '2年目', tlT1: '最初の発作、救急病院を選ぶ',
    tlP1: '夜間に診られる2軒を比べ、40分の距離を選びました。近いほうはその夜エコーが止まっていました。費用より、いまできる処置を先に見ました。',
    tlY2: '4年目', tlT2: '腎臓の数値、処方食への切り替え',
    tlP2: '3つの製品を2週間ずつ比べ、血液検査で確かめました。高いものではなく実際に食べるものを残し、月の費用を書き留めて次の選択の基準にしました。',
    tlY3: '7年目', tlT3: '手術ではなく緩和ケア',
    tlP3: '3軒の病院で意見が分かれました。12年目の先輩の記録を読んで手術ではなく緩和ケアを選び、その理由をその夜に書きました。いま3年目の保護者がこの段落をいちばんよく読みます。',
    tlY4: '10年目', tlT4: '最後の3日、家で',
    tlP4: '入院と在宅のあいだで在宅を選びました。最後の3日は判断ログではなく写真と短い言葉で残し、いまはホドゥのアルバムとして開きます。',
    tlTag1: 'ペット', tlTag2: '費用の判断', tlTag3: '時間軸 · 10年',
    myNoteEmpty: '例としての人物と記録です。メモが積み重なると、ここにあなたの時間軸が置かれます。',
    laterNote: '上のタイムラインは構造を説明するための例で、実在の人物や記録ではありません。ペット・子育て・介護のように何年にもわたる悩みは「時間軸」として積み重なり、後を追う人には先の年から見えます。',

    footProtoB: '画面プロトタイプです。',
    footProto: '入力したメモはサーバーに送信されず、このブラウザにだけ保存されます。ここでのショーケースの整理はルールベースの模擬であり、実際のサービスでは記録ごとに本人が確認して確定します。',
    ecoSummary: '関連サイト · AIDODO',
    footLinksAria: 'フッターリンク'
  };

  var ZH = {
    skipMain: '跳到正文',
    navAria: '菜单',
    navMemo: '记一笔',
    navMoney: '钱从哪来',
    navLater: '十年后',

    memoKicker: '先记录',
    memoH1: '我只写备忘。<br>在后面干活的是 <em>Showcase</em>',
    memoLead: '看到什么、做了什么、为什么这样做。一行就够。<br><b>写得越准确，Showcase 整理得越多。</b>',
    memoLabel: '今天的备忘',
    voiceAria: '用语音记录',
    photoAria: '附上一张照片',
    examplesAria: '示例备忘',
    flowAria: '流程',
    memoPh: '例如：早上吃了药，左边胯部没那么疼了。下午要确认酒店预订。',
    photoClear: '移除',
    ex1: '今早·吃药',
    ex2: '挪威森林猫的医药费',
    ex3: '打工时的一个决定',
    ex4: '今天的想法',
    goBtn: '交给 Showcase',
    memoNote: '输入的内容不会发送到服务器 · 只保存在这个浏览器里',
    mineTitle: '我的备忘',
    mineClear: '全部清除',
    mineEmpty: '还没有。一行就够。',

    moneyKicker: '为什么能变现',
    moneyH2: '一条备忘<em>单独</em>不会赚钱。<br>相同的备忘聚在一起就不一样了。',
    moneyLead: '一个人的记录只是日记。同一群人的记录堆起来，就成了企业愿意付钱的证据。我们卖的不是个人，而是做出群体的证据。',

    flow1t: '我的备忘',
    flow1d: '每天一行 · 说、写、拍照',
    flow2t: 'Showcase 整理',
    flow2d: '标签 · 时间轴 · 归到同一群体',
    flow3t: '需要证据的地方',
    flow3d: '企业 · 刚走到这一步的人',

    d1tag: '群体数据',
    d1h: '每天的日常<br>变成群体的统计',
    d1sub: '早上吃什么、吃哪种药——重复久了就是市场调研。',
    d1what: '早餐 · 用药 · 保健品 · 睡眠 · 状态',
    d1who: '药企、保健品、生活用品企业的试调研',
    d1how: '只汇总同意的记录、不带姓名 → 分群体统计与定向问卷',
    d1mine: '参与奖励 + 我的日常报告',
    d1no: '个人的原始记录和联系方式绝不外传。',

    d2tag: '先行经验',
    d2h: '第 10 年的记录<br>能回答第 2 年的问题',
    d2sub: '我现在担心的事，正是别人早就经历过的。',
    d2what: '宠物的医药费和治疗选择 · 育儿 · 照护 · 搬家与换工作',
    d2who: '刚走到这一步的同一群体的人',
    d2how: '按时间轴串起来的记录，从最早的年份读起',
    d2mine: '我的经验变成资产——我也能读到前面的记录',
    d2yes: '只有经历过同一件事的人才会被连在一起。',

    d3tag: '决策记录',
    d3h: '不看履历<br>看你怎么决定',
    d3sub: 'AI 什么都懂的时代，企业看的是过程。',
    d3what: '打工、项目、实习中的决定（情况 · 决定 · 理由 · 结果）',
    d3who: '正在招人的企业',
    d3how: '先看符合自己判断标准的记录，你同意后再发出邀请',
    d3mine: '你成为面试前就已经被看过的应聘者',
    d3yes: '公开发布由你逐条打开。',

    dtWhat: '积累什么',
    dtWho: '谁来看',
    dtHow: '怎么做',
    dtMine: '我得到什么',

    prinTitle: '赚钱的方式也有边界',
    prinYesH: '我们这样做',
    prinY1: '只汇总同意的记录',
    prinY2: '只到群体层面——不带姓名、不带联系方式',
    prinY3: '太小的群体不对外提供，因为可能被重新识别',
    prinY4: '随时可以撤回同意',
    prinNoH: '我们绝不这样做',
    prinN1: '出售关于个人的数据',
    prinN2: '未经同意就汇总和提供',
    prinN3: '承诺虚构的收入金额或固定样本量',
    prinN4: '宣称保健品功效或治疗作用',
    prinNote: '收益分配方式、价格和最小样本标准会在正式上线前确定。本页面是展示结构的原型，不承诺任何具体金额。',
    moneyNote: '记录越多，群体越清晰；群体越清晰，企业想提的问题也越具体。所以最开始收集数据最重要。',

    laterKicker: '十年后',
    laterH2: '十年后，<em>这条备忘</em>。',
    laterLead: '日记会变成回忆录，看病记录会变回忆，打工记录会变简历。今天的一行就是这样变过来的。',
    u1k: '回忆录 · 自传',
    u1h: '我人生的时间轴',
    u1p: '今天的一行，几年后就是一节。按年份重读，直接放进稿子。不是凭记忆写的自传，而是凭记录。',
    u1ex: '<b>2019 年 3 月</b> 第一天上班 · <b>2026 年 12 月</b> 今天的一行',
    u2k: '回忆相册',
    u2h: '宠物 · 家人',
    u2p: '医药费的纠结、一起度过的最后三天、一张照片。判断的记录会变成相册——不留下来就会消失的东西。',
    u2ex: '<b>10 年</b> 一起生活 · <b>32 行</b> 记录',
    u3k: '履历 · showcase',
    u3h: '判断的作品集',
    u3p: '打工和项目里的决定堆起来，应聘时就不用三行履历，而是寄出四个决定。不是你懂什么，而是你怎么决定。',
    u3ex: '<b>简历</b> 3 行 → <b>决定</b> 4 件',
    tlSectionH: '先行者的记录是这样读的',
    tlSectionD: '示例 · 与挪威森林猫“核桃”的十年',
    tlAv: '核',
    tlName: '核桃 · 挪威森林猫 · 10 年',
    tlRole: '医药费与治疗选择的记录 · 32 行',
    tlBadge: '时间轴',
    tlLead: '我现在担心的事，正是别人早就经历过的。第 2 年开始的记录，对第 3 年的主人是时间轴，十年后成了一本留在他手里的相册。',
    tlY1: '第 2 年', tlT1: '第一次发作，怎么选急诊医院',
    tlP1: '我比较了两家夜里能看诊的医院，选了 40 分钟路程的那家。更近的那家当晚超声机关了。我先看现在能做什么，再看费用。',
    tlY2: '第 4 年', tlT2: '肾脏指标，换成处方粮',
    tlP2: '我每种试两周，比较三款产品，并用血液检查确认。留下的不是贵的，而是它真的会吃的，还把每月花费记下来作为下次的依据。',
    tlY3: '第 7 年', tlT3: '不做手术，选择舒缓治疗',
    tlP3: '三家医院意见不一致。读了第 12 年一位主人的记录，我选择舒缓治疗，当晚就把理由写下来。第 3 年的主人最常读这一段。',
    tlY4: '第 10 年', tlT4: '最后三天，在家里',
    tlP4: '在住院和在家之间，我选了在家。最后三天没有留成判断日志，而是照片和短句，现在打开就是核桃的相册。',
    tlTag1: '宠物', tlTag2: '费用判断', tlTag3: '时间轴 · 10 年',
    myNoteEmpty: '这是示例人物和记录。你的备忘多起来，这里就会放上你的时间轴。',
    laterNote: '上面的时间轴是为了说明结构而设的示例，不是真实人物或记录。宠物、育儿、照护这样跨多年的担心会积成“时间轴”，后来的人从更早的年份开始看到。',

    footProtoB: '这是界面原型。',
    footProto: '输入的备忘不会发送到服务器，只保存在这个浏览器里。这里 Showcase 的整理是基于规则的模拟，真实服务会让你逐条确认。',
    ecoSummary: '相关站点 · AIDODO',
    footLinksAria: '页脚链接'
  };

  var DICT = { en: EN, vi: VI, ja: JA, zh: ZH };

  var DYN = {
    ko: {
      thinking: '쇼케이스가 정리하고 있습니다',
      resultWho: '쇼케이스가 정리한 결과',
      fieldWhat: '있었던 일', fieldDid: '내가 한 것', fieldWhy: '왜 그랬나', fieldNext: '다음에 볼 것',
      doorLabel: '이 기록이 이어지는 곳',
      saved: '쇼케이스에 남겼습니다', deleted: '지웠습니다', cleared: '모두 지웠습니다',
      emptyWarn: '한 줄이면 됩니다. 무엇이든 적어 보세요.',
      voiceUnsupported: '이 브라우저는 음성 인식을 지원하지 않아 예시 문장을 채웠습니다.',
      voiceListening: '듣고 있습니다 · 다시 누르면 멈춥니다',
      voiceNoSpeech: '잘 들리지 않았습니다. 다시 해 보세요.',
      photoName: '사진 1장', photoDemo: '1장 (데모 · 업로드되지 않음)',
      mineCount: '{n}개 · {date}부터',
      clearConfirm: '이 브라우저에 저장된 메모를 모두 지울까요?',
      myNote: '지금까지 {n}줄 · 첫 줄 {date}',
      myNoteEmpty: '예시 인물과 기록입니다. 내 메모가 쌓이면 이 자리에 내 시간축이 놓입니다.',
      delMemo: '이 메모 지우기',
      periods: { morning: '아침', afternoon: '낮', evening: '저녁', night: '밤' },
      cats: {
        health: '생활 · 건강', pet: '반려동물', work: '일 · 판단', family: '가족',
        money: '돈 · 생활', travel: '일정 · 이동', thought: '생각 · 감정', daily: '일상 · 기록'
      },
      tags: {
        meds: '#복약', clinic: '#병원', sleep: '#수면', morning: '#아침', cat: '#반려묘',
        dog: '#반려견', cost: '#비용', parttime: '#알바', customer: '#고객', team: '#협업',
        decision: '#판단', family: '#가족', money: '#돈', schedule: '#일정', thought: '#생각',
        health: '#건강', pet: '#반려동물', work: '#일', travel: '#이동', daily: '#기록'
      },
      doors: {
        d1: '무리 데이터 · 시장조사',
        d2: '먼저 겪은 사람의 기록',
        d3: '판단 기록 · 우선 채용',
        later: '내 삶의 시간축'
      },
      resultNote: '태그와 분류는 적은 문장에서 뽑은 규칙 기반 데모입니다. 실제 서비스에서는 기록마다 본인이 확인해 확정합니다.',
      timelineAxis: '시간축'
    },
    en: {
      thinking: 'Showcase is organising',
      resultWho: 'What Showcase made of it',
      fieldWhat: 'What happened', fieldDid: 'What I did', fieldWhy: 'Why', fieldNext: 'Next',
      doorLabel: 'Where this record goes',
      saved: 'Saved to Showcase', deleted: 'Deleted', cleared: 'All cleared',
      emptyWarn: 'One line is enough. Type anything.',
      voiceUnsupported: 'This browser has no speech recognition, so an example sentence was filled in.',
      voiceListening: 'Listening · tap again to stop',
      voiceNoSpeech: 'I didn’t catch that. Try again.',
      photoName: '1 photo', photoDemo: '1 (demo · not uploaded)',
      mineCount: '{n} memos · since {date}',
      clearConfirm: 'Delete every memo saved in this browser?',
      myNote: '{n} lines so far · first on {date}',
      myNoteEmpty: 'An example person and record. As your memos pile up, your own timeline takes this place.',
      delMemo: 'Delete this memo',
      periods: { morning: 'morning', afternoon: 'afternoon', evening: 'evening', night: 'night' },
      cats: {
        health: 'Daily · health', pet: 'Pets', work: 'Work · decisions', family: 'Family',
        money: 'Money · life', travel: 'Plans · places', thought: 'Thoughts', daily: 'Daily note'
      },
      tags: {
        meds: '#meds', clinic: '#clinic', sleep: '#sleep', morning: '#morning', cat: '#cat',
        dog: '#dog', cost: '#cost', parttime: '#parttime', customer: '#customer', team: '#team',
        decision: '#decision', family: '#family', money: '#money', schedule: '#schedule', thought: '#thought',
        health: '#health', pet: '#pets', work: '#work', travel: '#places', daily: '#note'
      },
      doors: {
        d1: 'Group data · market research',
        d2: 'Someone who has been there',
        d3: 'Decision record · hiring',
        later: 'My life timeline'
      },
      resultNote: 'Tags and categories are a rule-based demo drawn from your sentence. In the real service you confirm every record yourself.',
      timelineAxis: 'Timeline'
    },
    vi: {
      thinking: 'Showcase đang sắp xếp',
      resultWho: 'Showcase đã sắp xếp',
      fieldWhat: 'Đã xảy ra', fieldDid: 'Tôi đã làm', fieldWhy: 'Vì sao', fieldNext: 'Xem tiếp',
      doorLabel: 'Ghi chép này đi về đâu',
      saved: 'Đã lưu vào Showcase', deleted: 'Đã xóa', cleared: 'Đã xóa tất cả',
      emptyWarn: 'Một dòng là đủ. Bạn cứ viết gì đó.',
      voiceUnsupported: 'Trình duyệt này không nhận giọng nói, nên đã điền câu mẫu.',
      voiceListening: 'Đang nghe · nhấn lại để dừng',
      voiceNoSpeech: 'Không nghe rõ. Bạn thử lại nhé.',
      photoName: '1 ảnh', photoDemo: '1 ảnh (bản thử · không tải lên)',
      mineCount: '{n} ghi chú · từ {date}',
      clearConfirm: 'Xóa mọi ghi chú đã lưu trong trình duyệt này?',
      myNote: '{n} dòng đến nay · dòng đầu {date}',
      myNoteEmpty: 'Một nhân vật và ghi chép ví dụ. Khi ghi chú của bạn nhiều lên, dòng thời gian của bạn sẽ nằm ở chỗ này.',
      delMemo: 'Xóa ghi chú này',
      periods: { morning: 'sáng', afternoon: 'chiều', evening: 'tối', night: 'đêm' },
      cats: {
        health: 'Đời sống · sức khỏe', pet: 'Thú nuôi', work: 'Việc · quyết định', family: 'Gia đình',
        money: 'Tiền · đời sống', travel: 'Lịch · di chuyển', thought: 'Suy nghĩ', daily: 'Ghi chép ngày'
      },
      tags: {
        meds: '#thuốc', clinic: '#bệnh_viện', sleep: '#giấc_ngủ', morning: '#sáng', cat: '#mèo',
        dog: '#chó', cost: '#chi_phí', parttime: '#làm_thêm', customer: '#khách_hàng', team: '#nhóm',
        decision: '#quyết_định', family: '#gia_đình', money: '#tiền', schedule: '#lịch', thought: '#suy_nghĩ',
        health: '#sức_khỏe', pet: '#thú_nuôi', work: '#công_việc', travel: '#di_chuyển', daily: '#ghi_chép'
      },
      doors: {
        d1: 'Dữ liệu nhóm · nghiên cứu thị trường',
        d2: 'Ghi chép của người đi trước',
        d3: 'Ghi chép quyết định · tuyển ưu tiên',
        later: 'Dòng thời gian của đời tôi'
      },
      resultNote: 'Thẻ và phân loại là bản demo theo quy tắc, rút ra từ câu bạn viết. Trong dịch vụ thật, mỗi bản ghi đều do bạn xác nhận.',
      timelineAxis: 'Dòng thời gian'
    },
    ja: {
      thinking: 'ショーケースが整理しています',
      resultWho: 'ショーケースが整理した結果',
      fieldWhat: 'あったこと', fieldDid: '私がしたこと', fieldWhy: 'なぜそうしたか', fieldNext: '次に見ること',
      doorLabel: 'この記録がつながる先',
      saved: 'ショーケースに残しました', deleted: '削除しました', cleared: 'すべて削除しました',
      emptyWarn: '一行で十分です。何でも書いてみてください。',
      voiceUnsupported: 'このブラウザは音声認識に対応していないため、例文を入れました。',
      voiceListening: '聞いています · もう一度押すと止まります',
      voiceNoSpeech: 'うまく聞き取れませんでした。もう一度お試しください。',
      photoName: '写真1枚', photoDemo: '1枚（デモ · アップロードされません）',
      mineCount: '{n}件 · {date}から',
      clearConfirm: 'このブラウザに保存されたメモをすべて削除しますか？',
      myNote: 'これまで{n}行 · 最初の行 {date}',
      myNoteEmpty: '例としての人物と記録です。メモが積み重なると、ここにあなたの時間軸が置かれます。',
      delMemo: 'このメモを削除',
      periods: { morning: '朝', afternoon: '昼', evening: '夕方', night: '夜' },
      cats: {
        health: '生活 · 健康', pet: 'ペット', work: '仕事 · 判断', family: '家族',
        money: 'お金 · 生活', travel: '予定 · 移動', thought: '考え · 気持ち', daily: '日常 · 記録'
      },
      tags: {
        meds: '#服薬', clinic: '#病院', sleep: '#睡眠', morning: '#朝', cat: '#猫',
        dog: '#犬', cost: '#費用', parttime: '#バイト', customer: '#お客', team: '#チーム',
        decision: '#判断', family: '#家族', money: '#お金', schedule: '#予定', thought: '#考え',
        health: '#健康', pet: '#ペット', work: '#仕事', travel: '#移動', daily: '#記録'
      },
      doors: {
        d1: '集団データ · 市場調査',
        d2: '先に経験した人の記録',
        d3: '判断の記録 · 優先採用',
        later: '私の人生の時間軸'
      },
      resultNote: 'タグと分類は書いた文から取り出したルールベースのデモです。実際のサービスでは記録ごとに本人が確認して確定します。',
      timelineAxis: '時間軸'
    },
    zh: {
      thinking: 'Showcase 正在整理',
      resultWho: 'Showcase 整理的结果',
      fieldWhat: '发生了什么', fieldDid: '我做了什么', fieldWhy: '为什么', fieldNext: '接下来',
      doorLabel: '这条记录通向',
      saved: '已交给 Showcase', deleted: '已删除', cleared: '已全部清除',
      emptyWarn: '一行就够。写点什么吧。',
      voiceUnsupported: '这个浏览器不支持语音识别，已填入示例句子。',
      voiceListening: '正在听 · 再按一次停止',
      voiceNoSpeech: '没听清，请再试一次。',
      photoName: '1 张照片', photoDemo: '1 张（演示 · 不会上传）',
      mineCount: '{n} 条 · 自 {date}',
      clearConfirm: '清除这个浏览器里保存的所有备忘？',
      myNote: '至今 {n} 行 · 第一行 {date}',
      myNoteEmpty: '这是示例人物和记录。你的备忘多起来，这里就会放上你的时间轴。',
      delMemo: '删除这条备忘',
      periods: { morning: '早上', afternoon: '下午', evening: '傍晚', night: '夜里' },
      cats: {
        health: '生活 · 健康', pet: '宠物', work: '工作 · 判断', family: '家人',
        money: '钱 · 生活', travel: '日程 · 出行', thought: '想法 · 心情', daily: '日常 · 记录'
      },
      tags: {
        meds: '#吃药', clinic: '#医院', sleep: '#睡眠', morning: '#早上', cat: '#猫',
        dog: '#狗', cost: '#费用', parttime: '#打工', customer: '#顾客', team: '#团队',
        decision: '#决定', family: '#家人', money: '#钱', schedule: '#日程', thought: '#想法',
        health: '#健康', pet: '#宠物', work: '#工作', travel: '#出行', daily: '#记录'
      },
      doors: {
        d1: '群体数据 · 市场调研',
        d2: '先行者的记录',
        d3: '决策记录 · 优先招聘',
        later: '我人生的时间轴'
      },
      resultNote: '标签和分类是从你写的话里按规则抽出的演示。真实服务里，每条记录都由本人确认。',
      timelineAxis: '时间轴'
    }
  };

  var LANGS = ['ko', 'en', 'vi', 'ja', 'zh'];
  var HTML_LANG = { ko: 'ko', en: 'en', vi: 'vi', ja: 'ja', zh: 'zh-CN' };
  var LOCALE = { ko: 'ko_KR', en: 'en_US', vi: 'vi_VN', ja: 'ja_JP', zh: 'zh_CN' };

  var TITLE = {
    ko: 'SHOWCASE · AIDODO — 나는 메모만 한다. 뒤에서 일하는 건 쇼케이스가 한다.',
    en: 'SHOWCASE · AIDODO — I only write the memo. Showcase works behind it.',
    vi: 'SHOWCASE · AIDODO — Tôi chỉ viết ghi chú. Showcase lo phần phía sau.',
    ja: 'SHOWCASE · AIDODO — 私はメモをするだけ。後ろで働くのはショーケース。',
    zh: 'SHOWCASE · AIDODO — 我只写备忘，后面的事交给 Showcase。'
  };

  var DESC = {
    ko: '한 줄이면 됩니다. 쇼케이스가 태그와 시간축으로 정리하고, 같은 기록이 모이면 기업의 시장조사·우선 채용·먼저 겪은 사람의 경험으로 이어집니다.',
    en: 'One line is enough. Showcase organises it into tags and a timeline, and when records gather they become market research, priority hiring and the experience of someone who has been there.',
    vi: 'Một dòng là đủ. Showcase sắp xếp thành thẻ và dòng thời gian, và khi nhiều ghi chép cùng nhóm tụ lại, chúng thành nghiên cứu thị trường, tuyển dụng ưu tiên và kinh nghiệm của người đi trước.',
    ja: '一行で十分です。ショーケースがタグと時間軸で整理し、同じ記録が集まれば企業の市場調査・優先採用・先に経験した人の経験につながります。',
    zh: '一行就够。Showcase 会整理成标签和时间轴；同类的记录聚在一起，就成为企业的市场调研、优先招聘和先行者的经验。'
  };

  var nodes, lang = 'ko';

  function cacheKo() {
    nodes = Array.prototype.slice.call(document.querySelectorAll('[data-i18n]'));
    nodes.forEach(function (el) {
      if (el.dataset.ko === undefined) el.dataset.ko = el.innerHTML;
    });
  }

  function t(key, vars) {
    var pack = DYN[lang] || DYN.ko;
    var v = pack[key];
    if (v === undefined) v = DYN.ko[key];
    if (v === undefined) return key;
    if (vars) {
      Object.keys(vars).forEach(function (k) {
        v = String(v).replace(new RegExp('\\{' + k + '\\}', 'g'), vars[k]);
      });
    }
    return v;
  }

  function pick(dict, key, fallback) {
    return (dict && dict[key] !== undefined) ? dict[key] : fallback;
  }

  function setMeta(sel, value) {
    if (!value) return;
    var el = document.querySelector(sel);
    if (el) el.setAttribute('content', value);
  }

  function apply(l) {
    lang = LANGS.indexOf(l) > -1 ? l : 'ko';
    var dict = DICT[lang];
    document.documentElement.lang = HTML_LANG[lang];
    document.documentElement.setAttribute('data-lang', lang);

    nodes.forEach(function (el) {
      var key = el.dataset.i18n;
      var val = pick(dict, key, el.dataset.ko);
      if (val !== undefined && el.innerHTML !== val) el.innerHTML = val;
      var ph = el.dataset.i18nPh;
      if (ph) {
        var pv = pick(dict, ph, el.dataset.koPh);
        if (pv !== undefined) el.setAttribute('placeholder', pv);
      }
    });
    document.querySelectorAll('[data-i18n-aria]').forEach(function (el) {
      var k = el.dataset.i18nAria;
      if (el.dataset.koAria === undefined) el.dataset.koAria = el.getAttribute('aria-label') || '';
      el.setAttribute('aria-label', pick(dict, k, el.dataset.koAria));
    });
    document.querySelectorAll('[data-i18n-title]').forEach(function (el) {
      var k = el.dataset.i18nTitle;
      if (el.dataset.koTitle === undefined) el.dataset.koTitle = el.getAttribute('title') || '';
      el.setAttribute('title', pick(dict, k, el.dataset.koTitle));
    });
    document.querySelectorAll('[data-i18n-ph]').forEach(function (el) {
      var ph = el.dataset.i18nPh;
      if (el.dataset.koPh === undefined) el.dataset.koPh = el.getAttribute('placeholder') || '';
      el.setAttribute('placeholder', pick(dict, ph, el.dataset.koPh));
    });

    document.title = TITLE[lang] || TITLE.ko;
    setMeta('meta[name="description"]', DESC[lang]);
    setMeta('meta[property="og:title"]', TITLE[lang]);
    setMeta('meta[property="og:description"]', DESC[lang]);
    setMeta('meta[property="og:locale"]', LOCALE[lang]);
    setMeta('meta[name="twitter:title"]', TITLE[lang]);
    setMeta('meta[name="twitter:description"]', DESC[lang]);

    document.querySelectorAll('.lang-btn').forEach(function (b) {
      var on = b.dataset.lang === lang;
      b.classList.toggle('is-on', on);
      b.setAttribute('aria-pressed', on ? 'true' : 'false');
      b.setAttribute('lang', HTML_LANG[b.dataset.lang] || b.dataset.lang);
    });
    try { localStorage.setItem('showcase.lang', lang); } catch (e) {}
    document.dispatchEvent(new CustomEvent('showcase:lang', { detail: { lang: lang } }));
  }

  function init() {
    cacheKo();
    var q = new URLSearchParams(location.search).get('lang');
    var saved = null;
    try { saved = localStorage.getItem('showcase.lang'); } catch (e) {}
    /* a ?lang= we do not serve is ignored, so it cannot reset the reader's choice */
    var start = (q && LANGS.indexOf(String(q).toLowerCase()) > -1) ? String(q).toLowerCase() : null;
    if (!start) start = (saved && LANGS.indexOf(saved) > -1) ? saved : 'ko';
    apply(start);
    document.querySelectorAll('.lang-btn').forEach(function (b) {
      b.addEventListener('click', function () { apply(b.dataset.lang); });
    });
  }

  window.I18N = { t: t, apply: apply, langs: LANGS, get lang() { return lang; } };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
