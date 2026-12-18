// Stable row order within each place. A situation, Uzbek meaning, then one column per language.
// A slash marks a phrase boundary in writing systems without spaces.
const CITY_LANGS = ['English','Russian','German','Turkish','Korean','Chinese','Japanese','Spanish'];
const CITY_PLACES = [
  ['Shahar darvozasi','Tanishuv','A1'],
  ['Bozor','Xarid qilish','A1'],
  ['Qahvaxona','Buyurtma berish','A1'],
  ['Mehmonxona','Xona band qilish','A1'],
  ['Favvora maydoni','Yo‘l so‘rash','A2'],
  ['Tramvay bekati','Shahar transporti','A2'],
  ['Kitob do‘koni','Kitob tanlash','A2'],
  ['Istirohat bog‘i','Uchrashuv belgilash','A2'],
  ['Veloustaxona','Muammoni tushuntirish','B1'],
  ['Vokzal','Safar rejalarini o‘zgartirish','B1'],
  ['Ofis','Ishdagi muloqot','B1'],
  ['Muzey','Fikr bildirish','B1']
];
const CITY_LINES = `
Ertalab qo‘shningizni ko‘rdingiz. Salomlashing.|Xayrli tong!|Good morning!|Доброе утро!|Guten Morgen!|Günaydın!|좋은 아침이에요!|早上/好！|おはよう/ございます！|¡Buenos días!
Yangi tanishingizga ismingizni ayting.|Mening ismim Ali.|My name is Ali.|Меня зовут Али.|Ich heiße Ali.|Benim adım Ali.|제 이름은 알리예요.|我/叫/阿里。|私の/名前は/アリです。|Me llamo Ali.
Hamsuhbatingizning ismini so‘rang.|Ismingiz nima?|What is your name?|Как вас зовут?|Wie heißen Sie?|Adınız ne?|이름이 뭐예요?|你/叫/什么/名字？|お名前は/何ですか？|¿Cómo se llama?
Qaysi mamlakatdan kelganingizni ayting.|Men O‘zbekistondanman.|I am from Uzbekistan.|Я из Узбекистана.|Ich komme aus Usbekistan.|Ben Özbekistanlıyım.|저는 우즈베키스탄에서 왔어요.|我/来自/乌兹别克斯坦。|ウズベキスタンから/来ました。|Soy de Uzbekistán.
Yangi do‘stingiz bilan tanishganingizdan mamnunligingizni bildiring.|Tanishganimdan xursandman.|Nice to meet you.|Приятно познакомиться.|Freut mich, Sie kennenzulernen.|Tanıştığıma memnun oldum.|만나서 반가워요.|很/高兴/认识/你。|お会いできて/うれしいです。|Mucho gusto.
Suhbatdoshingiz juda tez gapiryapti. Sekinroq gapirishini so‘rang.|Iltimos, sekinroq gapiring.|Please speak more slowly.|Говорите помедленнее, пожалуйста.|Sprechen Sie bitte langsamer.|Lütfen daha yavaş konuşun.|조금 천천히 말해 주세요.|请/说/慢/一点。|もう少し/ゆっくり/話してください。|Hable más despacio, por favor.
Oxirgi gapni eshitmadingiz. Uni yana aytishlarini so‘rang.|Takrorlay olasizmi?|Could you repeat that?|Можете повторить?|Können Sie das wiederholen?|Tekrar eder misiniz?|다시 말해 주시겠어요?|可以/再/说/一遍/吗？|もう一度/言って/いただけますか？|¿Puede repetirlo?
Ertaga yana kelishib oldingiz. Xayrlashing.|Ertagacha!|See you tomorrow!|До завтра!|Bis morgen!|Yarın görüşürüz!|내일 봐요!|明天/见！|また/明日！|¡Hasta mañana!

Olmalarning narxini bilmoqchisiz.|Olmalar qancha turadi?|How much are the apples?|Сколько стоят яблоки?|Wie viel kosten die Äpfel?|Elmalar ne kadar?|사과는 얼마예요?|苹果/多少/钱？|りんごは/いくらですか？|¿Cuánto cuestan las manzanas?
Sotuvchidan ikki dona limon so‘rang.|Ikkita limon bering, iltimos.|Two lemons, please.|Два лимона, пожалуйста.|Zwei Zitronen, bitte.|İki limon, lütfen.|레몬 두 개 주세요.|请/给/我/两个/柠檬。|レモンを/二つ/ください。|Dos limones, por favor.
Non bugun yopilganini tekshiring.|Bu non yangimi?|Is this bread fresh?|Этот хлеб свежий?|Ist dieses Brot frisch?|Bu ekmek taze mi?|이 빵은 신선해요?|这/面包/新鲜/吗？|この/パンは/焼きたてですか？|¿Este pan es fresco?
Xaridlaringizni olib ketish uchun paket kerak.|Menga paket kerak.|I need a bag.|Мне нужен пакет.|Ich brauche eine Tüte.|Bir poşete ihtiyacım var.|봉투가 필요해요.|我/需要/一个/袋子。|袋が/必要です。|Necesito una bolsa.
Naqd pulingiz yo‘q. To‘lov usulini so‘rang.|Karta bilan to‘lasam bo‘ladimi?|Can I pay by card?|Можно заплатить картой?|Kann ich mit Karte bezahlen?|Kartla ödeyebilir miyim?|카드로 결제해도 돼요?|我/可以/刷卡/吗？|カードで/払えますか？|¿Puedo pagar con tarjeta?
Narx siz kutgandan baland. Buni ayting.|Bu juda qimmat.|That is too expensive.|Это слишком дорого.|Das ist zu teuer.|Bu çok pahalı.|너무 비싸요.|这/太/贵/了。|それは/高すぎます。|Es demasiado caro.
Sotuvchi yana biror narsa kerakligini so‘radi. Xaridni yakunlang.|Shu yetarli, rahmat.|That is all, thank you.|Это всё, спасибо.|Das ist alles, danke.|Hepsi bu, teşekkürler.|이게 다예요, 감사합니다.|就/这些，/谢谢。|これで/全部です。/ありがとう。|Eso es todo, gracias.
To‘lovdan keyin xarid hujjatini so‘rang.|Chekni bering, iltimos.|The receipt, please.|Чек, пожалуйста.|Den Kassenbon, bitte.|Fişi verir misiniz?|영수증 주세요.|请/给/我/小票。|レシートを/ください。|El recibo, por favor.

Do‘stingiz bilan kirdingiz. Ikki kishilik joy so‘rang.|Ikki kishilik stol, iltimos.|A table for two, please.|Столик на двоих, пожалуйста.|Einen Tisch für zwei, bitte.|İki kişilik bir masa, lütfen.|두 명 자리 부탁해요.|请/给/我们/一张/双人桌。|二人用の/席を/お願いします。|Una mesa para dos, por favor.
Taomlar ro‘yxatini ko‘rmoqchisiz.|Menyuni ko‘rsam bo‘ladimi?|Can I see the menu?|Можно посмотреть меню?|Kann ich die Speisekarte sehen?|Menüyü görebilir miyim?|메뉴 좀 볼 수 있을까요?|我/可以/看/菜单/吗？|メニューを/見ても/いいですか？|¿Puedo ver el menú?
Shirin ichimlik xohlamaysiz. Choy buyuring.|Shakarsiz choy, iltimos.|Tea without sugar, please.|Чай без сахара, пожалуйста.|Tee ohne Zucker, bitte.|Şekersiz çay, lütfen.|설탕 없이 차 주세요.|请/给/我/一杯/不加糖的/茶。|砂糖なしの/紅茶を/ください。|Té sin azúcar, por favor.
Qahvangiz uchun sut borligini so‘rang.|Sizlarda sut bormi?|Do you have milk?|У вас есть молоко?|Haben Sie Milch?|Sütünüz var mı?|우유 있어요?|你们/有/牛奶/吗？|牛乳は/ありますか？|¿Tienen leche?
Ichimlikni shu yerda ichmaysiz.|Olib ketaman, iltimos.|To go, please.|С собой, пожалуйста.|Zum Mitnehmen, bitte.|Paket olsun, lütfen.|포장해 주세요.|请/帮/我/打包。|持ち帰りで/お願いします。|Para llevar, por favor.
Ofitsiantga taom yoqqanini ayting.|Bu juda mazali!|This is delicious!|Это очень вкусно!|Das ist sehr lecker!|Bu çok lezzetli!|정말 맛있어요!|这/真/好吃！|とても/おいしいです！|¡Está delicioso!
Yana suv ichmoqchisiz.|Yana bir stakan suv, iltimos.|Another glass of water, please.|Ещё стакан воды, пожалуйста.|Noch ein Glas Wasser, bitte.|Bir bardak daha su, lütfen.|물 한 잔 더 주세요.|请/再/给/我/一杯/水。|お水を/もう一杯/ください。|Otro vaso de agua, por favor.
Ovqatlanib bo‘ldingiz. To‘lamoqchisiz.|Hisobni keltiring, iltimos.|The bill, please.|Счёт, пожалуйста.|Die Rechnung, bitte.|Hesap lütfen.|계산서 주세요.|请/买单。|お会計を/お願いします。|La cuenta, por favor.

Oldindan xona band qilganingizni ayting.|Men xona band qilganman.|I have a reservation.|У меня есть бронь.|Ich habe eine Reservierung.|Rezervasyonum var.|예약했어요.|我/有/预订。|予約して/あります。|Tengo una reserva.
Bo‘sh joy borligini so‘rang.|Bo‘sh xonangiz bormi?|Do you have a room available?|У вас есть свободный номер?|Haben Sie ein Zimmer frei?|Boş odanız var mı?|빈방이 있나요?|有/空房/吗？|空いている/部屋は/ありますか？|¿Tienen una habitación libre?
Qancha vaqt qolishingizni ayting.|Men ikki kecha qolaman.|I am staying for two nights.|Я останусь на две ночи.|Ich bleibe zwei Nächte.|İki gece kalacağım.|이틀 밤 묵을 거예요.|我/住/两晚。|二泊/します。|Me quedo dos noches.
Registratordagi xodimga hujjatingizni uzating.|Mana mening pasportim.|Here is my passport.|Вот мой паспорт.|Hier ist mein Reisepass.|İşte pasaportum.|여기 제 여권이에요.|这/是/我的/护照。|こちらが/私の/パスポートです。|Aquí tiene mi pasaporte.
Ertalab qachon ovqatlanishni bilmoqchisiz.|Nonushta soat nechada?|What time is breakfast?|Во сколько завтрак?|Wann gibt es Frühstück?|Kahvaltı saat kaçta?|아침 식사는 몇 시예요?|几点/吃/早饭？|朝食は/何時ですか？|¿A qué hora es el desayuno?
Og‘ir chamadoningiz bor. Liftni toping.|Lift qayerda?|Where is the lift?|Где лифт?|Wo ist der Aufzug?|Asansör nerede?|엘리베이터가 어디예요?|电梯/在/哪里？|エレベーターは/どこですか？|¿Dónde está el ascensor?
Internetga ulanish uchun parolni so‘rang.|Wi-Fi paroli nima?|What is the Wi-Fi password?|Какой пароль от Wi-Fi?|Wie lautet das WLAN-Passwort?|Wi-Fi şifresi ne?|와이파이 비밀번호가 뭐예요?|无线网络/密码/是/什么？|Wi-Fiの/パスワードは/何ですか？|¿Cuál es la contraseña del wifi?
Ketish uchun xonani qachon bo‘shatish kerakligini so‘rang.|Xonani soat nechada bo‘shatish kerak?|What time is check-out?|Во сколько выезд?|Wann ist der Check-out?|Çıkış saati kaç?|체크아웃은 몇 시예요?|几点/退房？|チェックアウトは/何時ですか？|¿A qué hora hay que dejar la habitación?

Yo‘lingizni yo‘qotdingiz. Yordam so‘rang.|Menga yordam bera olasizmi?|Can you help me?|Вы можете мне помочь?|Können Sie mir helfen?|Bana yardım edebilir misiniz?|저를 도와주실 수 있나요?|你/能/帮/我/吗？|手伝って/いただけますか？|¿Puede ayudarme?
Sizni kutubxonaga yo‘naltirishlarini so‘rang.|Kutubxonaga qanday borsam bo‘ladi?|How do I get to the library?|Как пройти в библиотеку?|Wie komme ich zur Bibliothek?|Kütüphaneye nasıl gidebilirim?|도서관에 어떻게 가요?|去/图书馆/怎么/走？|図書館へは/どう/行けば/いいですか？|¿Cómo llego a la biblioteca?
Sayyohga chorrahagacha yo‘nalishni tushuntiring.|Chorrahagacha to‘g‘ri yuring.|Go straight to the crossroads.|Идите прямо до перекрёстка.|Gehen Sie geradeaus bis zur Kreuzung.|Kavşağa kadar düz gidin.|교차로까지 쭉 가세요.|一直/走/到/十字路口。|交差点まで/まっすぐ/進んでください。|Siga recto hasta el cruce.
Ko‘prikdan o‘tib qaysi tomonga burilishni ayting.|Ko‘prikdan keyin chapga buriling.|Turn left after the bridge.|После моста поверните налево.|Biegen Sie nach der Brücke links ab.|Köprüden sonra sola dönün.|다리를 건너서 왼쪽으로 도세요.|过桥/后/向左/转。|橋を/渡ってから/左に/曲がってください。|Gire a la izquierda después del puente.
Masofa uzoq yoki yaqinligini aniqlang.|Bu yerdan uzoqmi?|Is it far from here?|Это далеко отсюда?|Ist es weit von hier?|Buradan uzak mı?|여기서 멀어요?|离/这里/远/吗？|ここから/遠いですか？|¿Está lejos de aquí?
Bankning joylashuvini tushuntiring.|Bank bog‘ning ro‘parasida.|The bank is opposite the park.|Банк напротив парка.|Die Bank ist gegenüber dem Park.|Banka parkın karşısında.|은행은 공원 맞은편에 있어요.|银行/在/公园/对面。|銀行は/公園の/向かいです。|El banco está enfrente del parque.
Piyoda qancha vaqt ketishini ayting.|Piyoda o‘n daqiqa ketadi.|It takes ten minutes on foot.|Пешком десять минут.|Zu Fuß dauert es zehn Minuten.|Yürüyerek on dakika sürer.|걸어서 십 분 걸려요.|走路/要/十分钟。|歩いて/十分/かかります。|Se tarda diez minutos a pie.
Manzilni xaritadan topolmayapsiz.|Xaritada ko‘rsata olasizmi?|Can you show me on the map?|Можете показать на карте?|Können Sie es mir auf der Karte zeigen?|Haritada gösterebilir misiniz?|지도에서 보여 주실 수 있나요?|能/在/地图上/指给/我/看/吗？|地図で/示して/いただけますか？|¿Me lo puede mostrar en el mapa?

Markazga borish uchun tramvay tanlang.|Qaysi tramvay markazga boradi?|Which tram goes to the city centre?|Какой трамвай идёт в центр?|Welche Straßenbahn fährt ins Zentrum?|Hangi tramvay merkeze gidiyor?|어느 트램이 시내로 가요?|哪辆/有轨电车/去/市中心？|どの/路面電車が/市の中心部に/行きますか？|¿Qué tranvía va al centro?
Bilet sotiladigan joyni aniqlang.|Chiptani qayerdan olsam bo‘ladi?|Where can I buy a ticket?|Где можно купить билет?|Wo kann ich eine Fahrkarte kaufen?|Nereden bilet alabilirim?|표는 어디서 살 수 있어요?|我/在/哪里/可以/买票？|切符は/どこで/買えますか？|¿Dónde puedo comprar un billete?
Kun davomida ko‘p qatnaysiz. Mos chipta so‘rang.|Bir kunlik chipta, iltimos.|A day pass, please.|Проездной на день, пожалуйста.|Eine Tageskarte, bitte.|Günlük bilet, lütfen.|일일 승차권 주세요.|请/给/我/一张/一日票。|一日乗車券を/ください。|Un pase de un día, por favor.
Kutish vaqtini aniqlang.|Keyingi tramvay qachon keladi?|When does the next tram arrive?|Когда придёт следующий трамвай?|Wann kommt die nächste Straßenbahn?|Sonraki tramvay ne zaman gelir?|다음 트램은 언제 와요?|下/一辆/有轨电车/什么时候/到？|次の/路面電車は/いつ/来ますか？|¿Cuándo llega el próximo tranvía?
Vokzalda to‘xtashingizni tekshiring.|Bu tramvay vokzalda to‘xtaydimi?|Does this tram stop at the station?|Этот трамвай останавливается у вокзала?|Hält diese Straßenbahn am Bahnhof?|Bu tramvay tren istasyonunda duruyor mu?|이 트램은 기차역에 서나요?|这辆/有轨电车/在/火车站/停/吗？|この/路面電車は/駅に/止まりますか？|¿Este tranvía para en la estación?
Boshqa transportga o‘tish kerakligini so‘rang.|Boshqa transportga o‘tishim kerakmi?|Do I need to change?|Мне нужно делать пересадку?|Muss ich umsteigen?|Aktarma yapmam gerekiyor mu?|갈아타야 하나요?|我/需要/换车/吗？|乗り換えが/必要ですか？|¿Tengo que hacer transbordo?
Yo‘lovchiga tez orada tushishingizni ayting.|Men keyingi bekatda tushaman.|I get off at the next stop.|Я выхожу на следующей остановке.|Ich steige an der nächsten Haltestelle aus.|Bir sonraki durakta ineceğim.|다음 정류장에서 내려요.|我/下/一站/下车。|次の/停留所で/降ります。|Me bajo en la próxima parada.
Yo‘lovchi sumkasini unutdi. Ogohlantiring.|Sumkangizni unutmang!|Do not forget your bag!|Не забудьте сумку!|Vergessen Sie Ihre Tasche nicht!|Çantanızı unutmayın!|가방 잊지 마세요!|别/忘了/你的/包！|かばんを/忘れないで/ください！|¡No olvide su bolso!

Sotuvchiga lug‘at kerakligini tushuntiring.|Men lug‘at qidiryapman.|I am looking for a dictionary.|Я ищу словарь.|Ich suche ein Wörterbuch.|Bir sözlük arıyorum.|사전을 찾고 있어요.|我/在/找/一本/词典。|辞書を/探しています。|Busco un diccionario.
Hali tilni yaxshi bilmaysiz. Oson kitob so‘rang.|Bu kitob yangi boshlovchilar uchunmi?|Is this book for beginners?|Эта книга для начинающих?|Ist dieses Buch für Anfänger?|Bu kitap yeni başlayanlar için mi?|이 책은 초보자용인가요?|这本/书/适合/初学者/吗？|この/本は/初心者向けですか？|¿Este libro es para principiantes?
Badiiy asar tanlashda yordam so‘rang.|Biror roman tavsiya qila olasizmi?|Can you recommend a novel?|Можете посоветовать роман?|Können Sie einen Roman empfehlen?|Bir roman önerebilir misiniz?|소설 한 권 추천해 주실래요?|能/推荐/一本/小说/吗？|小説を/一冊/おすすめして/いただけますか？|¿Puede recomendarme una novela?
Farzandingiz uchun kitob tanlamoqchisiz.|Bolalar kitoblari qayerda?|Where are the children’s books?|Где детские книги?|Wo sind die Kinderbücher?|Çocuk kitapları nerede?|어린이 책은 어디에 있어요?|儿童/读物/在/哪里？|子どもの/本は/どこですか？|¿Dónde están los libros infantiles?
Hajmi kichik asarlarni yoqtirishingizni ayting.|Men qisqa hikoyalarni afzal ko‘raman.|I prefer short stories.|Я предпочитаю рассказы.|Ich lese lieber Kurzgeschichten.|Kısa öyküleri tercih ederim.|저는 단편 소설을 더 좋아해요.|我/更/喜欢/短篇小说。|短編小説の/ほうが/好きです。|Prefiero los cuentos cortos.
Xariddan oldin kitobning boshini o‘qib ko‘ring.|Birinchi sahifani o‘qisam bo‘ladimi?|May I read the first page?|Можно прочитать первую страницу?|Darf ich die erste Seite lesen?|İlk sayfayı okuyabilir miyim?|첫 페이지를 읽어 봐도 될까요?|我/可以/读/第一页/吗？|最初の/ページを/読んでも/いいですか？|¿Puedo leer la primera página?
Tinglab o‘rganish imkoniyati bilan qiziqing.|Audio shakli ham bormi?|Is there an audio version?|Есть аудиоверсия?|Gibt es eine Hörbuchversion?|Sesli versiyonu var mı?|오디오북도 있나요?|有/音频版/吗？|音声版も/ありますか？|¿Hay una versión en audio?
Sotuvchiga tanlovingizni bildiring.|Mana shu kitobni olaman.|I will take this book.|Я возьму эту книгу.|Ich nehme dieses Buch.|Bu kitabı alacağım.|이 책으로 할게요.|我/要/这本/书。|この/本に/します。|Me llevo este libro.

Do‘stingizni sayrga taklif qiling.|Birga sayr qilamizmi?|Shall we go for a walk?|Пойдём гулять?|Wollen wir spazieren gehen?|Yürüyüşe çıkalım mı?|같이 산책할까요?|我们/去/散步/好吗？|一緒に/散歩しませんか？|¿Damos un paseo?
Bugun qachon bo‘sh bo‘lishini bilib oling.|Bugun tushdan keyin bo‘shmisiz?|Are you free this afternoon?|Вы свободны сегодня после обеда?|Haben Sie heute Nachmittag Zeit?|Bugün öğleden sonra müsait misiniz?|오늘 오후에 시간 있어요?|你/今天/下午/有空/吗？|今日の/午後は/空いていますか？|¿Está libre esta tarde?
Uchrashuv joyi sifatida favvorani taklif qiling.|Favvora yonida uchrashamiz.|Let’s meet by the fountain.|Давайте встретимся у фонтана.|Treffen wir uns am Brunnen.|Çeşmenin yanında buluşalım.|분수 옆에서 만나요.|我们/在/喷泉旁/见面/吧。|噴水の/そばで/会いましょう。|Quedemos junto a la fuente.
Soat beshda kelishga rozi bo‘ling.|Soat besh menga qulay.|Five works for me.|Мне удобно в пять.|Fünf Uhr passt mir.|Saat beş bana uygun.|다섯 시가 좋아요.|五点/我/方便。|五時で/大丈夫です。|Las cinco me vienen bien.
Kechikishingiz haqida xabar bering.|O‘n daqiqaga kechikaman.|I will be ten minutes late.|Я опоздаю на десять минут.|Ich komme zehn Minuten später.|On dakika gecikeceğim.|십 분 늦을 거예요.|我/会/晚到/十分钟。|十分/遅れます。|Llegaré diez minutos tarde.
Yomg‘ir ehtimoli bor. Do‘stingizga eslating.|Soyabon olib keling.|Bring an umbrella.|Возьмите зонт.|Bringen Sie einen Regenschirm mit.|Şemsiye getirin.|우산을 가져오세요.|请/带/一把/伞。|傘を/持ってきて/ください。|Traiga un paraguas.
Charchadingiz. Biroz dam olishni taklif qiling.|Shu o‘rindiqqa o‘tiramizmi?|Shall we sit on this bench?|Сядем на эту скамейку?|Setzen wir uns auf diese Bank?|Şu banka oturalım mı?|이 벤치에 앉을까요?|我们/坐/这张/长椅/好吗？|この/ベンチに/座りませんか？|¿Nos sentamos en este banco?
Sayr yakunida do‘stingizga minnatdorlik bildiring.|Yoqimli sayr uchun rahmat.|Thank you for the lovely walk.|Спасибо за чудесную прогулку.|Danke für den schönen Spaziergang.|Güzel yürüyüş için teşekkürler.|즐거운 산책 고마워요.|和/你/散步/很/愉快，/谢谢！|楽しい/散歩を/ありがとう。|Gracias por el agradable paseo.

Ustaga velosipedingizdagi nosozlikni tushuntiring.|Old g‘ildirakning havosi chiqib ketgan.|The front tyre is flat.|Переднее колесо спустило.|Der Vorderreifen ist platt.|Ön lastiğin havası inmiş.|앞 타이어에 바람이 빠졌어요.|前轮/没气/了。|前輪の/空気が/抜けています。|La rueda delantera está desinflada.
Tormozdan nimani eshitayotganingizni ayting.|Tormoz g‘alati ovoz chiqaryapti.|The brakes make a strange noise.|Тормоза издают странный звук.|Die Bremsen machen ein seltsames Geräusch.|Frenlerden garip bir ses geliyor.|브레이크에서 이상한 소리가 나요.|刹车/发出/奇怪的/声音。|ブレーキから/変な/音が/します。|Los frenos hacen un ruido extraño.
Ustadan zanjirni ham ko‘rib berishini so‘rang.|Zanjirni ham tekshira olasizmi?|Could you check the chain too?|Можете проверить и цепь?|Könnten Sie auch die Kette prüfen?|Zinciri de kontrol eder misiniz?|체인도 확인해 주시겠어요?|能/也/检查/一下/链条/吗？|チェーンも/点検して/いただけますか？|¿Podría revisar también la cadena?
Ish boshlanishidan oldin narxni bilib oling.|Ta’mirlash qancha turadi?|How much will the repair cost?|Сколько будет стоить ремонт?|Wie viel wird die Reparatur kosten?|Tamir ne kadar tutar?|수리비가 얼마나 나올까요?|修理/要/花/多少/钱？|修理に/いくら/かかりますか？|¿Cuánto costará la reparación?
Tez orada yo‘lga chiqishingizni tushuntiring.|Velosiped menga peshingacha kerak.|I need the bike by noon.|Велосипед нужен мне к полудню.|Ich brauche das Fahrrad bis Mittag.|Bisiklet öğlene kadar bana lazım.|정오까지 자전거가 필요해요.|我/中午前/要/用/自行车。|正午までに/自転車が/必要です。|Necesito la bicicleta para el mediodía.
Eski detalni yangilash shartligini so‘rang.|Bu detalni almashtirish kerakmi?|Does this part need replacing?|Нужно ли менять эту деталь?|Muss dieses Teil ersetzt werden?|Bu parçanın değişmesi gerekiyor mu?|이 부품을 교체해야 하나요?|这个/零件/需要/更换/吗？|この/部品は/交換が/必要ですか？|¿Hay que cambiar esta pieza?
Usta ta’mirlashni tugatganda siz bilan bog‘lansin.|Tayyor bo‘lganda menga qo‘ng‘iroq qiling.|Please call me when it is ready.|Позвоните мне, когда всё будет готово.|Rufen Sie mich bitte an, wenn es fertig ist.|Hazır olunca beni arayın.|준비되면 전화해 주세요.|修好/后/请/给/我/打电话。|修理が/終わったら/電話してください。|Llámeme cuando esté lista.
Ta’mirdan keyin velosipedni sinab ko‘rishga ruxsat so‘rang.|Uni avval sinab ko‘rsam bo‘ladimi?|Can I try it first?|Можно сначала попробовать?|Kann ich es zuerst ausprobieren?|Önce deneyebilir miyim?|먼저 시험해 봐도 될까요?|我/可以/先/试/一下/吗？|先に/試しても/いいですか？|¿Puedo probarla primero?

Kassirga nima uchun yangi chipta kerakligini ayting.|Poyezdimga ulgurmay qoldim.|I missed my train.|Я не успел на поезд.|Ich habe meinen Zug verpasst.|Trenimi kaçırdım.|기차를 놓쳤어요.|我/没/赶上/火车。|電車に/乗り遅れました。|Perdí mi tren.
Bugun kechroq jo‘namoqchisiz.|Chiptamni keyinroq ketadigan poyezdga almashtirsam bo‘ladimi?|Can I change my ticket to a later train?|Можно обменять билет на более поздний поезд?|Kann ich mein Ticket auf einen späteren Zug umbuchen?|Biletimi daha geç bir trene değiştirebilir miyim?|더 늦은 기차로 표를 바꿀 수 있을까요?|我/可以/改签/晚一点的/车次/吗？|もっと/遅い/列車に/変更できますか？|¿Puedo cambiar mi billete para un tren más tarde?
Qo‘shimcha xarajat borligini tekshiring.|Qo‘shimcha to‘lov bormi?|Is there an extra charge?|Есть ли доплата?|Gibt es einen Aufpreis?|Ek ücret var mı?|추가 요금이 있나요?|需要/额外/付费/吗？|追加料金は/かかりますか？|¿Hay algún cargo adicional?
Tashqarini tomosha qilib ketmoqchisiz.|Deraza yonidagi joyni afzal ko‘raman.|I would prefer a window seat.|Мне бы хотелось место у окна.|Ich hätte lieber einen Fensterplatz.|Pencere kenarında bir yer tercih ederim.|창가 자리가 더 좋아요.|我/更/想要/靠窗的/座位。|窓側の/席を/希望します。|Preferiría un asiento junto a la ventana.
Kerakli platformani aniqlang.|Poyezd qaysi platformadan jo‘naydi?|Which platform does the train leave from?|С какой платформы отправляется поезд?|Von welchem Gleis fährt der Zug ab?|Tren hangi perondan kalkıyor?|기차는 어느 승강장에서 출발하나요?|火车/从/哪个/站台/出发？|列車は/何番線から/出ますか？|¿De qué andén sale el tren?
Poyezd jadvaldan ortda qoldi. Tafsilotini ayting.|Poyezd yigirma daqiqaga kechikyapti.|The train is twenty minutes late.|Поезд опаздывает на двадцать минут.|Der Zug hat zwanzig Minuten Verspätung.|Tren yirmi dakika gecikiyor.|기차가 이십 분 연착됐어요.|火车/晚点/二十分钟。|列車は/二十分/遅れています。|El tren lleva veinte minutos de retraso.
Keyingi poyezdga yetib olishdan xavotirdasiz.|Keyingi poyezdga ulguramanmi?|Will I make my connection?|Я успею на пересадку?|Erreiche ich meinen Anschlusszug?|Aktarma trenime yetişebilir miyim?|갈아탈 기차를 탈 수 있을까요?|我/能/赶上/下一班/火车/吗？|乗り継ぎの/列車に/間に合いますか？|¿Llegaré a tiempo para el enlace?
Kutish paytida yukingizni qoldirmoqchisiz.|Yukimni qayerda qoldirsam bo‘ladi?|Where can I leave my luggage?|Где можно оставить багаж?|Wo kann ich mein Gepäck lassen?|Bagajımı nereye bırakabilirim?|짐을 어디에 맡길 수 있나요?|我/可以/在哪里/寄存/行李？|荷物は/どこに/預けられますか？|¿Dónde puedo dejar mi equipaje?

Hamkasbingizdan uchrashuvni boshqa vaqtga ko‘chirishni so‘rang.|Yig‘ilishni ertaga ko‘chirsak bo‘ladimi?|Could we move the meeting to tomorrow?|Можем перенести встречу на завтра?|Können wir die Besprechung auf morgen verschieben?|Toplantıyı yarına alabilir miyiz?|회의를 내일로 미룰 수 있을까요?|我们/可以/把/会议/改到/明天/吗？|会議を/明日に/変更できますか？|¿Podemos pasar la reunión a mañana?
Yig‘ilishda nimalar muhokama qilinishini so‘rang.|Kun tartibida nimalar bor?|What is on the agenda?|Что на повестке дня?|Was steht auf der Tagesordnung?|Gündemde neler var?|오늘 안건은 무엇인가요?|议程上/有/哪些/事项？|議題は/何ですか？|¿Qué hay en el orden del día?
Faylni qanday yetkazishingizni ayting.|Hisobotni elektron pochta orqali yuboraman.|I will email the report.|Я отправлю отчёт по электронной почте.|Ich schicke den Bericht per E-Mail.|Raporu e-postayla göndereceğim.|보고서를 이메일로 보내겠습니다.|我/会/用/电子邮件/发送/报告。|報告書を/メールで/送ります。|Enviaré el informe por correo electrónico.
Ishni tugatish uchun muddatni uzaytirishni so‘rang.|Menga yana bir kun kerak.|I need one more day.|Мне нужен ещё один день.|Ich brauche noch einen Tag.|Bir güne daha ihtiyacım var.|하루 더 필요해요.|我/还/需要/一天。|あと/一日/必要です。|Necesito un día más.
Hamkasbingiz fikrini aniqroq tushunmoqchisiz.|Misol keltira olasizmi?|Could you give an example?|Можете привести пример?|Könnten Sie ein Beispiel nennen?|Bir örnek verebilir misiniz?|예를 들어 주시겠어요?|可以/举/个/例子/吗？|例を/挙げて/いただけますか？|¿Podría dar un ejemplo?
Jamoaga ish qanchalik bitganini ayting.|Loyihaning yarmini tugatdik.|We have finished half the project.|Мы закончили половину проекта.|Wir haben die Hälfte des Projekts abgeschlossen.|Projenin yarısını bitirdik.|프로젝트의 절반을 마쳤습니다.|我们/完成了/一半的/项目工作。|プロジェクトの/半分が/終わりました。|Hemos terminado la mitad del proyecto.
Vazifani kim bajarishini aniqlang.|Bu vazifa uchun kim mas’ul?|Who is responsible for this task?|Кто отвечает за это задание?|Wer ist für diese Aufgabe verantwortlich?|Bu görevden kim sorumlu?|이 업무는 누가 담당하나요?|谁/负责/这项/任务？|この/仕事の/担当者は/誰ですか？|¿Quién es responsable de esta tarea?
Ishni topshirishdan avval raqamlarni tekshirishni taklif qiling.|Avval raqamlarni tekshirib olaylik.|Let’s check the figures first.|Давайте сначала проверим цифры.|Prüfen wir zuerst die Zahlen.|Önce rakamları kontrol edelim.|먼저 수치를 확인합시다.|我们/先/核对/一下/数据/吧。|まず/数字を/確認しましょう。|Revisemos primero las cifras.

Ko‘rgazma qachongacha davom etishini so‘rang.|Ko‘rgazma qachon tugaydi?|When does the exhibition end?|Когда закончится выставка?|Wann endet die Ausstellung?|Sergi ne zaman bitiyor?|전시회는 언제 끝나나요?|展览/什么时候/结束？|展覧会は/いつ/終わりますか？|¿Cuándo termina la exposición?
Muzey xodimidan suratga olishga ruxsat so‘rang.|Bu yerda suratga olish mumkinmi?|May I take photos here?|Здесь можно фотографировать?|Darf ich hier fotografieren?|Burada fotoğraf çekebilir miyim?|여기서 사진을 찍어도 되나요?|这里/可以/拍照/吗？|ここで/写真を/撮っても/いいですか？|¿Puedo hacer fotos aquí?
Rasm muallifi haqida bilmoqchisiz.|Bu rasmni kim chizgan?|Who painted this picture?|Кто написал эту картину?|Wer hat dieses Bild gemalt?|Bu resmi kim yaptı?|이 그림은 누가 그렸나요?|这幅/画/是/谁/画的？|この/絵を/描いたのは/誰ですか？|¿Quién pintó este cuadro?
Rasm sizga uyingizni eslatdi. Taassurotingizni ayting.|Bu manzara menga ona shahrimni eslatadi.|This landscape reminds me of my hometown.|Этот пейзаж напоминает мне мой родной город.|Diese Landschaft erinnert mich an meine Heimatstadt.|Bu manzara bana memleketimi hatırlatıyor.|이 풍경은 제 고향을 떠올리게 해요.|这片/风景/让/我/想起/家乡。|この/風景を/見ると/故郷を/思い出します。|Este paisaje me recuerda a mi ciudad natal.
Rassomning nimasi sizga yoqqanini ayting.|Menga ayniqsa ranglar yoqdi.|I especially liked the colours.|Мне особенно понравились цвета.|Mir haben besonders die Farben gefallen.|Özellikle renkleri beğendim.|특히 색감이 마음에 들었어요.|我/特别/喜欢/这些/颜色。|特に/色が/気に入りました。|Me gustaron especialmente los colores.
Do‘stingizdan eng yoqqan asarini so‘rang.|Qaysi asar sizga ko‘proq yoqdi?|Which work did you like best?|Какая работа вам понравилась больше всего?|Welches Werk hat Ihnen am besten gefallen?|En çok hangi eseri beğendiniz?|어떤 작품이 가장 마음에 들었나요?|你/最/喜欢/哪件/作品？|どの/作品が/一番/気に入りましたか？|¿Qué obra le gustó más?
Ikki zalni taqqoslab fikringizni ayting.|Menimcha, birinchi zal qiziqroq edi.|I think the first room was more interesting.|По-моему, первый зал был интереснее.|Ich fand den ersten Saal interessanter.|Bence ilk salon daha ilginçti.|첫 번째 전시실이 더 흥미로웠던 것 같아요.|我/觉得/第一个/展厅/更/有趣。|最初の/展示室の/ほうが/面白かったと/思います。|Creo que la primera sala era más interesante.
Muzeyga qaytish istagingizni bildiring.|Bu yerga yana kelishni istardim.|I would love to come back here.|Мне бы хотелось вернуться сюда.|Ich würde gerne wiederkommen.|Buraya tekrar gelmek isterim.|여기에 다시 오고 싶어요.|我/很/想/再来/这里。|また/ここに/来たいです。|Me encantaría volver aquí.
`.trim().split(/\n\s*\n/).map(group => group.split('\n').map(row => row.split('|')));
