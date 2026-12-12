/* ============================================================
   JLPT VOCABULARY — N5 and N4 words beyond what the 25 textbook
   lessons teach, grouped by topic. Each block is
     addVocab(category, level, `word=meaning | word=meaning | ...`)
   Words write their readings inline like the rest of the app
   (朝（あさ）); verbs are in dictionary form, the way the exam lists
   them. A word the textbook already teaches is dropped at load
   (vocab.js), so overlap here is harmless.
   ============================================================ */
const JLPT_VOCAB = [];
const VOCAB_CATEGORIES = [
  {key:'people',  label:'People & family'}, {key:'body',    label:'Body & health'},
  {key:'food',    label:'Food & drink'},    {key:'home',    label:'Home & things'},
  {key:'school',  label:'School & work'},   {key:'town',    label:'Town & places'},
  {key:'travel',  label:'Getting around'},  {key:'nature',  label:'Nature & weather'},
  {key:'time',    label:'Time & dates'},    {key:'numbers', label:'Numbers & counting'},
  {key:'clothes', label:'Clothes & colours'}, {key:'hobby', label:'Free time'},
  {key:'verbs',   label:'Verbs'},           {key:'iadj',    label:'い-adjectives'},
  {key:'naadj',   label:'な-adjectives'},   {key:'adverbs', label:'Adverbs & connectors'},
  {key:'questions', label:'Question words'}, {key:'phrases', label:'Set phrases'}
];
function addVocab(cat, lvl, text){
  text.split('|').map(s => s.trim()).filter(Boolean).forEach(entry=>{
    const at = entry.indexOf('=');
    JLPT_VOCAB.push({ jp: entry.slice(0, at).trim(), en: entry.slice(at + 1).trim(), lvl, cat });
  });
}

/* ======================= N5 ======================= */
addVocab('people', 5, `人（ひと）=person | 男（おとこ）の人（ひと）=man | 女（おんな）の人（ひと）=woman | 男（おとこ）の子（こ）=boy |
 女（おんな）の子（こ）=girl | 子（こ）ども=child | 大人（おとな）=adult | 友達（ともだち）=friend | 皆（みな）さん=everyone (polite) |
 自分（じぶん）=oneself | 外国人（がいこくじん）=foreigner | 留学生（りゅうがくせい）=international student | お巡（まわ）りさん=police officer |
 家族（かぞく）=family | 両親（りょうしん）=parents | 父（ちち）=(my) father | 母（はは）=(my) mother | お父（とう）さん=father |
 お母（かあ）さん=mother | 兄（あに）=(my) older brother | 姉（あね）=(my) older sister | 弟（おとうと）=younger brother |
 妹（いもうと）=younger sister | お兄（にい）さん=older brother | お姉（ねえ）さん=older sister | 兄弟（きょうだい）=brothers and sisters |
 おじいさん=grandfather, old man | おばあさん=grandmother, old woman | おじさん=uncle, middle-aged man | おばさん=aunt, middle-aged woman |
 主人（しゅじん）=(my) husband | 奥（おく）さん=(someone's) wife | 子供（こども）=child | 警官（けいかん）=police officer |
 医者（いしゃ）=doctor | 先生（せんせい）=teacher | 生徒（せいと）=pupil | 名前（なまえ）=name`);
addVocab('body', 5, `体（からだ）=body | 頭（あたま）=head | 顔（かお）=face | 目（め）=eye | 耳（みみ）=ear | 鼻（はな）=nose |
 口（くち）=mouth | 歯（は）=tooth | 手（て）=hand | 足（あし）=foot, leg | お腹（なか）=stomach, belly | 背（せ）=height, back |
 声（こえ）=voice | 病気（びょうき）=illness | 薬（くすり）=medicine | 風邪（かぜ）=a cold | 病院（びょういん）=hospital`);
addVocab('food', 5, `食（た）べ物（もの）=food | 飲（の）み物（もの）=drink | ご飯（はん）=cooked rice, meal | 朝（あさ）ご飯（はん）=breakfast |
 昼（ひる）ご飯（はん）=lunch | 晩（ばん）ご飯（はん）=dinner | 肉（にく）=meat | 牛肉（ぎゅうにく）=beef | 豚肉（ぶたにく）=pork |
 鶏肉（とりにく）=chicken (meat) | 魚（さかな）=fish | 野菜（やさい）=vegetables | 果物（くだもの）=fruit | 卵（たまご）=egg |
 パン=bread | お菓子（かし）=sweets, snacks | 水（みず）=water | お茶（ちゃ）=(green) tea | 牛乳（ぎゅうにゅう）=milk |
 お酒（さけ）=alcohol, sake | 砂糖（さとう）=sugar | 塩（しお）=salt | 醤油（しょうゆ）=soy sauce | 料理（りょうり）=cooking, dish |
 弁当（べんとう）=boxed lunch | りんご=apple | みかん=mandarin orange | カレー=curry | コーヒー=coffee | ジュース=juice |
 ビール=beer | 紅茶（こうちゃ）=black tea | 食堂（しょくどう）=dining hall, canteen | 喫茶店（きっさてん）=coffee shop |
 レストラン=restaurant | 箸（はし）=chopsticks | 皿（さら）=plate | コップ=glass, cup | 茶碗（ちゃわん）=rice bowl`);
