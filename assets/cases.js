/* SHOWCASE · AIDODO — 공개 판단 사례 6건 (예시 · 큐레이션)
   실제 사용자 기록이 아니다. 판단의 구조(상황·내 기준·포기한 것·고른 선택·이유·추천 대상)를
   첫 방문자가 로그인이나 입력 없이 바로 읽도록 만든 예시다.
   카드의 「내 상황으로 비교해 보기」는 각 사례의 memo 문장을 메모창에 그대로 옮긴다.
   사용자 수·조회수 같은 수치는 여기에도 화면에도 두지 않는다. */
(function () {
  'use strict';

  var KO = [
    {
      id: 'cafe',
      cat: 'startup',
      title: '권리금 3,000만 원, 2호점을 낼까',
      situation: '동네 카페 3년 차입니다. 15평에 하루 70잔, 혼자 서고 있습니다. 200m 떨어진 자리에 12평 점포가 권리금 3,000만 원에 나왔고, 집주인은 이번 주까지 답을 달라고 합니다.',
      criteria: '① 통장에 6개월치 생활비를 남긴다 ② 단골과 한 약속을 지킨다 ③ 혼자 감당할 수 있는 크기까지만 늘린다',
      gaveup: '2호점 첫해 이익(권리금·인테리어 5,000만 원), 올해 장비 교체, 저녁 피크의 새 손님.',
      choice: '2호점은 접고, 지금 가게에 오후 4시간 일할 사람을 한 명 더 쓰기로 했습니다.',
      reason: '5,000만 원을 쓰면 6개월 버퍼가 1,000만 원 아래로 떨어집니다. 새 매장 매출이 지금의 70%만 나오면 버틸 시간이 없습니다. 사람을 쓰는 쪽은 월 90만 원으로 같은 시간에 더 많은 손님을 볼 수 있고, 원래 가게 매출이 먼저 늘었습니다.',
      forWhom: '첫 매장은 자리 잡았지만 아직 대표가 매장에 묶여 있는 1인 사업자',
      memo: '동네 카페를 3년 했는데, 200m 옆에 권리금 3,000만 원짜리 12평 점포가 나왔다. 2호점을 내면 5,000만 원이 들어가 6개월 버퍼가 1,000만 원 밑으로 떨어지고, 새 매출은 지금의 70% 정도로 본다. 대신 사람을 한 명 더 쓰는 선택지도 있다. 나는 어떻게 해야 할까?'
    },
    {
      id: 'gimbap',
      cat: 'startup',
      title: '배달앱 수수료 22%, 계속 쓸까',
      situation: '김밥집을 4년 했습니다. 하루 매출 45만 원 중 배달이 18만 원입니다. 다음 달부터 배달앱 수수료가 19%에서 22%로 오른다는 안내를 받았습니다.',
      criteria: '① 매장에 직접 오는 손님을 남긴다 ② 재료비를 건드리지 않는다 ③ 하루 6시간 일하는 경계를 지킨다',
      gaveup: '배달에서 나오던 하루 4만 원 남짓의 이익과 저녁 피크의 추가 주문.',
      choice: '앱은 유지하되 배달 메뉴를 3개로 줄이고, 매장 손님에게만 반찬 리필과 단골 쿠폰을 붙였습니다.',
      reason: '수수료를 낮추긴 어렵지만, 단가가 높은 메뉴만 배달에 남기면 2%p를 메뉴 구성으로 상쇄할 수 있습니다. 배달 매출은 하루 4만 원 줄었지만 6시간 경계가 지켜졌고, 매장 매출이 그만큼 올라 총매출은 거의 같았습니다.',
      forWhom: '배달 비중이 30%를 넘는 소규모 음식점 사장',
      memo: '김밥집을 4년 했는데 다음 달부터 배달앱 수수료가 19%에서 22%로 오른다. 하루 매출 45만 원 중 배달이 18만 원이다. 배달 메뉴를 줄이고 매장 손님을 늘리는 쪽으로 갈지, 수수료를 감수하고 배달을 유지할지 모르겠다.'
    },
    {
      id: 'offer',
      cat: 'career',
      title: '연봉 15% 더 주는 곳으로 갈까',
      situation: '6년 다닌 회사에서 팀장입니다. 경쟁사에서 연봉 15% 인상, 직책은 같은 팀장으로 제안이 왔습니다. 회신 기한은 금요일입니다.',
      criteria: '① 저녁 7시에 아이와 밥을 먹는다 ② 내가 만든 서비스를 끝까지 본다 ③ 실수해도 다시 기회가 오는 팀에 있다',
      gaveup: '연 650만 원 인상분과 “시니어” 타이틀.',
      choice: '사내에서 새 프로젝트 리드 자리를 요구했고, 연봉은 7% 인상으로 마무리했습니다.',
      reason: '제안받은 팀은 주 4일 출근에 야근이 잦다고 면접에서 만난 세 명 중 두 명이 말했습니다. 650만 원은 아이와 저녁을 먹는 시간, 내가 만든 서비스를 마무리하는 시간보다 크지 않다고 봤습니다.',
      forWhom: '이직 제안을 받았지만 아이·건강·진행 중인 일 중 하나가 걸리는 30~40대',
      memo: '6년 다닌 회사에서 팀장을 하고 있는데 경쟁사에서 연봉 15% 인상, 같은 팀장 직책으로 제안이 왔다. 금요일까지 답해야 한다. 지금 팀에서는 새 프로젝트 리드를 맡을 수 있고 연봉은 7% 오를 예정이다. 아이와 저녁을 먹는 시간이 걸린다.'
    },
    {
      id: 'royalty',
      cat: 'contract',
      title: '원고료 300만 원과 인세 8%, 어느 쪽',
      situation: '출판사에서 책을 내자고 합니다. A안은 원고료 300만 원을 먼저 받는 것, B안은 원고료 없이 정가의 8%를 인세로 받는 것입니다. 초판 3,000부, 정가 1만 5,000원입니다.',
      criteria: '① 책이 오래 팔리게 만든다 ② 내가 통제 못 하는 숫자를 약속하지 않는다 ③ 다음 책 쓸 시간을 남긴다',
      gaveup: '계약금으로 쓸 현금 300만 원과, 원고료를 받으면 붙는 마케팅 지원.',
      choice: 'B안에 “2쇄부터 인세 10%”, “전자책은 별도 25%”를 붙여 계약했습니다.',
      reason: '3,000부 × 1만 5,000원 × 8%는 약 360만 원이라 초판만 팔려도 A안과 비슷합니다. 인세는 팔릴 때마다 들어오니 다음 책을 쓸 시간을 벌 수 있고, 2쇄 조건이 붙으면 오래 팔수록 차이가 커집니다.',
      forWhom: '첫 책을 내거나 두 번째 계약을 앞둔 저자·강사',
      memo: '출판사에서 책을 내자고 한다. A안은 원고료 300만 원 선지급, B안은 원고료 없이 정가의 8% 인세다. 초판 3,000부, 정가 1만 5,000원. 2쇄부터 인세 10%, 전자책 25%로 협상할 수 있다고 한다. 나는 어느 쪽을 골라야 할까?'
    },
    {
      id: 'washer',
      cat: 'spend',
      title: '수리 45만 원, 새것 120만 원',
      situation: '9년 쓴 드럼세탁기에서 물이 샙니다. 수리 견적은 45만 원, 같은 용량 새 제품은 설치와 수거 포함 120만 원입니다.',
      criteria: '① 1년 안에 또 고장 나면 같은 고민을 반복하지 않는다 ② 멀쩡한 기계를 쓰레기로 만들지 않는다 ③ 다음 달 카드값을 넘기지 않는다',
      gaveup: '새 제품의 10년 보증과 첫 달 할인 15만 원.',
      choice: '수리하고, 남은 75만 원은 6개월 적금으로 묶었습니다.',
      reason: '기사가 “드럼과 모터는 정상, 호스와 배수 펌프만 갈면 된다”고 했습니다. 45만 원으로 2~3년은 더 쓸 수 있고, 1년 안에 같은 증상이 다시 나오면 그때 새로 사기로 정해 두었습니다.',
      forWhom: '10년 가까이 쓴 가전이 처음 고장 났을 때',
      memo: '9년 쓴 드럼세탁기에서 물이 샌다. 수리 견적 45만 원, 같은 용량 새 제품은 설치·수거 포함 120만 원. 기사는 드럼과 모터는 정상이고 호스와 배수 펌프만 갈면 된다고 한다. 어떻게 하는 게 좋을까?'
    },
    {
      id: 'mother',
      cat: 'home',
      title: '어머니를 모실까, 근처로 모실까',
      situation: '혼자 사시는 어머니가 일흔여덟이십니다. 지난달 화장실에서 넘어지셨고, 지금은 괜찮다고 하십니다. 저는 도시의 방 두 개 아파트에 아이와 삽니다.',
      criteria: '① 어머니의 텃밭과 이웃을 빼앗지 않는다 ② 아이 학교를 옮기지 않는다 ③ 돌봄이 한 사람에게 몰리지 않는다',
      gaveup: '같이 살면 아낄 관리비 월 60만 원, 매일 얼굴 보는 안심.',
      choice: '어머니 댁에서 걸어서 8분 거리에 작은 원룸을 구하고, 평일 안부는 이웃 두 분께 부탁했습니다.',
      reason: '같이 살면 텃밭과 이웃이 사라지고, 아이 학교도 옮겨야 합니다. 같은 동네면 급한 일이 생겼을 때 10분 안에 도착할 수 있고, 주말마다 함께 밥을 먹는 시간이 오히려 늘었습니다.',
      forWhom: '부모님의 독립된 생활과 안전 사이에서 정해야 하는 자녀',
      memo: '혼자 사시는 어머니가 일흔여덟이시고 지난달 화장실에서 넘어지셨다. 지금은 괜찮다고 하신다. 우리 집은 도시의 방 두 개 아파트, 아이 학교가 있다. 같이 모실지, 근처에 작은 집을 구해 드릴지 모르겠다.'
    }
  ];

  var EN = [
    {
      id: 'cafe',
      cat: 'startup',
      title: '₩30m key money — open the second café?',
      situation: 'Three years into a neighbourhood café: 50 m², 70 cups a day, I work the bar alone. A 40 m² unit 200 m away is available for ₩30 million key money, and the landlord wants an answer this week.',
      criteria: '① Leave six months of living costs in the account ② keep the promise I made to regulars ③ grow only as far as I can carry alone',
      gaveup: 'First-year profit from the second shop (₩50m in key money and fit-out), this year’s equipment replacement, new evening customers.',
      choice: 'I let the second unit go and hired one person for four afternoon hours at the current café.',
      reason: 'Spending ₩50m pushes my six-month buffer below ₩10m. If a new shop earns only 70% of today’s sales there is no time to recover. Hiring costs ₩900k a month, serves the same hours with more hands — and the original shop’s sales rose first.',
      forWhom: 'A one-person owner whose first shop is stable but who is still tied to the counter',
      memo: 'I have run a neighbourhood café for three years. A 40 m² unit 200 m away is available for ₩30 million key money. A second shop would cost ₩50 million, push my six-month buffer under ₩10 million, and I expect about 70% of current sales. Hiring one more person is the other option. What should I do?'
    },
    {
      id: 'gimbap',
      cat: 'startup',
      title: 'Delivery fee up to 22% — stay on the app?',
      situation: 'I have run a gimbap shop for four years: ₩450k a day, of which ₩180k comes through delivery apps. A notice says the commission rises from 19% to 22% next month.',
      criteria: '① Keep the customers who walk in ② don’t touch ingredient costs ③ hold the line at six working hours a day',
      gaveup: 'The ₩40k a day the app brought in, and extra orders at the evening peak.',
      choice: 'I stay on the app but cut delivery to three higher-priced items, and gave walk-in customers a side-dish refill and a regulars’ coupon.',
      reason: 'I can’t lower the commission, but keeping only high-margin items on delivery offsets 2%p through the menu mix. Delivery fell by ₩40k a day, the six-hour line held, and walk-in sales rose by about the same, so the total stayed level.',
      forWhom: 'A small restaurant owner whose delivery share is over 30%',
      memo: 'I have run a gimbap shop for four years. Next month the delivery app commission goes from 19% to 22%. Of ₩450,000 a day, ₩180,000 comes from delivery. I can’t decide whether to cut the delivery menu and grow walk-in sales, or accept the fee and stay on the app.'
    },
    {
      id: 'offer',
      cat: 'career',
      title: 'A 15% raise elsewhere — should I move?',
      situation: 'Six years at the same company, now a team lead. A competitor offers 15% more, the same team-lead title, and wants an answer by Friday.',
      criteria: '① Eat dinner with my child at seven ② see the service I built through to the end ③ stay on a team where a mistake isn’t the end',
      gaveup: 'The extra ₩6.5m a year and the “senior” title.',
      choice: 'I asked for the lead role on a new project inside the company, and settled for a 7% raise.',
      reason: 'Two of the three people I met said the offering team works four days in the office with frequent late nights. ₩6.5m isn’t worth more than dinner with my child and finishing what I built.',
      forWhom: 'A thirtysomething or fortysomething weighing an offer against a child, health or unfinished work',
      memo: 'I have been a team lead at my company for six years, and a competitor offered 15% more for the same title. I have to answer by Friday. Here I could take the lead on a new project, with a 7% raise. Dinner with my child is what makes it hard.'
    },
    {
      id: 'royalty',
      cat: 'contract',
      title: 'A ₩3m fee or 8% royalties?',
      situation: 'A publisher wants to bring out my book. Option A pays a ₩3 million advance; Option B pays no advance but 8% of the cover price. First printing 3,000 copies at ₩15,000.',
      criteria: '① Make the book sell for years ② promise no number I don’t control ③ keep time to write the next one',
      gaveup: 'The ₩3 million in cash I could use now, and the marketing support that comes with an advance.',
      choice: 'I took Option B and added “10% from the second printing” and “25% separately for the e-book”.',
      reason: '3,000 × ₩15,000 × 8% is about ₩3.6 million, so selling out the first printing already matches A. Royalties arrive as long as it sells, which buys writing time, and the second-printing clause widens the gap the longer it stays in print.',
      forWhom: 'A first-time author or speaker about to sign a second contract',
      memo: 'A publisher wants to publish my book. Option A is a ₩3 million advance; Option B is no advance and 8% of the cover price. First printing 3,000 copies at ₩15,000. They say I can negotiate 10% from the second printing and 25% for the e-book. Which should I take?'
    },
    {
      id: 'washer',
      cat: 'spend',
      title: '₩450k to repair or ₩1.2m new',
      situation: 'The drum washing machine I have used for nine years is leaking. Repair is ₩450,000; a new one of the same size is ₩1.2 million including delivery, installation and removal.',
      criteria: '① If it breaks again within a year, don’t repeat this decision ② don’t turn a working machine into waste ③ don’t push next month’s card bill over',
      gaveup: 'The new machine’s ten-year warranty and a ₩150,000 first-month discount.',
      choice: 'I repaired it and put the remaining ₩750,000 into a six-month savings account.',
      reason: 'The technician said the drum and motor are fine and only the hose and drain pump need replacing. ₩450,000 buys two or three more years, and I decided to buy new only if the same symptom returns within a year.',
      forWhom: 'When an appliance nearly ten years old breaks for the first time',
      memo: 'The drum washing machine I have used for nine years is leaking. Repair is ₩450,000; a new one is ₩1.2 million including installation and removal. The technician says the drum and motor are fine and only the hose and drain pump need replacing. What should I do?'
    },
    {
      id: 'mother',
      cat: 'home',
      title: 'Move my mother in, or move her close?',
      situation: 'My mother lives alone at seventy-eight. She fell in the bathroom last month and says she is fine now. I live in a two-bedroom flat in the city with my child.',
      criteria: '① Don’t take away her garden and her neighbours ② don’t move my child’s school ③ don’t let care fall on one person',
      gaveup: 'The ₩600,000 a month in bills we would save by sharing a home, and the reassurance of seeing her every day.',
      choice: 'I found a small studio an eight-minute walk from her house, and asked two neighbours to look in on weekdays.',
      reason: 'Living together would end her garden and her neighbours, and move my child’s school. In the same neighbourhood I can be there within ten minutes when something happens, and we ended up eating together more often on weekends.',
      forWhom: 'An adult child deciding between a parent’s independence and their safety',
      memo: 'My mother, seventy-eight, lives alone and fell in the bathroom last month. She says she is fine now. We live in a two-bedroom flat in the city, and my child’s school is here. I can’t decide whether to move her in or find her a small place nearby.'
    }
  ];

  var VI = [
    {
      id: 'cafe',
      cat: 'startup',
      title: 'Sang nhượng 30 triệu won — mở chi nhánh thứ hai?',
      situation: 'Quán cà phê trong khu phố đã ba năm: 50 m², 70 ly mỗi ngày, tôi tự đứng quầy. Một mặt bằng 40 m² cách 200 m đang sang nhượng với giá 30 triệu won, chủ nhà cần trả lời trong tuần này.',
      criteria: '① Giữ sáu tháng chi phí sinh hoạt trong tài khoản ② giữ lời đã hứa với khách quen ③ chỉ mở rộng trong mức tôi tự lo được',
      gaveup: 'Lợi nhuận năm đầu của chi nhánh (50 triệu won tiền sang nhượng và sửa chữa), đổi thiết bị năm nay, khách buổi tối.',
      choice: 'Tôi bỏ chi nhánh thứ hai và thuê thêm một người làm bốn giờ buổi chiều tại quán hiện tại.',
      reason: 'Chi 50 triệu won sẽ đẩy khoản dự phòng sáu tháng xuống dưới 10 triệu. Nếu quán mới chỉ đạt 70% doanh thu hiện tại thì không có thời gian hồi lại. Thuê người tốn 900 nghìn won mỗi tháng, cùng số giờ nhưng thêm tay — và doanh thu quán cũ tăng trước.',
      forWhom: 'Chủ một quán đầu tiên đã ổn định nhưng vẫn tự đứng quầy mỗi ngày',
      memo: 'Tôi mở quán cà phê trong khu phố được ba năm. Cách 200 m có mặt bằng 40 m² sang nhượng 30 triệu won. Mở chi nhánh thứ hai tốn 50 triệu won, khoản dự phòng sáu tháng tụt dưới 10 triệu, doanh thu dự kiến chỉ khoảng 70% hiện tại. Thuê thêm một người cũng là một lựa chọn. Tôi nên làm gì?'
    },
    {
      id: 'gimbap',
      cat: 'startup',
      title: 'Phí giao hàng lên 22%, có nên tiếp tục?',
      situation: 'Tôi bán cơm cuộn bốn năm: doanh thu 450 nghìn won/ngày, trong đó 180 nghìn won đến từ ứng dụng giao hàng. Thông báo cho biết phí hoa hồng tăng từ 19% lên 22% từ tháng sau.',
      criteria: '① Giữ khách đến tận quán ② không đụng vào chi phí nguyên liệu ③ giữ giới hạn sáu giờ làm mỗi ngày',
      gaveup: 'Khoảng 40 nghìn won lợi nhuận mỗi ngày từ giao hàng, và đơn thêm giờ cao điểm tối.',
      choice: 'Tôi vẫn dùng ứng dụng nhưng rút thực đơn giao hàng còn ba món giá cao hơn, và thêm một lần banchan cùng phiếu khách quen cho khách tại quán.',
      reason: 'Không thể hạ phí, nhưng chỉ giữ món biên lợi nhuận cao để giao giúp bù 2% bằng cơ cấu món. Giao hàng giảm 40 nghìn won/ngày, giới hạn sáu giờ vẫn giữ, doanh thu tại quán tăng gần bằng nên tổng doanh thu gần như không đổi.',
      forWhom: 'Chủ quán ăn nhỏ có tỷ trọng giao hàng trên 30%',
      memo: 'Tôi bán cơm cuộn bốn năm, tháng sau phí ứng dụng giao hàng tăng từ 19% lên 22%. Doanh thu 450 nghìn won/ngày, giao hàng chiếm 180 nghìn. Tôi chưa biết nên cắt thực đơn giao hàng để tăng khách tại quán, hay chịu phí và tiếp tục giao.'
    },
    {
      id: 'offer',
      cat: 'career',
      title: 'Nơi trả lương cao hơn 15% — có nên đi?',
      situation: 'Sáu năm ở cùng công ty, hiện là trưởng nhóm. Đối thủ đề nghị lương cao hơn 15%, vẫn chức trưởng nhóm, và muốn trả lời trước thứ Sáu.',
      criteria: '① Ăn tối với con lúc bảy giờ ② theo công việc mình làm đến cuối ③ ở lại đội mà sai sót không phải là dấu chấm hết',
      gaveup: 'Khoản tăng thêm 6,5 triệu won một năm và chức danh “senior”.',
      choice: 'Tôi đề nghị được dẫn dắt dự án mới trong công ty, và chốt mức tăng 7%.',
      reason: 'Hai trong ba người tôi gặp nói đội bên đó làm bốn ngày tại văn phòng và thường về muộn. 6,5 triệu won không lớn hơn bữa tối với con và việc hoàn thành sản phẩm mình đã làm.',
      forWhom: 'Người 30-40 tuổi nhận lời mời nhưng vướng con nhỏ, sức khỏe hoặc việc đang làm dở',
      memo: 'Tôi làm trưởng nhóm ở công ty sáu năm, đối thủ mời lương cao hơn 15% với cùng chức danh, phải trả lời trước thứ Sáu. Ở đây tôi có thể dẫn dự án mới và lương tăng 7%. Điều khiến tôi lưỡng lự là bữa tối với con.'
    },
    {
      id: 'royalty',
      cat: 'contract',
      title: 'Nhận 3 triệu won hay 8% nhuận bút?',
      situation: 'Nhà xuất bản muốn in sách của tôi. Phương án A trả trước 3 triệu won; phương án B không trả trước, hưởng 8% giá bìa. In lần đầu 3.000 cuốn, giá bìa 15.000 won.',
      criteria: '① Để sách bán được lâu ② không hứa con số mình không kiểm soát ③ giữ thời gian viết cuốn sau',
      gaveup: '3 triệu won tiền mặt dùng được ngay, và phần hỗ trợ marketing đi kèm tạm ứng.',
      choice: 'Tôi chọn B và thêm điều khoản “10% từ lần in thứ hai” và “25% riêng cho sách điện tử”.',
      reason: '3.000 × 15.000 × 8% là khoảng 3,6 triệu won, nên chỉ cần bán hết lần in đầu là đã ngang A. Nhuận bút về theo từng cuốn bán, đủ để tôi có thời gian viết cuốn tiếp, và điều khoản in lần hai càng có lợi khi sách còn bán.',
      forWhom: 'Tác giả, giảng viên chuẩn bị ra cuốn đầu hoặc ký hợp đồng thứ hai',
      memo: 'Nhà xuất bản muốn in sách của tôi. A là tạm ứng 3 triệu won, B là không tạm ứng và 8% giá bìa. In lần đầu 3.000 cuốn, giá 15.000 won. Có thể thương lượng 10% từ lần in thứ hai và 25% cho sách điện tử. Tôi nên chọn phương án nào?'
    },
    {
      id: 'washer',
      cat: 'spend',
      title: 'Sửa 450 nghìn hay mua mới 1,2 triệu won',
      situation: 'Máy giặt cửa trước dùng chín năm bị rò nước. Sửa 450 nghìn won; máy mới cùng dung tích 1,2 triệu won gồm lắp đặt và thu hồi máy cũ.',
      criteria: '① Nếu một năm nữa lại hỏng thì không lặp lại quyết định này ② không biến máy còn dùng được thành rác ③ không để hóa đơn thẻ tháng sau vượt',
      gaveup: 'Bảo hành mười năm của máy mới và ưu đãi 150 nghìn won tháng đầu.',
      choice: 'Tôi sửa, và gửi 750 nghìn won còn lại vào khoản tiết kiệm sáu tháng.',
      reason: 'Thợ nói lồng giặt và mô-tơ vẫn tốt, chỉ phải thay ống và bơm xả. 450 nghìn won cho thêm hai đến ba năm dùng, và tôi đặt ra nguyên tắc chỉ mua mới nếu đúng hiện tượng đó quay lại trong một năm.',
      forWhom: 'Khi đồ gia dụng gần mười năm lần đầu hỏng',
      memo: 'Máy giặt cửa trước dùng chín năm bị rò nước. Sửa 450 nghìn won, máy mới cùng dung tích 1,2 triệu won gồm lắp đặt và thu hồi. Thợ nói lồng và mô-tơ bình thường, chỉ cần thay ống và bơm xả. Tôi nên làm thế nào?'
    },
    {
      id: 'mother',
      cat: 'home',
      title: 'Đón mẹ về ở hay thuê nhà gần?',
      situation: 'Mẹ tôi bảy mươi tám tuổi sống một mình. Tháng trước mẹ bị ngã trong nhà tắm và nói giờ đã ổn. Tôi sống trong căn hộ hai phòng ngủ ở thành phố cùng con.',
      criteria: '① Không lấy đi vườn rau và hàng xóm của mẹ ② không chuyển trường của con ③ không để việc chăm sóc dồn cho một người',
      gaveup: 'Khoản 600 nghìn won tiền nhà mỗi tháng nếu ở chung, và sự yên tâm khi ngày nào cũng gặp mẹ.',
      choice: 'Tôi thuê một studio nhỏ cách nhà mẹ tám phút đi bộ, và nhờ hai người hàng xóm ghé thăm vào ngày thường.',
      reason: 'Ở chung sẽ mất vườn rau và hàng xóm của mẹ, còn phải chuyển trường của con. Ở cùng khu thì có việc gấp tôi đến trong mười phút, và cuối tuần chúng tôi lại ăn cơm cùng nhau nhiều hơn.',
      forWhom: 'Người con phải chọn giữa cuộc sống tự lập và an toàn của cha mẹ',
      memo: 'Mẹ tôi bảy mươi tám tuổi sống một mình và tháng trước bị ngã trong nhà tắm. Giờ mẹ nói đã ổn. Nhà tôi là căn hộ hai phòng ở thành phố, con tôi đang học ở đây. Tôi chưa biết nên đón mẹ về ở hay thuê cho mẹ một chỗ gần.'
    }
  ];

  var JA = [
    {
      id: 'cafe',
      cat: 'startup',
      title: '権利金3,000万ウォン、2号店を出すべきか',
      situation: '近所のカフェを3年。15坪で1日70杯、一人でカウンターに立っています。200m先の12坪の物件が権利金3,000万ウォンで出て、大家さんは今週中に返事をくれと言います。',
      criteria: '① 生活費6か月分を通帳に残す ② 常連さんと交わした約束を守る ③ 一人で背負える大きさまでしか増やさない',
      gaveup: '2号店の初年度利益(権利金と内装で5,000万ウォン)、今年の機器入れ替え、夜のピークの新規客。',
      choice: '2号店は見送り、今の店で午後4時間だけ働く人を一人増やすことにしました。',
      reason: '5,000万ウォンを使うと6か月分の余裕が1,000万ウォンを下回ります。新しい店が今の70%しか売れなければ立て直す時間がありません。人を増やすのは月90万ウォンで、同じ時間にもっと多くの客を見られます。実際、元の店の売上が先に伸びました。',
      forWhom: '最初の店は落ち着いたが、いまも代表が店に縛られている一人事業者',
      memo: '近所でカフェを3年やっています。200m先に権利金3,000万ウォンの12坪の物件が出ました。2号店を出すと5,000万ウォンかかり、6か月分の余裕が1,000万ウォンを切ります。売上は今の70%ほどと見ています。人を一人増やす選択肢もあります。どう判断すればいいでしょうか。'
    },
    {
      id: 'gimbap',
      cat: 'startup',
      title: '配達アプリ手数料22%、続けるべきか',
      situation: 'キンパ店を4年。1日の売上45万ウォンのうち配達が18万ウォンです。来月から配達アプリの手数料が19%から22%に上がるという案内が来ました。',
      criteria: '① 店に直接来る客を残す ② 材料費には手を付けない ③ 1日6時間働く線を守る',
      gaveup: '配達で出ていた1日4万ウォンほどの利益と、夜のピークの追加注文。',
      choice: 'アプリは続けるが配達メニューを3品に絞り、店内の客にはおかずのおかわりと常連クーポンを付けることにしました。',
      reason: '手数料は下げられませんが、単価の高い品だけを配達に残せば2%分をメニュー構成で相殺できます。配達は1日4万ウォン減りましたが6時間の線は守れ、店内売上がほぼ同じだけ伸びて総売上は変わりませんでした。',
      forWhom: '配達の比率が30%を超える小さな飲食店の店主',
      memo: 'キンパ店を4年やっています。来月から配達アプリの手数料が19%から22%に上がります。1日の売上45万ウォンのうち配達が18万ウォンです。配達メニューを絞って店内客を増やすべきか、手数料を飲んで配達を続けるべきか迷っています。'
    },
    {
      id: 'offer',
      cat: 'career',
      title: '年収15%増の誘い、移るべきか',
      situation: '同じ会社に6年、いまはチームリーダーです。競合から年収15%増、役職は同じチームリーダーという提案が来ました。返事は金曜までです。',
      criteria: '① 夜7時に子どもとご飯を食べる ② 自分が作ったサービスを最後まで見る ③ 失敗してもやり直せるチームにいる',
      gaveup: '年650万ウォンの増加分と「シニア」という肩書き。',
      choice: '社内で新しいプロジェクトのリードを打診し、年収は7%増でまとめました。',
      reason: '面接で会った3人のうち2人が、相手チームは週4日出社で残業が多いと言いました。650万ウォンは、子どもと夕食を食べる時間や自分が作ったサービスを終わらせる時間より大きくないと判断しました。',
      forWhom: '転職の誘いを受けたが、子ども・健康・進行中の仕事のどれかが引っかかる30〜40代',
      memo: '同じ会社に6年いてチームリーダーをしています。競合から年収15%増、同じ役職の提案が来て、金曜までに返事をしなければなりません。今のチームでは新規プロジェクトのリードを任せてもらえ、年収は7%上がる予定です。子どもと夕食を食べる時間が引っかかっています。'
    },
    {
      id: 'royalty',
      cat: 'contract',
      title: '原稿料300万ウォンか印税8%か',
      situation: '出版社から本を出さないかと言われています。A案は原稿料300万ウォンを先に受け取る、B案は原稿料なしで定価の8%を印税で受け取る。初版3,000部、定価15,000ウォンです。',
      criteria: '① 本が長く売れるようにする ② 自分で制御できない数字を約束しない ③ 次の本を書く時間を残す',
      gaveup: '手付金として使える現金300万ウォンと、原稿料を受け取る場合に付く販促支援。',
      choice: 'B案に「2刷から印税10%」「電子書籍は別途25%」を加えて契約しました。',
      reason: '3,000部×15,000ウォン×8%は約360万ウォンで、初版が売り切れればA案とほぼ同じです。印税は売れるたびに入るので次の本を書く時間が生まれ、2刷の条件が付けば長く売れるほど差が広がります。',
      forWhom: '初めての本、または2冊目の契約を控えた著者・講師',
      memo: '出版社から本を出さないかと言われています。A案は原稿料300万ウォンの前払い、B案は原稿料なしで定価の8%の印税です。初版3,000部、定価15,000ウォン。2刷から10%、電子書籍25%で交渉できるそうです。どちらを選ぶべきでしょうか。'
    },
    {
      id: 'washer',
      cat: 'spend',
      title: '修理45万ウォン、新品120万ウォン',
      situation: '9年使ったドラム式洗濯機から水が漏れます。修理見積は45万ウォン、同容量の新品は設置・引き取り込みで120万ウォンです。',
      criteria: '① 1年以内にまた壊れたら同じ迷いを繰り返さない ② まだ使える機械をゴミにしない ③ 来月のカード請求を越えない',
      gaveup: '新品の10年保証と、初月15万ウォンの割引。',
      choice: '修理して、残りの75万ウォンは6か月の積立に回しました。',
      reason: '作業員は「ドラムとモーターは正常、ホースと排水ポンプだけ替えればよい」と言いました。45万ウォンで2〜3年は使え、1年以内に同じ症状が出たらそのときに買い替えると決めておきました。',
      forWhom: '10年近く使った家電が初めて壊れたとき',
      memo: '9年使ったドラム式洗濯機から水が漏れています。修理45万ウォン、同容量の新品は設置・引き取り込みで120万ウォン。作業員はドラムとモーターは正常で、ホースと排水ポンプだけでよいと言っています。どうするのがよいでしょうか。'
    },
    {
      id: 'mother',
      cat: 'home',
      title: '母を同居させるか、近くに住まわせるか',
      situation: '一人暮らしの母が78歳です。先月トイレで転び、今は大丈夫だと言っています。私は都市の2部屋のアパートで子どもと暮らしています。',
      criteria: '① 母の畑とご近所を奪わない ② 子どもの学校を変えない ③ 介護が一人に偏らない',
      gaveup: '同居すれば浮く管理費の月60万ウォンと、毎日顔を見られる安心。',
      choice: '母の家から歩いて8分の小さなワンルームを借り、平日の見守りはご近所二人にお願いしました。',
      reason: '同居すると母の畑とご近所がなくなり、子どもの学校も変わります。同じ町内なら急なことがあっても10分で駆けつけられ、週末に一緒にご飯を食べる時間はむしろ増えました。',
      forWhom: '親の自立した暮らしと安全の間で決めなければならない子',
      memo: '一人暮らしの母が78歳で、先月トイレで転びました。今は大丈夫だと言っています。わが家は都市の2部屋のアパートで、子どもはここの学校に通っています。同居するか、近くに小さな家を借りるかで迷っています。'
    }
  ];

  var ZH = [
    {
      id: 'cafe',
      cat: 'startup',
      title: '转让费3000万韩元，要不要开第二家店',
      situation: '社区咖啡馆开了三年：50平方米，一天70杯，我一个人守在吧台。200米外有个40平方米的店面，转让费3000万韩元，房东让我这周内回话。',
      criteria: '① 账户里留六个月生活费 ② 守住对老客的承诺 ③ 只扩张到我一个人扛得住的程度',
      gaveup: '第二家店第一年的利润（转让费和装修共5000万韩元）、今年的设备更换、晚间高峰的新客。',
      choice: '放弃第二家店，在现在的店里多雇一个人，每天下午做四小时。',
      reason: '花掉5000万韩元，六个月的缓冲会掉到1000万韩元以下。新店只有现在的七成营业额，就没有恢复的时间。雇人每月90万韩元，同样的时间多一双手——结果原店的营业额先涨了。',
      forWhom: '第一家店已经稳定，但老板还被绑在柜台前的一人经营者',
      memo: '我的社区咖啡馆开了三年。200米外有个40平方米的店面，转让费3000万韩元。开第二家店要花5000万韩元，六个月的缓冲会掉到1000万韩元以下，预计营业额只有现在的七成。也可以选择多雇一个人。我该怎么决定？'
    },
    {
      id: 'gimbap',
      cat: 'startup',
      title: '外卖平台佣金涨到22%，还做吗',
      situation: '我开紫菜包饭店四年：一天营业额45万韩元，其中外卖18万韩元。收到通知，下个月起外卖平台佣金从19%涨到22%。',
      criteria: '① 留住走进店里的客人 ② 不动食材成本 ③ 守住一天干六小时这条线',
      gaveup: '外卖原来一天约4万韩元的利润，以及晚间高峰的额外订单。',
      choice: '平台继续用，但外卖只留三样单价高的，到店客人送一次小菜续加和常客券。',
      reason: '佣金降不下来，但只留毛利高的菜做外卖，就能用菜品结构抵掉2个百分点。外卖一天少了4万韩元，六小时的线守住了，到店营业额差不多补了回来，总营业额基本没变。',
      forWhom: '外卖占比超过三成的小餐饮店主',
      memo: '我的紫菜包饭店开了四年，下个月外卖平台佣金从19%涨到22%。一天营业额45万韩元，其中外卖18万韩元。我不知道是该砍外卖菜单、多做到店客人，还是接受佣金继续做外卖。'
    },
    {
      id: 'offer',
      cat: 'career',
      title: '别家年薪高15%，要不要跳槽',
      situation: '在同一家公司六年，现在是组长。竞争对手给出年薪高15%、职位仍是组长的邀约，要我周五前答复。',
      criteria: '① 晚上七点和孩子一起吃饭 ② 把自己做的服务看到最后 ③ 待在一个犯错还能再来一次的团队',
      gaveup: '一年多出的650万韩元和“资深”头衔。',
      choice: '我在公司内部争取了新项目的负责人，年薪谈到涨7%。',
      reason: '面试见到的三个人里有两个说，对方团队每周到岗四天、经常加班。650万韩元，换不来和孩子吃晚饭的时间，也换不来把做了一半的服务收尾的时间。',
      forWhom: '收到邀约，但孩子、健康或手上未完成的工作里有一项放不下的三四十岁职场人',
      memo: '我在现在的公司做了六年组长，竞争对手给出年薪高15%、职位相同的邀约，周五前要回复。这边可以负责新项目，年薪涨7%。让我犹豫的是和孩子吃晚饭的时间。'
    },
    {
      id: 'royalty',
      cat: 'contract',
      title: '稿费300万韩元，还是版税8%',
      situation: '出版社想给我出书。A方案是先拿300万韩元稿费；B方案没有稿费，按定价的8%拿版税。首印3000册，定价1.5万韩元。',
      criteria: '① 让书卖得久 ② 不承诺自己控制不了的数字 ③ 留出写下一本的时间',
      gaveup: '能马上当定金用的300万韩元现金，以及拿稿费时才有的推广支持。',
      choice: '我选B，并加上“第二次印刷起10%”“电子书另按25%”。',
      reason: '3000册×1.5万韩元×8%约360万韩元，首印卖完就基本等于A。版税是卖一本进一本，能换来写下一本的时间；有了重印条款，卖得越久差距越大。',
      forWhom: '准备出第一本书，或即将签第二份合约的作者、讲师',
      memo: '出版社想给我出书。A是先付300万韩元稿费，B是没有稿费、按定价8%拿版税。首印3000册，定价1.5万韩元。据说可以谈到重印10%、电子书25%。我该选哪个？'
    },
    {
      id: 'washer',
      cat: 'spend',
      title: '修45万韩元，还是换新120万',
      situation: '用了九年的滚筒洗衣机漏水。修理报价45万韩元，同容量新机含安装、回收共120万韩元。',
      criteria: '① 一年内再坏，就不再重复这个纠结 ② 不把还能用的机器变成垃圾 ③ 不越过下个月的信用卡账单',
      gaveup: '新机的十年保修，以及首月15万韩元的折扣。',
      choice: '我选择修，剩下75万韩元存成六个月的定期。',
      reason: '师傅说滚筒和电机正常，只换水管和排水泵就行。45万韩元还能再用两三年，我也定好：一年内出现同样症状，那时再换新。',
      forWhom: '用了近十年的家电第一次出故障时',
      memo: '用了九年的滚筒洗衣机漏水。修要45万韩元，同容量新机含安装、回收120万韩元。师傅说滚筒和电机正常，只换水管和排水泵。我该怎么做？'
    },
    {
      id: 'mother',
      cat: 'home',
      title: '接母亲同住，还是住到附近',
      situation: '一个人住的母亲七十八岁。上个月在卫生间摔了一跤，现在说没事。我和孩子住在城里的两居室。',
      criteria: '① 不夺走母亲的菜地和邻居 ② 不给孩子转学 ③ 不让照护压在一个人身上',
      gaveup: '同住能省下的每月60万韩元生活费，和每天见到她的安心。',
      choice: '我在母亲家步行八分钟的地方租了一间小单间，平日请两位邻居帮着照看。',
      reason: '同住意味着母亲失去菜地和邻居，孩子也要转学。住在同一个片区，有事十分钟内能赶到，周末一起吃饭的时间反而多了。',
      forWhom: '要在父母的独立生活和安全之间做决定的子女',
      memo: '母亲七十八岁一个人住，上个月在卫生间摔了一跤，现在说没事。我们家在城里是两居室，孩子在这儿上学。我拿不定主意：是接母亲同住，还是在附近给她租个小房子。'
    }
  ];

  window.SHOWCASE_CASES = { ko: KO, en: EN, vi: VI, ja: JA, zh: ZH };
})();