addVocab('home', 5, `家（いえ）=house, home | 部屋（へや）=room | 台所（だいどころ）=kitchen | お風呂（ふろ）=bath | 窓（まど）=window |
 戸（と）=door (sliding) | ドア=door | 玄関（げんかん）=entrance hall | 庭（にわ）=garden | 机（つくえ）=desk | 椅子（いす）=chair |
 本棚（ほんだな）=bookshelf | ベッド=bed | テーブル=table | 冷蔵庫（れいぞうこ）=refrigerator | 電気（でんき）=electricity, light |
 電話（でんわ）=telephone | 時計（とけい）=clock, watch | 鍵（かぎ）=key | 傘（かさ）=umbrella | 箱（はこ）=box | 鞄（かばん）=bag |
 財布（さいふ）=wallet | 眼鏡（めがね）=glasses | 新聞（しんぶん）=newspaper | 写真（しゃしん）=photograph | 手紙（てがみ）=letter |
 切手（きって）=postage stamp | 葉書（はがき）=postcard | 封筒（ふうとう）=envelope | 紙（かみ）=paper | ノート=notebook |
 鉛筆（えんぴつ）=pencil | ペン=pen | 石鹸（せっけん）=soap | 窓口（まどぐち）=counter, window (service)`);
addVocab('school', 5, `学校（がっこう）=school | 大学（だいがく）=university | 教室（きょうしつ）=classroom | 宿題（しゅくだい）=homework |
 試験（しけん）=exam | テスト=test | 問題（もんだい）=problem, question | 質問（しつもん）=question | 答（こた）え=answer |
 勉強（べんきょう）=study | 練習（れんしゅう）=practice | 意味（いみ）=meaning | 言葉（ことば）=word, language | 漢字（かんじ）=kanji |
 平仮名（ひらがな）=hiragana | 片仮名（かたかな）=katakana | 作文（さくぶん）=composition, essay | 図書館（としょかん）=library |
 夏休（なつやす）み=summer vacation | 休（やす）み=rest, day off | クラス=class | 英語（えいご）=English |
 日本語（にほんご）=Japanese (language) | 外国（がいこく）=foreign country | 国（くに）=country | 仕事（しごと）=job, work |
 会社（かいしゃ）=company | 会社員（かいしゃいん）=company employee | 銀行員（ぎんこういん）=bank employee`);
addVocab('town', 5, `町（まち）=town | 道（みち）=road, way | 駅（えき）=station | 店（みせ）=shop | 銀行（ぎんこう）=bank |
 郵便局（ゆうびんきょく）=post office | 交番（こうばん）=police box | 公園（こうえん）=park | 映画館（えいがかん）=cinema |
 建物（たてもの）=building | 大使館（たいしかん）=embassy | 八百屋（やおや）=greengrocer | 本屋（ほんや）=bookstore |
 肉屋（にくや）=butcher | パン屋（や）=bakery | 角（かど）=corner | 橋（はし）=bridge | 池（いけ）=pond |
 交差点（こうさてん）=intersection | 隣（となり）=next door, next to | 近（ちか）く=nearby | 前（まえ）=front, before |
 後（うし）ろ=behind | 横（よこ）=side, beside | 側（そば）=near, beside | 間（あいだ）=between | 東（ひがし）=east |
 西（にし）=west | 南（みなみ）=south | 北（きた）=north | 右（みぎ）=right | 左（ひだり）=left | 上（うえ）=above, on |
 下（した）=below, under | 中（なか）=inside | 外（そと）=outside | 向（む）こう=over there, the other side | 所（ところ）=place |
 入口（いりぐち）=entrance | 出口（でぐち）=exit | 階段（かいだん）=stairs | エレベーター=elevator | トイレ=toilet |
 番号（ばんごう）=number | 地図（ちず）=map | プール=swimming pool | 病院（びょういん）=hospital`);
addVocab('travel', 5, `車（くるま）=car | 自動車（じどうしゃ）=automobile | 自転車（じてんしゃ）=bicycle | 電車（でんしゃ）=train |
 地下鉄（ちかてつ）=subway | 飛行機（ひこうき）=airplane | 船（ふね）=ship, boat | バス=bus | タクシー=taxi |
 切符（きっぷ）=ticket | 旅行（りょこう）=trip, travel | 荷物（にもつ）=luggage | 大使館（たいしかん）=embassy`);
addVocab('nature', 5, `天気（てんき）=weather | 雨（あめ）=rain | 雪（ゆき）=snow | 風（かぜ）=wind | 空（そら）=sky | 山（やま）=mountain |
 川（かわ）=river | 海（うみ）=sea | 木（き）=tree | 花（はな）=flower | 動物（どうぶつ）=animal | 犬（いぬ）=dog | 猫（ねこ）=cat |
 鳥（とり）=bird | 春（はる）=spring | 夏（なつ）=summer | 秋（あき）=autumn | 冬（ふゆ）=winter | 晴（は）れ=clear weather |
 曇（くも）り=cloudy weather | 暑（あつ）い=hot (weather) | 寒（さむ）い=cold (weather) | 暖（あたた）かい=warm |
 涼（すず）しい=cool`);
addVocab('time', 5, `今（いま）=now | 今日（きょう）=today | 昨日（きのう）=yesterday | 明日（あした）=tomorrow | 一昨日（おととい）=the day before yesterday |
 明後日（あさって）=the day after tomorrow | 毎日（まいにち）=every day | 今朝（けさ）=this morning | 今晩（こんばん）=this evening |
 毎朝（まいあさ）=every morning | 毎晩（まいばん）=every night | 朝（あさ）=morning | 昼（ひる）=noon, daytime | 夜（よる）=night |
 晩（ばん）=evening | 夕方（ゆうがた）=early evening | 午前（ごぜん）=a.m., morning | 午後（ごご）=p.m., afternoon |
 今週（こんしゅう）=this week | 先週（せんしゅう）=last week | 来週（らいしゅう）=next week | 毎週（まいしゅう）=every week |
 今月（こんげつ）=this month | 先月（せんげつ）=last month | 来月（らいげつ）=next month | 毎月（まいつき）=every month |
 今年（ことし）=this year | 去年（きょねん）=last year | 来年（らいねん）=next year | 毎年（まいとし）=every year |
 時間（じかん）=time, hours | 誕生日（たんじょうび）=birthday | 日曜日（にちようび）=Sunday | 月曜日（げつようび）=Monday |
 火曜日（かようび）=Tuesday | 水曜日（すいようび）=Wednesday | 木曜日（もくようび）=Thursday | 金曜日（きんようび）=Friday |
 土曜日（どようび）=Saturday | 一日（ついたち）=the 1st (of the month) | 二日（ふつか）=the 2nd; two days | 三日（みっか）=the 3rd; three days |
 四日（よっか）=the 4th; four days | 五日（いつか）=the 5th; five days | 六日（むいか）=the 6th; six days | 七日（なのか）=the 7th; seven days |
 八日（ようか）=the 8th; eight days | 九日（ここのか）=the 9th; nine days | 十日（とおか）=the 10th; ten days |
 二十日（はつか）=the 20th; twenty days | 四月（しがつ）=April | 七月（しちがつ）=July | 九月（くがつ）=September |
 半（はん）=half, half past | 前（まえ）=before (time) | 後（あと）=after, later | 先（さき）=ahead, earlier`);
addVocab('numbers', 5, `一（ひと）つ=one (thing) | 二（ふた）つ=two (things) | 三（みっ）つ=three (things) | 四（よっ）つ=four (things) |
 五（いつ）つ=five (things) | 六（むっ）つ=six (things) | 七（なな）つ=seven (things) | 八（やっ）つ=eight (things) |
 九（ここの）つ=nine (things) | 十（とお）=ten (things) | 一人（ひとり）=one person, alone | 二人（ふたり）=two people |
 百（ひゃく）=hundred | 千（せん）=thousand | 一万（いちまん）=ten thousand | 三百（さんびゃく）=three hundred |
 八百（はっぴゃく）=eight hundred | 三千（さんぜん）=three thousand | 半分（はんぶん）=half | 全部（ぜんぶ）=all, everything |
 一番（いちばん）=number one, most | 〜枚（まい）=counter for flat things | 〜本（ほん）=counter for long things |
 〜冊（さつ）=counter for books | 〜台（だい）=counter for machines | 〜匹（ひき）=counter for small animals | 〜回（かい）=times |
 〜階（かい）=floor | 〜歳（さい）=years old | 〜個（こ）=counter for small objects | 〜杯（はい）=cupful, glassful`);
addVocab('clothes', 5, `服（ふく）=clothes | 洋服（ようふく）=Western clothes | 上着（うわぎ）=jacket | シャツ=shirt | ズボン=trousers |
 スカート=skirt | 靴（くつ）=shoes | 靴下（くつした）=socks | 帽子（ぼうし）=hat, cap | セーター=sweater | コート=coat |
 ネクタイ=necktie | ポケット=pocket | 色（いろ）=colour | 赤（あか）い=red | 青（あお）い=blue | 白（しろ）い=white |
 黒（くろ）い=black | 黄色（きいろ）い=yellow | 茶色（ちゃいろ）=brown | 緑（みどり）=green`);
addVocab('hobby', 5, `映画（えいが）=movie | 音楽（おんがく）=music | 歌（うた）=song | 絵（え）=picture, painting | スポーツ=sport |
 散歩（さんぽ）=a walk | ギター=guitar | ピアノ=piano | テレビ=TV | ラジオ=radio | カメラ=camera | 雑誌（ざっし）=magazine |
 パーティー=party | 買（か）い物（もの）=shopping | お金（かね）=money | 物（もの）=thing | 休（やす）みの日（ひ）=day off`);
addVocab('verbs', 5, `会（あ）う=to meet | 開（あ）く=to open (by itself) | 開（あ）ける=to open (something) | 上（あ）げる=to give; to raise |
 遊（あそ）ぶ=to play, have fun | 浴（あ）びる=to take (a shower) | 洗（あら）う=to wash | ある=to be, exist (things) |
 歩（ある）く=to walk | 言（い）う=to say | 行（い）く=to go | いる=to be, exist (people, animals) | 要（い）る=to need |
 入（い）れる=to put in | 歌（うた）う=to sing | 生（う）まれる=to be born | 売（う）る=to sell | 起（お）きる=to get up |
 置（お）く=to put, place | 教（おし）える=to teach, tell | 押（お）す=to push, press | 覚（おぼ）える=to memorize |
 泳（およ）ぐ=to swim | 降（お）りる=to get off | 終（お）わる=to end | 買（か）う=to buy | 返（かえ）す=to give back |
 帰（かえ）る=to go home | 掛（か）かる=to take (time, money) | 書（か）く=to write | 掛（か）ける=to make (a call); to hang |
 貸（か）す=to lend | 被（かぶ）る=to put on (a hat) | 借（か）りる=to borrow | 消（き）える=to go out (a light) |
 聞（き）く=to listen; to ask | 切（き）る=to cut | 着（き）る=to put on (a shirt, a coat) | 来（く）る=to come |
 消（け）す=to turn off; to erase | 答（こた）える=to answer | 困（こま）る=to be in trouble | 咲（さ）く=to bloom |
 差（さ）す=to put up (an umbrella) | 死（し）ぬ=to die | 閉（し）まる=to close (by itself) | 閉（し）める=to close (something) |
 締（し）める=to fasten, tie | 知（し）る=to come to know | 吸（す）う=to smoke; to breathe in | 住（す）む=to live (somewhere) |
 する=to do | 座（すわ）る=to sit | 出（だ）す=to take out; to send | 立（た）つ=to stand | 頼（たの）む=to ask (a favour) |
 食（た）べる=to eat | 違（ちが）う=to be different, be wrong | 使（つか）う=to use | 疲（つか）れる=to get tired |
 着（つ）く=to arrive | 作（つく）る=to make | 付（つ）ける=to turn on; to attach | 勤（つと）める=to work for (a company) |
 出（で）かける=to go out | できる=to be able to | 出（で）る=to leave, go out | 飛（と）ぶ=to fly | 止（と）まる=to stop |
 取（と）る=to take | 撮（と）る=to take (a photo) | 鳴（な）く=to sing, cry (birds, animals) | 無（な）くす=to lose |
 習（なら）う=to learn (from someone) | 並（なら）ぶ=to line up | 並（なら）べる=to arrange in a line | なる=to become |
 脱（ぬ）ぐ=to take off (clothes) | 寝（ね）る=to sleep, go to bed | 登（のぼ）る=to climb | 飲（の）む=to drink |
 乗（の）る=to get on, ride | 入（はい）る=to enter | 履（は）く=to put on (shoes, trousers) | 始（はじ）まる=to begin |
 走（はし）る=to run | 働（はたら）く=to work | 話（はな）す=to speak | 貼（は）る=to stick, paste | 晴（は）れる=to clear up |
 引（ひ）く=to pull | 弾（ひ）く=to play (a string or keyboard instrument) | 吹（ふ）く=to blow | 降（ふ）る=to fall (rain, snow) |
 曲（ま）がる=to turn | 待（ま）つ=to wait | 磨（みが）く=to brush, polish | 見（み）せる=to show | 見（み）る=to see, watch |
 持（も）つ=to hold, have | 休（やす）む=to rest; to take a day off | やる=to do (casual) | 呼（よ）ぶ=to call |
 読（よ）む=to read | 分（わ）かる=to understand | 忘（わす）れる=to forget | 渡（わた）す=to hand over | 渡（わた）る=to cross |
 勉強（べんきょう）する=to study | 掃除（そうじ）する=to clean | 洗濯（せんたく）する=to do the laundry | 結婚（けっこん）する=to marry |
 散歩（さんぽ）する=to take a walk | 料理（りょうり）する=to cook | 質問（しつもん）する=to ask a question |
 練習（れんしゅう）する=to practise | 旅行（りょこう）する=to travel`);
addVocab('iadj', 5, `明（あか）るい=bright | 新（あたら）しい=new | 熱（あつ）い=hot (to the touch) | 厚（あつ）い=thick | 危（あぶ）ない=dangerous |
 甘（あま）い=sweet | 忙（いそが）しい=busy | 痛（いた）い=painful | 薄（うす）い=thin; weak (taste) | おいしい=delicious |
 多（おお）い=many, a lot | 大（おお）きい=big | 遅（おそ）い=slow; late | 重（おも）い=heavy | 面白（おもしろ）い=interesting |
 辛（から）い=spicy | 軽（かる）い=light | かわいい=cute | 汚（きたな）い=dirty | 暗（くら）い=dark | 少（すく）ない=few |
 狭（せま）い=narrow, small (room) | 高（たか）い=expensive; tall | 楽（たの）しい=fun | 小（ちい）さい=small | 近（ちか）い=near |
 つまらない=boring | 冷（つめ）たい=cold (to the touch) | 強（つよ）い=strong | 遠（とお）い=far | 長（なが）い=long |
 早（はや）い=early | 速（はや）い=fast | 低（ひく）い=low, short | 広（ひろ）い=wide, spacious | 太（ふと）い=fat, thick |
 古（ふる）い=old (things) | 欲（ほ）しい=to want (a thing) | 細（ほそ）い=thin, slender | まずい=tasting bad | 丸（まる）い=round |
 短（みじか）い=short | 難（むずか）しい=difficult | 易（やさ）しい=easy | 安（やす）い=cheap | 弱（よわ）い=weak |
 若（わか）い=young | 悪（わる）い=bad | いい=good | うるさい=noisy`);
addVocab('naadj', 5, `嫌（きら）い=disliked | きれい=pretty; clean | 元気（げんき）=healthy, lively | 静（しず）か=quiet | 上手（じょうず）=good at |
 丈夫（じょうぶ）=sturdy, healthy | 好（す）き=liked | 大丈夫（だいじょうぶ）=all right | 大好（だいす）き=really liked |
 大切（たいせつ）=important, precious | 大変（たいへん）=tough, hard | にぎやか=lively, busy (place) | 下手（へた）=bad at |
 暇（ひま）=free (time) | 便利（べんり）=convenient | 有名（ゆうめい）=famous | 立派（りっぱ）=splendid | 色々（いろいろ）=various |
 同（おな）じ=same | 結構（けっこう）=fine; enough | 親切（しんせつ）=kind | 簡単（かんたん）=easy, simple`);
addVocab('adverbs', 5, `あまり=not very (with negative) | いつも=always | すぐ=right away | 少（すこ）し=a little | たくさん=a lot |
 大抵（たいてい）=usually | たぶん=probably | ちょっと=a little; a moment | とても=very | 時々（ときどき）=sometimes |
 初（はじ）めて=for the first time | 本当（ほんとう）に=really | また=again | まだ=still; not yet | まっすぐ=straight |
 もう=already; anymore | もっと=more | ゆっくり=slowly | よく=often; well | 一緒（いっしょ）に=together |
 だんだん=gradually | どうぞ=please (go ahead) | どうも=thanks; very | 先（さき）に=first, ahead | 全然（ぜんぜん）=not at all |
 そして=and then | それから=after that | でも=but | しかし=however | じゃあ=well then | ちょうど=exactly, just`);
addVocab('questions', 5, `誰（だれ）=who | どなた=who (polite) | どこ=where | いつ=when | どうして=why | なぜ=why | どう=how |
 いかが=how (polite) | どれ=which one | どちら=which (of two); where (polite) | どの=which (+ noun) |
 どんな=what kind of | いくつ=how many; how old | いくら=how much (price) | 何時（なんじ）=what time | 何人（なんにん）=how many people |
 何曜日（なんようび）=what day of the week`);
addVocab('phrases', 5, `おはようございます=good morning | こんにちは=hello | こんばんは=good evening | さようなら=goodbye |
 ありがとうございます=thank you | すみません=excuse me; sorry | ごめんなさい=I'm sorry | いただきます=(said before eating) |
 ごちそうさまでした=(said after eating) | お願（ねが）いします=please | 初（はじ）めまして=nice to meet you |
 どうぞよろしく=pleased to meet you | いってきます=I'm off (leaving home) | いってらっしゃい=see you (to someone leaving) |
 ただいま=I'm home | お帰（かえ）りなさい=welcome home | お休（やす）みなさい=good night | 失礼（しつれい）します=excuse me (entering, leaving) |
 結構（けっこう）です=no, thank you | お元気（げんき）ですか=how are you? | 気（き）をつけて=take care | お大事（だいじ）に=get well soon`);

/* ======================= N4 ======================= */
addVocab('people', 4, `赤（あか）ちゃん=baby | 歯医者（はいしゃ）=dentist | 看護師（かんごし）=nurse | 運転手（うんてんしゅ）=driver |
 店員（てんいん）=shop clerk | 客（きゃく）=customer, guest | 社長（しゃちょう）=company president | 部長（ぶちょう）=department manager |
 課長（かちょう）=section chief | 先輩（せんぱい）=senior (at school, work) | 彼（かれ）=he; boyfriend | 彼女（かのじょ）=she; girlfriend |
 皆（みんな）=everyone | 娘（むすめ）=daughter | 息子（むすこ）=son | 夫（おっと）=husband | 妻（つま）=wife | 祖父（そふ）=(my) grandfather |
 祖母（そぼ）=(my) grandmother | 親（おや）=parent | 子（こ）=child | 人口（じんこう）=population | 市民（しみん）=citizen`);
addVocab('body', 4, `髪（かみ）=hair (on the head) | 毛（け）=hair, fur | 首（くび）=neck | 喉（のど）=throat | 腕（うで）=arm | 指（ゆび）=finger |
 背中（せなか）=back | 心（こころ）=heart, mind | 血（ち）=blood | 怪我（けが）=injury | 熱（ねつ）=fever | 注射（ちゅうしゃ）=injection |
 入院（にゅういん）=hospitalisation | 退院（たいいん）=leaving hospital | 気分（きぶん）=feeling, mood | 具合（ぐあい）=condition |
 気持（きも）ち=feeling | 力（ちから）=strength | 歯（は）ブラシ=toothbrush`);
addVocab('food', 4, `食料品（しょくりょうひん）=groceries | 米（こめ）=rice (uncooked) | 味（あじ）=taste | 味噌（みそ）=miso | 食事（しょくじ）=meal |
 お土産（みやげ）=souvenir | 生（なま）=raw | 焼（や）く=to grill, bake | 沸（わ）く=to boil | 冷（ひ）える=to get cold |
 材料（ざいりょう）=ingredients | 果物屋（くだものや）=fruit shop | 食（た）べ放題（ほうだい）=all-you-can-eat | 匂（にお）い=smell`);
addVocab('home', 4, `鏡（かがみ）=mirror | 棚（たな）=shelf | 引（ひ）き出（だ）し=drawer | 布団（ふとん）=futon | 畳（たたみ）=tatami mat |
 押入（おしい）れ=closet | 壁（かべ）=wall | 暖房（だんぼう）=heating | 冷房（れいぼう）=air conditioning | ガス=gas |
 水道（すいどう）=water supply | 道具（どうぐ）=tool | 機械（きかい）=machine | 品物（しなもの）=goods | 人形（にんぎょう）=doll |
 おもちゃ=toy | 指輪（ゆびわ）=ring | 着物（きもの）=kimono | 下着（したぎ）=underwear | 手袋（てぶくろ）=gloves | ごみ=rubbish |
 石（いし）=stone | 糸（いと）=thread | 屋上（おくじょう）=rooftop | 留守（るす）=being away from home | 電灯（でんとう）=electric light |
 アパート=apartment | 家具（かぐ）=furniture | 腕時計（うでどけい）=wristwatch`);
addVocab('school', 4, `会議（かいぎ）=meeting | 会議室（かいぎしつ）=meeting room | 事務所（じむしょ）=office | 受付（うけつけ）=reception |
 給料（きゅうりょう）=salary | 予定（よてい）=plan, schedule | 予約（よやく）=reservation | 用事（ようじ）=errand, things to do |
 約束（やくそく）=promise, appointment | 出張（しゅっちょう）=business trip | 経験（けいけん）=experience | 説明（せつめい）=explanation |
 相談（そうだん）=consultation | 準備（じゅんび）=preparation | 研究（けんきゅう）=research | 専門（せんもん）=specialty, major |
 授業（じゅぎょう）=class, lesson | 講義（こうぎ）=lecture | 入学（にゅうがく）=entering a school | 卒業（そつぎょう）=graduation |
 試合（しあい）=match, game | 規則（きそく）=rule | 意見（いけん）=opinion | 興味（きょうみ）=interest | 趣味（しゅみ）=hobby |
 文化（ぶんか）=culture | 文学（ぶんがく）=literature | 経済（けいざい）=economy | 政治（せいじ）=politics | 法律（ほうりつ）=law |
 歴史（れきし）=history | 地理（ちり）=geography | 科学（かがく）=science | 数学（すうがく）=mathematics | 技術（ぎじゅつ）=technology |
 工業（こうぎょう）=manufacturing industry | 産業（さんぎょう）=industry | 世界（せかい）=world | 社会（しゃかい）=society |
 国際（こくさい）=international | 日記（にっき）=diary | 小説（しょうせつ）=novel | 翻訳（ほんやく）=translation |
 発音（はつおん）=pronunciation | 文法（ぶんぽう）=grammar | 会話（かいわ）=conversation | 字（じ）=written character |
 復習（ふくしゅう）=review | 予習（よしゅう）=preparing for a lesson | 点（てん）=point, score | 計画（けいかく）=plan |
 返事（へんじ）=reply | 用意（ようい）=preparation | 連絡（れんらく）=contact | 理由（りゆう）=reason | 原因（げんいん）=cause |
 番組（ばんぐみ）=(TV) programme | 調査（ちょうさ）=survey | 大学院（だいがくいん）=graduate school | 高校（こうこう）=high school |
 中学校（ちゅうがっこう）=junior high school | 小学校（しょうがっこう）=elementary school`);
addVocab('town', 4, `空港（くうこう）=airport | 港（みなと）=port, harbour | 工場（こうじょう）=factory | 神社（じんじゃ）=Shinto shrine |
 寺（てら）=Buddhist temple | 教会（きょうかい）=church | 美術館（びじゅつかん）=art museum | 動物園（どうぶつえん）=zoo |
 売（う）り場（ば）=sales floor, counter | 会場（かいじょう）=venue | 駐車場（ちゅうしゃじょう）=car park | 床屋（とこや）=barber |
 近所（きんじょ）=neighbourhood | 郊外（こうがい）=suburbs | 田舎（いなか）=countryside; hometown | 県（けん）=prefecture |
 市（し）=city | 村（むら）=village | 島（しま）=island | 林（はやし）=grove, woods | 森（もり）=forest | 坂（さか）=slope |
 道路（どうろ）=road | 信号（しんごう）=traffic light | 住所（じゅうしょ）=address | 場所（ばしょ）=place | 辺（へん）=area, around |
 裏（うら）=back, rear | 表（おもて）=front, surface | 受付（うけつけ）=reception | 喫煙所（きつえんじょ）=smoking area`);
addVocab('travel', 4, `乗（の）り物（もの）=vehicle | 急行（きゅうこう）=express (train) | 特急（とっきゅう）=limited express | 新幹線（しんかんせん）=bullet train |
 運転（うんてん）=driving | 事故（じこ）=accident | 交通（こうつう）=traffic, transport | 見物（けんぶつ）=sightseeing |
 案内（あんない）=guidance, showing around | 出発（しゅっぱつ）=departure | 到着（とうちゃく）=arrival | 乗（の）り換（か）え=change (of trains) |
 旅館（りょかん）=Japanese inn | 景色（けしき）=scenery | 観光（かんこう）=tourism | 予約席（よやくせき）=reserved seat`);
addVocab('nature', 4, `空気（くうき）=air | 火（ひ）=fire | 光（ひかり）=light | 星（ほし）=star | 月（つき）=moon | 地震（じしん）=earthquake |
 台風（たいふう）=typhoon | 火事（かじ）=fire (in a building) | 季節（きせつ）=season | 草（くさ）=grass | 葉（は）=leaf |
 枝（えだ）=branch | 虫（むし）=insect | 夢（ゆめ）=dream | 音（おと）=sound | 湖（みずうみ）=lake | 雲（くも）=cloud |
 天気予報（てんきよほう）=weather forecast | 自然（しぜん）=nature | 桜（さくら）=cherry blossom`);
addVocab('time', 4, `最近（さいきん）=recently | 最後（さいご）=last, final | 最初（さいしょ）=first | 将来（しょうらい）=future |
 昔（むかし）=long ago | 途中（とちゅう）=on the way | 今度（こんど）=next time; this time | 今夜（こんや）=tonight |
 夕（ゆう）べ=last night | 週末（しゅうまつ）=weekend | 平日（へいじつ）=weekday | 以上（いじょう）=or more; that's all |
 以下（いか）=or less | 以内（いない）=within | 以外（いがい）=except | 間（ま）に合（あ）う=to be in time |
 久（ひさ）しぶり=after a long time | 時代（じだい）=era, period | 年末（ねんまつ）=end of the year | 正月（しょうがつ）=New Year | 一日中（いちにちじゅう）=all day long`);
addVocab('hobby', 4, `お祭（まつ）り=festival | 花見（はなみ）=cherry-blossom viewing | 柔道（じゅうどう）=judo | 水泳（すいえい）=swimming |
 生（い）け花（ばな）=flower arranging | 踊（おど）り=dance | 漫画（まんが）=comic | 遊（あそ）び=play, game |
 釣（つ）り=fishing | 登山（とざん）=mountain climbing | 小鳥（ことり）=small bird |
 運動（うんどう）=exercise | 招待（しょうたい）=invitation | 紹介（しょうかい）=introduction`);
addVocab('verbs', 4, `上（あ）がる=to go up, rise | 集（あつ）まる=to gather | 集（あつ）める=to collect | 謝（あやま）る=to apologise |
 生（い）きる=to live, be alive | 急（いそ）ぐ=to hurry | 祈（いの）る=to pray | 植（う）える=to plant |
 伺（うかが）う=to visit; to ask (humble) | 受（う）ける=to take (an exam); to receive | 動（うご）く=to move | 写（うつ）す=to copy |
 移（うつ）る=to move (to another place) | 選（えら）ぶ=to choose | 送（おく）る=to send; to see off | 遅（おく）れる=to be late |
 起（お）こす=to wake (someone) | 怒（おこ）る=to get angry | 落（お）ちる=to fall, drop | 落（お）とす=to drop (something) |
 踊（おど）る=to dance | 驚（おどろ）く=to be surprised | 思（おも）い出（だ）す=to recall | 思（おも）う=to think |
 折（お）る=to fold; to break (a bone) | 変（か）える=to change (something) | 飾（かざ）る=to decorate |
 片付（かたづ）ける=to tidy up | 勝（か）つ=to win | 噛（か）む=to bite, chew | 通（かよ）う=to commute, attend |
 乾（かわ）く=to dry | 変（か）わる=to change | 考（かんが）える=to think about | 頑張（がんば）る=to do one's best |
 聞（き）こえる=to be heard | 決（き）まる=to be decided | 決（き）める=to decide | 比（くら）べる=to compare |
 暮（く）れる=to get dark | 込（こ）む=to be crowded | 壊（こわ）す=to break (something) | 壊（こわ）れる=to break |
 探（さが）す=to look for | 下（さ）がる=to go down, fall | 下（さ）げる=to lower | 差（さ）し上（あ）げる=to give (humble) |
 騒（さわ）ぐ=to make noise | 触（さわ）る=to touch | 叱（しか）る=to scold | 調（しら）べる=to look into |
 知（し）らせる=to let know | 過（す）ぎる=to pass; to be too much | 空（す）く=to become empty | 進（すす）む=to advance |
 捨（す）てる=to throw away | 滑（すべ）る=to slip | 育（そだ）てる=to bring up, grow | 倒（たお）れる=to fall over, collapse |
 足（た）りる=to be enough | 足（た）す=to add | 尋（たず）ねる=to ask | 訪（たず）ねる=to visit | 建（た）てる=to build |
 立（た）てる=to stand (something) up; to make (a plan) | 続（つづ）く=to continue | 続（つづ）ける=to keep doing |
 包（つつ）む=to wrap | 連（つ）れる=to take (someone) along | 手伝（てつだ）う=to help | 届（とど）ける=to deliver |
 止（と）める=to stop (something); to park | 取（と）り替（か）える=to exchange | 直（なお）す=to fix, correct | 治（なお）る=to get better |
 泣（な）く=to cry | 無（な）くなる=to be lost; to run out | 亡（な）くなる=to pass away | 投（な）げる=to throw |
 慣（な）れる=to get used to | 逃（に）げる=to run away | 似（に）る=to resemble | 盗（ぬす）む=to steal | 塗（ぬ）る=to paint, spread |
 濡（ぬ）れる=to get wet | 眠（ねむ）る=to sleep | 残（のこ）る=to remain | 乗（の）り換（か）える=to change (trains) |
 運（はこ）ぶ=to carry | 始（はじ）める=to start (something) | 払（はら）う=to pay | 光（ひか）る=to shine |
 引（ひ）っ越（こ）す=to move house | 開（ひら）く=to open; to hold (a party) | 拾（ひろ）う=to pick up | 増（ふ）える=to increase |
 踏（ふ）む=to step on | 褒（ほ）める=to praise | 参（まい）る=to go, come (humble) | 負（ま）ける=to lose |
 間違（まちが）える=to make a mistake | 守（まも）る=to protect; to keep (a rule) | 回（まわ）る=to go round |
 見（み）つかる=to be found | 見（み）つける=to find | 迎（むか）える=to meet, welcome | 召（め）し上（あ）がる=to eat, drink (honorific) |
 申（もう）す=to say (humble) | 戻（もど）る=to return, go back | もらう=to receive | 焼（や）ける=to be burned, baked |
 痩（や）せる=to lose weight | 止（や）める=to stop, quit | 揺（ゆ）れる=to shake | 汚（よご）れる=to get dirty | 寄（よ）る=to drop in |
 喜（よろこ）ぶ=to be glad | 沸（わ）かす=to boil (water) | 別（わか）れる=to part, break up | 笑（わら）う=to laugh |
 割（わ）れる=to break, crack | 太（ふと）る=to gain weight | 下（くだ）さる=to give (me) (honorific) |
 いらっしゃる=to be, come, go (honorific) | おっしゃる=to say (honorific) | なさる=to do (honorific) | ご覧（らん）になる=to see (honorific) |
 拝見（はいけん）する=to see (humble) | いたす=to do (humble) | 存（ぞん）じる=to know (humble) | 頂（いただ）く=to receive (humble) |
 案内（あんない）する=to show around | 運動（うんどう）する=to exercise | 準備（じゅんび）する=to prepare | 説明（せつめい）する=to explain |
 相談（そうだん）する=to consult | 心配（しんぱい）する=to worry | 失敗（しっぱい）する=to fail | 生活（せいかつ）する=to live (a life) |
 用意（ようい）する=to get ready | 注意（ちゅうい）する=to be careful; to warn | 招待（しょうたい）する=to invite |
 紹介（しょうかい）する=to introduce | 連絡（れんらく）する=to get in touch | 予約（よやく）する=to book |
 出発（しゅっぱつ）する=to depart | 安心（あんしん）する=to feel relieved | 賛成（さんせい）する=to agree |
 反対（はんたい）する=to oppose | 遠慮（えんりょ）する=to hold back | 見学（けんがく）する=to visit to learn |
 研究（けんきゅう）する=to research | 卒業（そつぎょう）する=to graduate | 入学（にゅうがく）する=to enter (a school) |
 輸出（ゆしゅつ）する=to export | 輸入（ゆにゅう）する=to import | 故障（こしょう）する=to break down`);
addVocab('iadj', 4, `浅（あさ）い=shallow | 美（うつく）しい=beautiful | 嬉（うれ）しい=happy, glad | 偉（えら）い=great, admirable |
 おかしい=funny; strange | 固（かた）い=hard, firm | 悲（かな）しい=sad | 厳（きび）しい=strict | 細（こま）かい=fine, detailed |
 怖（こわ）い=scary | 寂（さび）しい=lonely | すごい=amazing | 素晴（すば）らしい=wonderful | 正（ただ）しい=correct |
 苦（にが）い=bitter | 眠（ねむ）い=sleepy | 恥（は）ずかしい=embarrassed | ひどい=terrible | 深（ふか）い=deep |
 優（やさ）しい=kind, gentle | 柔（やわ）らかい=soft | 珍（めずら）しい=rare, unusual | 硬（かた）い=hard, stiff | 臭（くさ）い=smelly |
 気持（きも）ちいい=pleasant | 汚（きたな）い=dirty | うまい=tasty; skilful`);
addVocab('naadj', 4, `安全（あんぜん）=safe | 危険（きけん）=dangerous | 自由（じゆう）=free | 十分（じゅうぶん）=enough | 熱心（ねっしん）=enthusiastic |
 残念（ざんねん）=a pity | 無理（むり）=impossible, unreasonable | 必要（ひつよう）=necessary | 特別（とくべつ）=special |
 普通（ふつう）=ordinary | 変（へん）=strange | 確（たし）か=certain | 丁寧（ていねい）=polite, careful | 不便（ふべん）=inconvenient |
 適当（てきとう）=suitable; half-hearted | 真面目（まじめ）=serious, earnest | 盛（さか）ん=thriving, popular | 大事（だいじ）=important |
 複雑（ふくざつ）=complicated | 得意（とくい）=good at, strong point | 苦手（にがて）=weak at | 素敵（すてき）=lovely | 楽（らく）=easy, comfortable |
 心配（しんぱい）=worried | 急（きゅう）=sudden; urgent | 自然（しぜん）=natural`);
addVocab('adverbs', 4, `必（かなら）ず=without fail | 決（けっ）して=never (with negative) | 是非（ぜひ）=by all means | 随分（ずいぶん）=quite, very |
 大体（だいたい）=mostly, about | 特（とく）に=especially | ほとんど=almost | 初（はじ）め=beginning | 非常（ひじょう）に=extremely |
 別（べつ）に=not particularly | 間（ま）もなく=soon | 一生懸命（いっしょうけんめい）=as hard as one can | しっかり=firmly, properly |
 そろそろ=it's about time | なかなか=quite; not easily (with negative) | はっきり=clearly | もし=if | もちろん=of course |
 やっと=at last | やはり=as expected | 例（たと）えば=for example | きっと=surely | ずっと=all along; by far | すっかり=completely |
 だいぶ=considerably | ちっとも=not at all (with negative) | ちゃんと=properly | どんどん=quickly, steadily | もうすぐ=soon |
 急（きゅう）に=suddenly | たまに=occasionally | さっき=a little while ago | それで=and so | それに=besides | だから=so, therefore |
 あるいは=or | または=or | けれど=but | すると=then, thereupon | 実（じつ）は=actually | 一度（いちど）=once | 全然（ぜんぜん）=not at all`);
addVocab('phrases', 4, `お待（ま）たせしました=sorry to keep you waiting | お先（さき）に失礼（しつれい）します=excuse me for leaving first |
 お疲（つか）れ様（さま）でした=thanks for your hard work | 申（もう）し訳（わけ）ありません=I'm very sorry |
 かしこまりました=certainly (staff) | お世話（せわ）になりました=thank you for your help | おめでとうございます=congratulations |
 お邪魔（じゃま）します=sorry to intrude | よろしくお願（ねが）いします=I'm counting on you | 久（ひさ）しぶりですね=long time no see`);
