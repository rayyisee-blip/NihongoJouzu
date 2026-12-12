/* ============================================================
   N4 LESSONS 26–50 — the grammar of Minna no Nihongo II, in the same
   shape as lessons 1–25: each lesson adds a LESSONS entry (four quiz
   questions and capstone sentences) and a TEXTBOOK entry (vocabulary
   and patterns with example sentences). Loaded after lessons-data.js
   and reference-data.js, before storage.js, which builds its question
   pool from LESSONS when it loads.
   Example sentences put spaces between phrases: the sentence-ordering
   drill (並べ替え) splits on them.
   ============================================================ */
const LAST_LESSON = 50;
const N5_LAST_LESSON = 25;

const N4_LESSONS = [
{n:26,title:"〜んです / 〜ていただけませんか",topic:"Explaining and asking with んです, polite requests",
 vocab:[["見（み）に 行（い）きます","to go and see"],["遅刻（ちこく）します","to be late"],["ごみ","rubbish"],["出（だ）します","to put out (rubbish)"],["燃（も）える ごみ","burnable rubbish"],["場所（ばしょ）","place"],["連絡（れんらく）します","to contact"],["道（みち）","road, way"]],
 patterns:[
  {title:"〜んです",explain:"Plain form + んです (な-adj/noun + なんです) explains or asks for an explanation. どうしたんですか asks what happened; the reply gives the reason with 〜んです.",
   ex:[["どうして 遅（おく）れたんですか。","Why were you late?"],["電車（でんしゃ）が 止（と）まったんです。","(Because) the train stopped."],["頭（あたま）が 痛（いた）いんです。","(The thing is,) I have a headache."]]},
  {title:"〜んですが、〜ていただけませんか",explain:"Start with the situation (〜んですが) and then ask politely with て-form + いただけませんか (could you please...?).",
   ex:[["日本語（にほんご）で 手紙（てがみ）を 書（か）いたんですが、 見（み）て いただけませんか。","I wrote a letter in Japanese; could you look at it for me?"],["ごみを 出（だ）したいんですが、 どこに 出（だ）したら いいですか。","I want to put out the rubbish; where should I put it?"]]}],
 q:[
  {type:"grammar",prompt:"どうしたんですか。……頭（あたま）が 痛（いた）い ___。",choices:["んです","ます","です","でした"],a:0,note:"〜んです gives the reason or the situation in answer to どうしたんですか."},
  {type:"grammar",prompt:"Choose the polite request: \"Could you teach me how to use this?\"",choices:["使（つか）い方（かた）を 教（おし）えて いただけませんか。","使（つか）い方（かた）を 教（おし）えましょうか。","使（つか）い方（かた）を 教（おし）えても いいですか。","使（つか）い方（かた）を 教（おし）えて います。"],a:0,note:"て-form + いただけませんか = could you please... (very polite)."},
  {type:"structure",prompt:"な-adjective + んです: \"It's quiet, you see.\"",choices:["静（しず）かなんです。","静（しず）かんです。","静（しず）かだんです。","静（しず）かのんです。"],a:0,note:"Nouns and な-adjectives take な before んです: 静かなんです、学生なんです."},
  {type:"vocab",prompt:"「遅刻（ちこく）します」means:",choices:["to be late","to cancel","to wait","to hurry"],a:0,note:"遅刻する = to be late (for school or work)."}],
 cap:[
  {en:"Why didn't you come yesterday? — I had a fever.",jp:"昨日（きのう） どうして 来（こ）なかったんですか。……熱（ねつ）が あったんです。",note:"Asking for a reason and giving one, both with 〜んです."},
  {en:"I'd like to go to Kyoto; could you tell me a good hotel?",jp:"京都（きょうと）へ 行（い）きたいんですが、 いい ホテルを 教（おし）えて いただけませんか。",note:"〜んですが sets up the situation, then 〜ていただけませんか asks politely."},
  {en:"Where should I put out the burnable rubbish?",jp:"燃（も）える ごみは どこに 出（だ）したら いいですか。",note:"〜たら いいですか asks for advice: what should I do?"},
  {en:"Is it your birthday today? That's why there's a cake.",jp:"今日（きょう）は 誕生日（たんじょうび）なんですか。それで ケーキが あるんですね。",note:"Noun + なんです; 〜んですね shows you've understood the situation."}]},
{n:27,title:"可能形 / 見える・聞こえる",topic:"Potential verbs: can do; things you can see and hear",
 vocab:[["見（み）えます","can be seen"],["聞（き）こえます","can be heard"],["できます","to be made, be completed"],["飼（か）います","to keep (a pet)"],["建（た）てます","to build"],["走（はし）ります","to run"],["しか","only (with negative)"],["はっきり","clearly"]],
 patterns:[
  {title:"可能形（かのうけい）",explain:"Group 1: change -u to -eru (書く→書ける, 話す→話せる). Group 2: -る → -られる (食べる→食べられる). する→できる, 来る→来られる. The object usually takes が.",
   ex:[["私（わたし）は 日本語（にほんご）が 少（すこ）し 話（はな）せます。","I can speak a little Japanese."],["刺身（さしみ）が 食（た）べられますか。","Can you eat sashimi?"],["この アパートでは 犬（いぬ）が 飼（か）えません。","You can't keep a dog in this flat."]]},
  {title:"見えます・聞こえます / 〜しか〜ない",explain:"見える and 聞こえる mean something naturally comes into view or into hearing, without trying. しか + negative means only.",
   ex:[["窓（まど）から 富士山（ふじさん）が 見（み）えます。","You can see Mt Fuji from the window."],["隣（となり）の 部屋（へや）から ピアノの 音（おと）が 聞（き）こえます。","I can hear a piano from the next room."],["ひらがなしか 書（か）けません。","I can only write hiragana."]]}],
 q:[
  {type:"grammar",prompt:"Potential form of 泳（およ）ぐ:",choices:["泳（およ）げる","泳（およ）がれる","泳（およ）げられる","泳（およ）ぎる"],a:0,note:"Group 1: change the final -u to -e and add る: 泳ぐ → 泳げる."},
  {type:"grammar",prompt:"ここから 海（うみ）___ 見（み）えます。",choices:["が","を","で","に"],a:0,note:"見える and potential verbs take が for the thing seen or done."},
  {type:"structure",prompt:"\"I can only eat a little.\"",choices:["少（すこ）ししか 食（た）べられません。","少（すこ）ししか 食（た）べられます。","少（すこ）しだけ 食（た）べられません。","少（すこ）しも 食（た）べられます。"],a:0,note:"しか always takes a negative verb."},
  {type:"vocab",prompt:"Potential form of 来（く）る:",choices:["来（こ）られる","来（き）れる","来（く）られる","来（こ）させる"],a:0,note:"来る → 来られる (こられる). Casual speech often drops ら: 来れる."}],
 cap:[
  {en:"Can you read this kanji?",jp:"この 漢字（かんじ）が 読（よ）めますか。",note:"Potential 読める with が for the object."},
  {en:"From my room you can see the sea.",jp:"私（わたし）の 部屋（へや）から 海（うみ）が 見（み）えます。",note:"見える: the view comes to you naturally."},
  {en:"I can only swim 50 metres.",jp:"50メートルしか 泳（およ）げません。",note:"しか + negative = only."},
  {en:"A new supermarket has been built near the station.",jp:"駅（えき）の 近（ちか）くに 新（あたら）しい スーパーが できました。",note:"できる also means to be built or to come into being."}]},
{n:28,title:"〜ながら / 〜し、〜し",topic:"Doing two things at once, habits, listing reasons",
 vocab:[["売（う）れます","to sell (well)"],["踊（おど）ります","to dance"],["かみます","to chew"],["選（えら）びます","to choose"],["通（かよ）います","to commute, attend"],["経験（けいけん）","experience"],["給料（きゅうりょう）","salary"],["それに","besides"]],
 patterns:[
  {title:"〜ながら",explain:"ます-stem + ながら = while doing: two actions by the same person at the same time. The main action comes last.",
   ex:[["音楽（おんがく）を 聞（き）きながら 勉強（べんきょう）します。","I study while listening to music."],["働（はたら）きながら 大学（だいがく）に 通（かよ）って います。","I attend university while working."]]},
  {title:"〜し、〜し / 〜ています (habit)",explain:"Plain form + し lists reasons: X, and Y too. 〜ています also describes a habit or something done regularly.",
   ex:[["この 店（みせ）は 安（やす）いし、 おいしいし、 よく 来（き）ます。","This shop is cheap and tasty, so I come often."],["毎朝（まいあさ） ジョギングを して います。","I go jogging every morning."]]}],
 q:[
  {type:"grammar",prompt:"テレビを 見（み）___ ご飯（はん）を 食（た）べます。",choices:["ながら","たり","てから","まえに"],a:0,note:"ます-stem + ながら: two actions at the same time."},
  {type:"grammar",prompt:"この 部屋（へや）は 広（ひろ）い___、 明（あか）るい___、 気（き）に 入（い）って います。",choices:["し / し","と / と","や / や","から / から"],a:0,note:"〜し、〜し lists several reasons."},
  {type:"structure",prompt:"Which sentence describes a habit?",choices:["毎晩（まいばん） 日記（にっき）を 書（か）いて います。","今（いま） 日記（にっき）を 書（か）きました。","日記（にっき）を 書（か）きたいです。","日記（にっき）を 書（か）きましょう。"],a:0,note:"毎晩 + 〜ています = a regular habit."},
  {type:"vocab",prompt:"「給料（きゅうりょう）」means:",choices:["salary","experience","holiday","price"],a:0,note:"給料 = salary, pay."}],
 cap:[
  {en:"I listen to the radio while I drive.",jp:"運転（うんてん）しながら ラジオを 聞（き）きます。",note:"The main action (聞きます) comes last."},
  {en:"This job pays well, and it's interesting too.",jp:"この 仕事（しごと）は 給料（きゅうりょう）も いいし、 おもしろいです。",note:"〜し adds a reason; も often comes with it."},
  {en:"My younger sister is going to a cooking school.",jp:"妹（いもうと）は 料理（りょうり）教室（きょうしつ）に 通（かよ）って います。",note:"通っている: attending regularly."},
  {en:"It's raining and I have no umbrella, so I'll take a taxi.",jp:"雨（あめ）も 降（ふ）って いるし、 傘（かさ）も ないし、 タクシーで 帰（かえ）ります。",note:"Two reasons with 〜し、〜し."}]},
{n:29,title:"〜ています (state) / 〜てしまいます",topic:"Describing states; finishing completely, regret",
 vocab:[["開（あ）きます","to open (intr.)"],["閉（し）まります","to close (intr.)"],["つきます","to come on (light)"],["消（き）えます","to go out (light)"],["壊（こわ）れます","to break"],["割（わ）れます","to break (glass)"],["汚（よご）れます","to get dirty"],["忘（わす）れ物（もの）","something left behind"]],
 patterns:[
  {title:"自動詞（じどうし） + ています",explain:"An intransitive verb in 〜ています describes the state left after a change: the window is open, the light is on.",
   ex:[["窓（まど）が 開（あ）いて います。","The window is open."],["この いすは 壊（こわ）れて います。","This chair is broken."]]},
  {title:"〜てしまいます",explain:"て-form + しまう: (1) to finish something completely; (2) to do something by accident, with regret.",
   ex:[["宿題（しゅくだい）は もう やって しまいました。","I've already finished all my homework."],["電車（でんしゃ）に 傘（かさ）を 忘（わす）れて しまいました。","I left my umbrella on the train (oh no)."]]}],
 q:[
  {type:"grammar",prompt:"電気（でんき）が ___ います。(The light is on.)",choices:["ついて","つけて","つく","ついた"],a:0,note:"Intransitive つく + ている = the state of being on."},
  {type:"grammar",prompt:"財布（さいふ）を なくして ___。(I've lost my wallet — oh no.)",choices:["しまいました","おきました","ありました","みました"],a:0,note:"〜てしまいました shows regret."},
  {type:"structure",prompt:"\"The shop is closed.\"",choices:["店（みせ）が 閉（し）まって います。","店（みせ）を 閉（し）めて います。","店（みせ）が 閉（し）めて あります。","店（みせ）に 閉（し）まります。"],a:0,note:"閉まる (intransitive) + ている for the state."},
  {type:"vocab",prompt:"「割（わ）れます」is used for:",choices:["glass or plates breaking","paper tearing","a machine breaking down","a light going out"],a:0,note:"割れる: glass, plates, eggs. 壊れる: machines and things in general."}],
 cap:[
  {en:"The door isn't locked.",jp:"ドアに かぎが かかって いません。",note:"かぎが かかる: to be locked."},
  {en:"I've already read all of this book.",jp:"この 本（ほん）は もう 全部（ぜんぶ） 読（よ）んで しまいました。",note:"〜てしまう: completely finished."},
  {en:"My bag got dirty in the rain.",jp:"雨（あめ）で かばんが 汚（よご）れて しまいました。",note:"Accident + regret."},
  {en:"Did you leave something on the train?",jp:"電車（でんしゃ）に 何（なに）か 忘（わす）れ物（もの）を したんですか。",note:"忘れ物を する = leave something behind."}]},
{n:30,title:"〜てあります / 〜ておきます",topic:"Things left done on purpose; doing in advance",
 vocab:[["はります","to stick, put up"],["掛（か）けます","to hang"],["飾（かざ）ります","to decorate"],["並（なら）べます","to line up"],["しまいます","to put away"],["予定表（よていひょう）","schedule"],["準備（じゅんび）","preparation"],["そのままに します","to leave as it is"]],
 patterns:[
  {title:"他動詞（たどうし） + てあります",explain:"A transitive verb + てある says something was done on purpose and the result remains: the calendar has been put up. The thing takes が.",
   ex:[["壁（かべ）に カレンダーが 掛（か）けて あります。","A calendar has been hung on the wall."],["机（つくえ）の 上（うえ）に メモが 置（お）いて あります。","A memo has been left on the desk."]]},
  {title:"〜ておきます",explain:"て-form + おく: do something in advance, as preparation, or leave it in a state.",
   ex:[["旅行（りょこう）の 前（まえ）に ホテルを 予約（よやく）して おきます。","I'll book the hotel before the trip."],["使（つか）った はさみは 元（もと）の 所（ところ）に 戻（もど）して おいて ください。","Please put the scissors back where they were."]]}],
 q:[
  {type:"grammar",prompt:"入口（いりぐち）に 地図（ちず）が はって ___。",choices:["あります","おきます","います","しまいます"],a:0,note:"Transitive verb + てある: put there on purpose and still there."},
  {type:"grammar",prompt:"パーティーの 前（まえ）に 飲（の）み物（もの）を 買（か）って ___。",choices:["おきます","あります","います","みます"],a:0,note:"〜ておく: do in advance."},
  {type:"structure",prompt:"\"The window has been left open (on purpose).\"",choices:["窓（まど）が 開（あ）けて あります。","窓（まど）が 開（あ）いて おきます。","窓（まど）を 開（あ）けて あります。","窓（まど）が 開（あ）けて います。"],a:0,note:"〜てある uses が and the transitive verb 開ける."},
  {type:"vocab",prompt:"「飾（かざ）ります」means:",choices:["to decorate","to hang","to line up","to put away"],a:0,note:"飾る = to decorate, display."}],
 cap:[
  {en:"The schedule is put up on the wall.",jp:"予定表（よていひょう）は 壁（かべ）に はって あります。",note:"Topic は replaces が here."},
  {en:"I'll read the materials before the meeting.",jp:"会議（かいぎ）の 前（まえ）に 資料（しりょう）を 読（よ）んで おきます。",note:"Preparation with 〜ておく."},
  {en:"Leave it as it is; I'll use it later.",jp:"後（あと）で 使（つか）いますから、 そのままに して おいて ください。",note:"〜ておいてください: leave it in that state."},
  {en:"Flowers have been put out on the table.",jp:"テーブルに 花（はな）が 飾（かざ）って あります。",note:"Someone decorated it; the result remains."}]},
{n:31,title:"意向形（いこうけい） / 〜つもりです",topic:"Volitional form; intentions and plans",
 vocab:[["続（つづ）けます","to continue"],["見（み）つけます","to find"],["受（う）けます","to take (an exam)"],["申（もう）し込（こ）みます","to apply"],["休憩（きゅうけい）します","to take a break"],["留学（りゅうがく）します","to study abroad"],["将来（しょうらい）","the future"],["予定（よてい）","plan"]],
 patterns:[
  {title:"意向形（いこうけい） / 〜（よ）うと思っています",explain:"Volitional: group 1 -u → -ou (行く→行こう); group 2 -る → -よう (食べる→食べよう); する→しよう, 来る→来よう. It is the casual 'let's', and with と思っています it means I'm planning to.",
   ex:[["ちょっと 休（やす）もう。","Let's take a little break."],["来年（らいねん） 日本（にほん）へ 留学（りゅうがく）しようと 思（おも）って います。","I'm thinking of studying in Japan next year."]]},
  {title:"〜つもりです / 〜予定です",explain:"Dictionary or ない-form + つもりです = I intend (not) to. Noun の / dictionary form + 予定です = it is scheduled.",
   ex:[["夏休（なつやす）みは 国（くに）へ 帰（かえ）る つもりです。","I intend to go home in the summer holidays."],["会議（かいぎ）は 3時（じ）に 終（お）わる 予定です。","The meeting is scheduled to end at three."]]}],
 q:[
  {type:"grammar",prompt:"Volitional form of 待（ま）つ:",choices:["待（ま）とう","待（ま）ちよう","待（ま）てよう","待（ま）とうと"],a:0,note:"Group 1: -u → -ou: 待つ → 待とう."},
  {type:"grammar",prompt:"もう たばこは 吸（す）わない ___ です。",choices:["つもり","予定（よてい）","よう","ため"],a:0,note:"ない-form + つもりです = I intend not to."},
  {type:"structure",prompt:"\"I'm thinking of buying a car.\"",choices:["車（くるま）を 買（か）おうと 思（おも）って います。","車（くるま）を 買（か）うと 思（おも）って います。","車（くるま）を 買（か）おう つもりです。","車（くるま）を 買（か）いたいと 予定（よてい）です。"],a:0,note:"Volitional + と思っています."},
  {type:"vocab",prompt:"「申（もう）し込（こ）みます」means:",choices:["to apply","to continue","to find","to take a break"],a:0,note:"申し込む = to apply, sign up."}],
 cap:[
  {en:"I'm planning to take the N4 in July.",jp:"7月（がつ）に N4を 受（う）けようと 思（おも）って います。",note:"Volitional + と思っています for a plan."},
  {en:"I intend to keep studying Japanese in the future too.",jp:"将来（しょうらい）も 日本語（にほんご）の 勉強（べんきょう）を 続（つづ）ける つもりです。",note:"Dictionary form + つもりです."},
  {en:"The plane is due to arrive at 10.",jp:"飛行機（ひこうき）は 10時（じ）に 着（つ）く 予定です。",note:"予定です for a schedule."},
  {en:"It's late, so let's go home.",jp:"もう 遅（おそ）いから、 帰（かえ）ろう。",note:"Casual volitional = let's."}]},
{n:32,title:"〜たほうがいい / 〜でしょう / 〜かもしれません",topic:"Advice; predictions; possibility",
 vocab:[["運動（うんどう）します","to exercise"],["心配（しんぱい）します","to worry"],["無理（むり）を します","to overdo it"],["晴（は）れます","to clear up"],["曇（くも）ります","to cloud over"],["治（なお）ります","to get better"],["きっと","surely"],["もしかしたら","perhaps"]],
 patterns:[
  {title:"〜たほうがいいです / 〜ないほうがいいです",explain:"た-form + ほうがいい = you'd better; ない-form + ほうがいい = you'd better not.",
   ex:[["熱（ねつ）が ある ときは、 早（はや）く 寝（ね）た ほうが いいですよ。","When you have a fever, you'd better go to bed early."],["無理（むり）を しない ほうが いいです。","You'd better not overdo it."]]},
  {title:"〜でしょう / 〜かもしれません",explain:"Plain form + でしょう = probably (forecasts, guesses). Plain form + かもしれません = might, maybe (less sure). な-adj/noun drop だ.",
   ex:[["明日（あした）は 雨（あめ）が 降（ふ）るでしょう。","It will probably rain tomorrow."],["道（みち）が 込（こ）んで いるから、 遅（おく）れるかもしれません。","The roads are busy, so I might be late."]]}],
 q:[
  {type:"grammar",prompt:"疲（つか）れて いるなら、 休（やす）んだ ___ いいですよ。",choices:["ほうが","ことが","ために","ように"],a:0,note:"た-form + ほうがいい = you'd better."},
  {type:"grammar",prompt:"Which is the least certain?",choices:["雪（ゆき）が 降（ふ）るかもしれません。","雪（ゆき）が 降（ふ）るでしょう。","きっと 雪（ゆき）が 降（ふ）ります。","雪（ゆき）が 降（ふ）ります。"],a:0,note:"かもしれません = maybe; でしょう = probably; きっと = surely."},
  {type:"structure",prompt:"\"He is probably busy.\"",choices:["彼（かれ）は 忙（いそが）しいでしょう。","彼（かれ）は 忙（いそが）しいだでしょう。","彼（かれ）は 忙（いそが）しかったほうがいい。","彼（かれ）は 忙（いそが）しくでしょう。"],a:0,note:"い-adjective + でしょう directly."},
  {type:"vocab",prompt:"「曇（くも）ります」means:",choices:["to cloud over","to clear up","to snow","to get cold"],a:0,note:"曇る = to become cloudy."}],
 cap:[
  {en:"You'd better not drink cold water when you have a cold.",jp:"風邪（かぜ）の ときは、 冷（つめ）たい 水（みず）を 飲（の）まない ほうが いいです。",note:"ない-form + ほうがいい."},
  {en:"Tomorrow will probably be cloudy, then clear.",jp:"明日（あした）は 曇（くも）りのち 晴（は）れでしょう。",note:"Weather forecasts use でしょう."},
  {en:"Maybe he's forgotten.",jp:"もしかしたら 彼（かれ）は 忘（わす）れたかもしれません。",note:"もしかしたら often comes with かもしれません."},
  {en:"Don't worry; you'll surely pass.",jp:"心配（しんぱい）しないで ください。きっと 合格（ごうかく）するでしょう。",note:"きっと + でしょう: strong guess."}]},
{n:33,title:"命令形（めいれいけい）・禁止形（きんしけい） / 〜と読みます",topic:"Commands and prohibitions; signs and their meaning",
 vocab:[["逃（に）げます","to run away"],["騒（さわ）ぎます","to make noise"],["守（まも）ります","to keep, obey"],["止（と）まれ","stop (sign)"],["立入禁止（たちいりきんし）","keep out"],["使用中（しようちゅう）","in use"],["意味（いみ）","meaning"],["伝（つた）えます","to pass on (a message)"]],
 patterns:[
  {title:"命令形 / 禁止形",explain:"Imperative: group 1 -u → -e (行く→行け), group 2 -る → -ろ (見る→見ろ), する→しろ, 来る→来い. Prohibitive: dictionary form + な (行くな). Blunt: used on signs, in emergencies, and by coaches.",
   ex:[["危（あぶ）ない！ 逃（に）げろ！","Danger! Run!"],["ここで 写真（しゃしん）を 撮（と）るな。","Don't take photos here."]]},
  {title:"〜と読みます / 〜という意味です / 〜と伝えていただけませんか",explain:"と quotes: XはYと読みます (X is read Y), Xは「…」という意味です (X means …), 〜と伝えてください (please tell them that …).",
   ex:[["この 漢字（かんじ）は 何（なん）と 読（よ）むんですか。","How do you read this kanji?"],["「止（と）まれ」は 車（くるま）を 止（と）めろという 意味（いみ）です。","「止まれ」 means stop your car."],["田中（たなか）さんに 会議（かいぎ）は 3時（じ）からだと 伝（つた）えて いただけませんか。","Could you tell Tanaka-san the meeting is from three?"]]}],
 q:[
  {type:"grammar",prompt:"Imperative form of 急（いそ）ぐ:",choices:["急（いそ）げ","急（いそ）ぎろ","急（いそ）げろ","急（いそ）がない"],a:0,note:"Group 1: -u → -e: 急ぐ → 急げ."},
  {type:"grammar",prompt:"Prohibitive (don't!) of 触（さわ）る:",choices:["触（さわ）るな","触（さわ）れ","触（さわ）らな","触（さわ）らないな"],a:0,note:"Dictionary form + な = don't."},
  {type:"structure",prompt:"\"What does this sign mean?\"",choices:["この マークは どういう 意味（いみ）ですか。","この マークは 何（なに）を 意味（いみ）ですか。","この マークは どう 意味（いみ）しますか。","この マークの 意味（いみ）は 何（なん）と 読（よ）みますか。"],a:0,note:"どういう意味ですか asks for the meaning."},
  {type:"vocab",prompt:"「立入禁止（たちいりきんし）」means:",choices:["keep out","no smoking","stop","in use"],a:0,note:"立入禁止 = no entry."}],
 cap:[
  {en:"\"Don't run\" is written here.",jp:"ここに 「走（はし）るな」と 書（か）いて あります。",note:"Prohibitive form quoted with と."},
  {en:"How do you read this word?",jp:"この 言葉（ことば）は 何（なん）と 読（よ）みますか。",note:"何と読みますか asks the reading."},
  {en:"Could you tell Yamada-san that I'll be late?",jp:"山田（やまだ）さんに 少（すこ）し 遅（おく）れると 伝（つた）えて いただけませんか。",note:"Quote + と伝える."},
  {en:"The coach shouted \"Run!\"",jp:"コーチは 「走（はし）れ！」と 言（い）いました。",note:"Imperative in a quoted shout."}]},
{n:34,title:"〜とおりに / 〜たあとで / 〜て・〜ないで",topic:"Following instructions; after doing; with or without",
 vocab:[["組（く）み立（た）てます","to assemble"],["線（せん）","line"],["説明書（せつめいしょ）","instructions"],["図（ず）","diagram"],["折（お）ります","to fold"],["かけます","to pour (sauce)"],["しょうゆ","soy sauce"],["わかりました","understood"]],
 patterns:[
  {title:"〜とおりに",explain:"Plain past/dictionary form or noun の + とおりに = in the same way as: do it as I did, as written.",
   ex:[["私（わたし）が やった とおりに、 やって ください。","Please do it the way I did."],["説明書（せつめいしょ）の とおりに 組（く）み立（た）てました。","I assembled it following the instructions."]]},
  {title:"〜たあとで / 〜て・〜ないで",explain:"た-form or noun の + あとで = after. て-form / ない-form + で says how you do the main action: with or without something.",
   ex:[["仕事（しごと）が 終（お）わった あとで、 飲（の）みに 行（い）きませんか。","Shall we go for a drink after work finishes?"],["しょうゆを かけないで 食（た）べます。","I eat it without soy sauce."],["傘（かさ）を 持（も）たないで 出（で）かけました。","I went out without an umbrella."]]}],
 q:[
  {type:"grammar",prompt:"先生（せんせい）が 言（い）った ___ 書（か）いて ください。",choices:["とおりに","あとで","までに","ように"],a:0,note:"〜とおりに = exactly as."},
  {type:"grammar",prompt:"朝（あさ）ご飯（はん）を 食（た）べ___ 学校（がっこう）へ 来（き）ました。(without eating)",choices:["ないで","なくて","なかった","ずに"],a:0,note:"ない-form + で = without doing. (〜ずに means the same but is not one of the N4 textbook forms here.)"},
  {type:"structure",prompt:"\"After the meeting, please call me.\"",choices:["会議（かいぎ）の あとで、 電話（でんわ）して ください。","会議（かいぎ）の あとに、 電話（でんわ）しました ください。","会議（かいぎ）あとで、 電話（でんわ）して ください。","会議（かいぎ）を あとで、 電話（でんわ）して ください。"],a:0,note:"Noun + の + あとで."},
  {type:"vocab",prompt:"「組（く）み立（た）てます」means:",choices:["to assemble","to fold","to measure","to repair"],a:0,note:"組み立てる = to put together."}],
 cap:[
  {en:"Please fold it along the line.",jp:"線（せん）の とおりに 折（お）って ください。",note:"Noun の とおりに."},
  {en:"After I bathe, I drink a glass of milk.",jp:"お風呂（ふろ）に 入（はい）った あとで、 牛乳（ぎゅうにゅう）を 1杯（ぱい） 飲（の）みます。",note:"た-form + あとで."},
  {en:"I went to bed without brushing my teeth.",jp:"歯（は）を 磨（みが）かないで 寝（ね）て しまいました。",note:"ないで + てしまいました: regret."},
  {en:"Do it the way the diagram shows.",jp:"図（ず）の とおりに やって ください。",note:"Following a diagram."}]},
{n:35,title:"〜ば / 〜なら",topic:"Conditionals: if ...",
 vocab:[["咲（さ）きます","to bloom"],["変（か）わります","to change"],["困（こま）ります","to be in trouble"],["正（ただ）しい","correct"],["向（む）こう","over there, the other side"],["島（しま）","island"],["港（みなと）","port"],["近所（きんじょ）","neighbourhood"]],
 patterns:[
  {title:"〜ば (条件形（じょうけんけい）)",explain:"Group 1: -u → -eba (行く→行けば). Group 2: -る → -れば. い-adj: -い → -ければ. ない → なければ. な-adj/noun: なら. If the condition holds, the result follows.",
   ex:[["春（はる）に なれば、 桜（さくら）が 咲（さ）きます。","When spring comes, the cherry trees bloom."],["安（やす）ければ、 買（か）います。","If it's cheap, I'll buy it."],["急（いそ）がなければ、 間（ま）に合（あ）いませんよ。","If you don't hurry, you won't make it."]]},
  {title:"〜なら",explain:"Noun + なら: picking up something the other person said and giving advice about it. If it's X you want, then ...",
   ex:[["温泉（おんせん）に 行（い）きたいんですが。……温泉（おんせん）なら、 箱根（はこね）が いいですよ。","I'd like to go to a hot spring. — If it's hot springs, Hakone is good."],["パソコンなら、 駅前（えきまえ）の 店（みせ）が 安（やす）いです。","If it's a computer you want, the shop in front of the station is cheap."]]}],
 q:[
  {type:"grammar",prompt:"Conditional (ば) form of 高（たか）い:",choices:["高（たか）ければ","高（たか）いれば","高（たか）くば","高（たか）なら"],a:0,note:"い-adjective: drop い, add ければ."},
  {type:"grammar",prompt:"日本語（にほんご）の 本（ほん）を 探（さが）して います。……日本語（にほんご）の 本（ほん）___、 3階（かい）に ありますよ。",choices:["なら","ば","たら","と"],a:0,note:"Noun + なら picks up the other person's topic."},
  {type:"structure",prompt:"\"If you don't understand, please ask.\"",choices:["わからなければ、 聞（き）いて ください。","わかれば、 聞（き）いて ください。","わからないなら、 聞（き）きます ください。","わからなくば、 聞（き）いて ください。"],a:0,note:"ない → なければ."},
  {type:"vocab",prompt:"「困（こま）ります」means:",choices:["to be in trouble","to change","to bloom","to be correct"],a:0,note:"困る = to be troubled, at a loss."}],
 cap:[
  {en:"If you press this button, the door opens.",jp:"この ボタンを 押（お）せば、 ドアが 開（あ）きます。",note:"Group 1: 押す → 押せば."},
  {en:"If the weather is good, you can see the island over there.",jp:"天気（てんき）が よければ、 向（む）こうに 島（しま）が 見（み）えます。",note:"いい → よければ (irregular)."},
  {en:"If it's sushi, that shop near the port is good.",jp:"すしなら、 港（みなと）の 近（ちか）くの 店（みせ）が おいしいですよ。",note:"Advice with なら."},
  {en:"If you don't have time, you don't need to come.",jp:"時間（じかん）が なければ、 来（こ）なくても いいです。",note:"なければ + なくてもいい."}]},
{n:36,title:"〜ように / 〜ようになります / 〜ようにしています",topic:"Aims, changes in ability, making an effort",
 vocab:[["届（とど）きます","to arrive (a parcel)"],["出（で）ます","to attend"],["打（う）ちます","to type"],["貯金（ちょきん）します","to save money"],["太（ふと）ります","to gain weight"],["やせます","to lose weight"],["必（かなら）ず","without fail"],["ほとんど","almost"]],
 patterns:[
  {title:"〜ように",explain:"Dictionary/ない/potential form + ように = so that (a state or ability, not a deliberate action).",
   ex:[["早（はや）く 泳（およ）げるように、 毎日（まいにち） 練習（れんしゅう）して います。","I practise every day so that I can swim fast."],["忘（わす）れないように、 メモして ください。","Make a note so that you don't forget."]]},
  {title:"〜ようになります / 〜ようにしています",explain:"Potential/dictionary form + ようになる = come to be able to, come to do. ようにしている = make a point of doing.",
   ex:[["毎日（まいにち） 練習（れんしゅう）すれば、 泳（およ）げるように なります。","If you practise every day, you'll become able to swim."],["毎朝（まいあさ） 野菜（やさい）を 食（た）べるように して います。","I make a point of eating vegetables every morning."]]}],
 q:[
  {type:"grammar",prompt:"風邪（かぜ）を ひかない ___、 毎日（まいにち） 運動（うんどう）して います。",choices:["ように","ために","のに","なら"],a:0,note:"ない-form + ように = so as not to."},
  {type:"grammar",prompt:"日本（にほん）に 来（き）て、 納豆（なっとう）が 食（た）べられる ___ なりました。",choices:["ように","ことに","ために","そうに"],a:0,note:"Potential + ようになる = came to be able to."},
  {type:"structure",prompt:"\"I make a point of going to bed before 11.\"",choices:["11時（じ）までに 寝（ね）るように して います。","11時（じ）までに 寝（ね）るように なります。","11時（じ）までに 寝（ね）る つもりに します。","11時（じ）までに 寝（ね）る ために います。"],a:0,note:"〜ようにしている: a deliberate habit."},
  {type:"vocab",prompt:"「貯金（ちょきん）します」means:",choices:["to save money","to spend money","to lend money","to exchange money"],a:0,note:"貯金する = to save money."}],
 cap:[
  {en:"Please speak loudly so everyone can hear.",jp:"みんなに 聞（き）こえるように、 大（おお）きい 声（こえ）で 話（はな）して ください。",note:"Non-deliberate verb 聞こえる + ように."},
  {en:"I've come to be able to read the newspaper a little.",jp:"新聞（しんぶん）が 少（すこ）し 読（よ）めるように なりました。",note:"Change in ability."},
  {en:"I try to come to the meeting without fail.",jp:"会議（かいぎ）には 必（かなら）ず 出（で）るように して います。",note:"Making a point of doing."},
  {en:"I'm saving money so that I can buy a house.",jp:"家（いえ）が 買（か）えるように、 貯金（ちょきん）して います。",note:"Potential + ように."}]},
{n:37,title:"受身（うけみ）",topic:"The passive: being affected by someone else's action",
 vocab:[["ほめます","to praise"],["しかります","to scold"],["誘（さそ）います","to invite"],["頼（たの）みます","to ask, request"],["注意（ちゅうい）します","to warn"],["踏（ふ）みます","to step on"],["盗（ぬす）みます","to steal"],["発明（はつめい）します","to invent"]],
 patterns:[
  {title:"受身形の作り方 / Nに〜られます",explain:"Group 1: -u → -areru (書く→書かれる, 言う→言われる). Group 2: -る → -られる. する→される, 来る→来られる. The person doing it takes に.",
   ex:[["私（わたし）は 先生（せんせい）に ほめられました。","I was praised by my teacher."],["電車（でんしゃ）で 足（あし）を 踏（ふ）まれました。","I had my foot stepped on in the train."],["弟（おとうと）に 時計（とけい）を 壊（こわ）されました。","My watch was broken by my younger brother."]]},
  {title:"N（もの）が 〜られます / Nによって",explain:"Facts about things are often passive: X is made, held, spoken. The creator of a work takes によって.",
   ex:[["この 車（くるま）は 日本（にほん）で 作（つく）られて います。","This car is made in Japan."],["電話（でんわ）は ベルによって 発明（はつめい）されました。","The telephone was invented by Bell."]]}],
 q:[
  {type:"grammar",prompt:"Passive of 呼（よ）ぶ:",choices:["呼（よ）ばれる","呼（よ）べる","呼（よ）ばせる","呼（よ）ばられる"],a:0,note:"Group 1: -u → -areru: 呼ぶ → 呼ばれる."},
  {type:"grammar",prompt:"私（わたし）は 母（はは）___ しかられました。",choices:["に","を","が","で"],a:0,note:"In the passive, the doer takes に."},
  {type:"structure",prompt:"\"My bag was stolen on the train.\"",choices:["電車（でんしゃ）で かばんを 盗（ぬす）まれました。","電車（でんしゃ）で かばんが 盗（ぬす）みました。","電車（でんしゃ）で かばんに 盗（ぬす）まれました。","電車（でんしゃ）で かばんを 盗（ぬす）ませました。"],a:0,note:"Suffering passive: (I) had my bag stolen — かばんを."},
  {type:"vocab",prompt:"「誘（さそ）います」means:",choices:["to invite","to praise","to scold","to warn"],a:0,note:"誘う = to invite (someone to do something)."}],
 cap:[
  {en:"I was invited to a party by a friend.",jp:"友達（ともだち）に パーティーに 誘（さそ）われました。",note:"Passive with に for the doer."},
  {en:"I was asked by my manager to make copies.",jp:"部長（ぶちょう）に コピーを 頼（たの）まれました。",note:"頼む → 頼まれる."},
  {en:"English is spoken in many countries.",jp:"英語（えいご）は いろいろな 国（くに）で 話（はな）されて います。",note:"Passive about a thing."},
  {en:"This temple was built 800 years ago.",jp:"この お寺（てら）は 800年（ねん）前（まえ）に 建（た）てられました。",note:"建てる → 建てられる."}]},
{n:38,title:"〜のは・〜のが・〜のを",topic:"Turning verbs into nouns with の",
 vocab:[["育（そだ）てます","to raise"],["運（はこ）びます","to carry"],["気（き）が つきます","to notice"],["片（かた）づけます","to tidy"],["趣味（しゅみ）","hobby"],["簡単（かんたん）","easy"],["苦手（にがて）","weak at"],["お知（し）らせ","notice"]],
 patterns:[
  {title:"〜のは〜です / 〜のが好きです",explain:"Plain form + の turns a phrase into a noun: 〜のは楽しい (doing ... is fun), 〜のが好き／上手／早い.",
   ex:[["絵（え）を かくのは 楽（たの）しいです。","Drawing pictures is fun."],["私（わたし）は 料理（りょうり）を 作（つく）るのが 好（す）きです。","I like cooking."],["妹（いもうと）は 歩（ある）くのが 速（はや）いです。","My younger sister walks fast."]]},
  {title:"〜のを忘れました / 〜のを知っていますか",explain:"の + を with 忘れる (forget to), 知る (know that), 見る／聞く (see/hear someone doing).",
   ex:[["電気（でんき）を 消（け）すのを 忘（わす）れました。","I forgot to turn off the light."],["田中（たなか）さんが 結婚（けっこん）したのを 知（し）って いますか。","Do you know that Tanaka-san got married?"]]}],
 q:[
  {type:"grammar",prompt:"字（じ）を 書（か）く___ 苦手（にがて）です。",choices:["のが","のを","のに","ので"],a:0,note:"〜のが 苦手 / 好き / 上手."},
  {type:"grammar",prompt:"かぎを かける___ 忘（わす）れました。",choices:["のを","のが","のは","のに"],a:0,note:"忘れる takes を: 〜のを忘れる = forget to."},
  {type:"structure",prompt:"\"Waking up early is hard.\"",choices:["早（はや）く 起（お）きるのは 大変（たいへん）です。","早（はや）く 起（お）きるのを 大変（たいへん）です。","早（はや）く 起（お）きるが 大変（たいへん）です。","早（はや）く 起（お）きるのに 大変（たいへん）です。"],a:0,note:"〜のは + adjective."},
  {type:"vocab",prompt:"「片（かた）づけます」means:",choices:["to tidy up","to raise","to carry","to notice"],a:0,note:"片づける = to tidy up, put in order."}],
 cap:[
  {en:"My hobby is collecting stamps.",jp:"私（わたし）の 趣味（しゅみ）は 切手（きって）を 集（あつ）めることです。",note:"Here こと, not の, is used before です."},
  {en:"Raising children is hard work.",jp:"子（こ）どもを 育（そだ）てるのは 大変（たいへん）です。",note:"〜のは + adjective."},
  {en:"I didn't notice that it was raining.",jp:"雨（あめ）が 降（ふ）って いるのに 気（き）が つきませんでした。",note:"〜のに気がつく = notice that."},
  {en:"I forgot to tell Yamada-san.",jp:"山田（やまだ）さんに 言（い）うのを 忘（わす）れました。",note:"〜のを忘れる."}]},
{n:39,title:"〜て・〜くて (原因) / 〜ので",topic:"Causes and feelings; giving reasons politely",
 vocab:[["びっくりします","to be surprised"],["がっかりします","to be disappointed"],["安心（あんしん）します","to be relieved"],["けんかします","to quarrel"],["離婚（りこん）します","to divorce"],["地震（じしん）","earthquake"],["火事（かじ）","fire"],["事故（じこ）","accident"]],
 patterns:[
  {title:"〜て・〜くて・〜で (cause)",explain:"て-form shows a cause for a feeling or a state that can't be helped: hearing the news, I was surprised. The second part is not a request or will.",
   ex:[["ニュースを 聞（き）いて、 びっくりしました。","I was surprised to hear the news."],["問題（もんだい）が 難（むずか）しくて、 わかりません。","The question is so hard I can't do it."],["地震（じしん）で ビルが 倒（たお）れました。","The building fell down in the earthquake."]]},
  {title:"〜ので",explain:"Plain form + ので (な-adj/noun + なので) gives a reason more softly and politely than から. Good for excuses and requests.",
   ex:[["用事（ようじ）が あるので、 お先（さき）に 失礼（しつれい）します。","I have something to do, so I'll leave first."],["日本語（にほんご）が わからないので、 英語（えいご）で 話（はな）して いただけませんか。","I don't understand Japanese, so could you speak in English?"]]}],
 q:[
  {type:"grammar",prompt:"試験（しけん）に 合格（ごうかく）___、 うれしいです。",choices:["して","すると","すれば","したら"],a:0,note:"て-form for the cause of a feeling."},
  {type:"grammar",prompt:"Which sounds the most polite as an excuse?",choices:["熱（ねつ）が あるので、 早退（そうたい）しても いいですか。","熱（ねつ）が あるから、 早退（そうたい）する。","熱（ねつ）が あって、 早退（そうたい）しても いいですか。","熱（ねつ）が あるのに、 早退（そうたい）しても いいですか。"],a:0,note:"ので is softer than から; て can't lead into a request."},
  {type:"structure",prompt:"\"The train stopped because of the accident.\"",choices:["事故（じこ）で 電車（でんしゃ）が 止（と）まりました。","事故（じこ）に 電車（でんしゃ）が 止（と）まりました。","事故（じこ）を 電車（でんしゃ）が 止（と）まりました。","事故（じこ）なので 電車（でんしゃ）が 止（と）めました。"],a:0,note:"Noun + で for a cause (accident, earthquake, illness)."},
  {type:"vocab",prompt:"「がっかりします」means:",choices:["to be disappointed","to be relieved","to be surprised","to be angry"],a:0,note:"がっかりする = to feel let down."}],
 cap:[
  {en:"I was relieved to hear the voice of my family.",jp:"家族（かぞく）の 声（こえ）を 聞（き）いて、 安心（あんしん）しました。",note:"て-form for the cause of a feeling."},
  {en:"The room is so small I can't put a bed in.",jp:"部屋（へや）が 狭（せま）くて、 ベッドが 置（お）けません。",note:"い-adj くて for a cause."},
  {en:"Many houses burned down in the fire.",jp:"火事（かじ）で 家（いえ）が たくさん 焼（や）けました。",note:"Noun + で for the cause."},
  {en:"There's a meeting tomorrow, so I can't take the day off.",jp:"明日（あした）は 会議（かいぎ）が あるので、 休（やす）めません。",note:"ので for a polite reason."}]},
{n:40,title:"〜か / 〜かどうか / 〜てみます",topic:"Embedded questions; trying something",
 vocab:[["数（かぞ）えます","to count"],["量（はか）ります","to measure, weigh"],["確（たし）かめます","to make sure"],["合（あ）います","to fit"],["出発（しゅっぱつ）します","to depart"],["到着（とうちゃく）します","to arrive"],["重（おも）さ","weight"],["サイズ","size"]],
 patterns:[
  {title:"疑問詞（ぎもんし）〜か / 〜かどうか",explain:"A question inside a sentence: question word + plain form + か (when, where, what ...). For yes/no questions use 〜かどうか (whether or not). な-adj/noun drop だ.",
   ex:[["パーティーが 何時（なんじ）に 始（はじ）まるか 知（し）って いますか。","Do you know what time the party starts?"],["忘（わす）れ物（もの）が ないかどうか、 もう 一度（いちど） 確（たし）かめて ください。","Please check once more whether anything has been left behind."]]},
  {title:"〜てみます",explain:"て-form + みる = try doing something to see what it's like.",
   ex:[["この 服（ふく）を 着（き）て みても いいですか。","May I try this on?"],["日本（にほん）の お酒（さけ）を 飲（の）んで みたいです。","I'd like to try Japanese sake."]]}],
 q:[
  {type:"grammar",prompt:"明日（あした） 晴（は）れる ___ わかりません。",choices:["かどうか","か","ので","のに"],a:0,note:"A yes/no question inside a sentence: 〜かどうか."},
  {type:"grammar",prompt:"この 靴（くつ）、 はいて ___ いいですか。",choices:["みても","おいても","あっても","しまっても"],a:0,note:"〜てみる = try doing."},
  {type:"structure",prompt:"\"I don't know where he lives.\"",choices:["彼（かれ）が どこに 住（す）んで いるか 知（し）りません。","彼（かれ）が どこに 住（す）んで いるかどうか 知（し）りません。","彼（かれ）が どこに 住（す）んで いますか 知（し）りません。","彼（かれ）が どこに 住（す）んで いるの 知（し）りません。"],a:0,note:"With a question word, use か (not かどうか)."},
  {type:"vocab",prompt:"「確（たし）かめます」means:",choices:["to make sure","to count","to measure","to fit"],a:0,note:"確かめる = to check, confirm."}],
 cap:[
  {en:"Please find out what time the flight arrives.",jp:"飛行機（ひこうき）が 何時（なんじ）に 到着（とうちゃく）するか 調（しら）べて ください。",note:"Question word + か inside the sentence."},
  {en:"I don't know whether the size fits.",jp:"サイズが 合（あ）うかどうか わかりません。",note:"Yes/no → かどうか."},
  {en:"Let's count how many people are coming.",jp:"何人（なんにん） 来（く）るか 数（かぞ）えて みましょう。",note:"Embedded question + てみる."},
  {en:"I tried making Japanese food for the first time.",jp:"初（はじ）めて 日本（にほん）料理（りょうり）を 作（つく）って みました。",note:"〜てみました: tried and saw."}]},
{n:41,title:"いただきます・くださいます・やります",topic:"Giving and receiving, up and down the social ladder",
 vocab:[["いただきます","to receive (humble)"],["くださいます","to give me (honorific)"],["やります","to give (to an inferior, animal, plant)"],["お祝（いわ）い","celebration gift"],["お見舞（みま）い","get-well visit or gift"],["招待（しょうたい）します","to invite"],["孫（まご）","grandchild"],["えさ","animal feed"]],
 patterns:[
  {title:"いただきます・くださいます・やります",explain:"From someone higher: 先生に〜をいただきました (I received) / 先生が〜をくださいました (they gave me). Down to a child, pet or plant: やります.",
   ex:[["私（わたし）は 部長（ぶちょう）に お土産（みやげ）を いただきました。","I received a souvenir from my manager."],["先生（せんせい）が 辞書（じしょ）を くださいました。","My teacher gave me a dictionary."],["毎朝（まいあさ） 犬（いぬ）に えさを やります。","I feed the dog every morning."]]},
  {title:"〜ていただきます・〜てくださいます・〜てやります",explain:"The same verbs after て-form give and receive favours: 先生に説明していただきました (my teacher kindly explained).",
   ex:[["先生（せんせい）に 作文（さくぶん）を 直（なお）して いただきました。","My teacher kindly corrected my essay."],["部長（ぶちょう）が 駅（えき）まで 送（おく）って くださいました。","My manager kindly drove me to the station."]]}],
 q:[
  {type:"grammar",prompt:"社長（しゃちょう）が 私（わたし）に 本（ほん）を ___。",choices:["くださいました","いただきました","やりました","さしあげました"],a:0,note:"Someone higher gives to me: くださる."},
  {type:"grammar",prompt:"花（はな）に 水（みず）を ___。",choices:["やります","くださいます","いただきます","もらいます"],a:0,note:"Giving to a plant or animal: やる."},
  {type:"structure",prompt:"\"My teacher kindly lent me an umbrella.\" (I received the favour)",choices:["先生（せんせい）に 傘（かさ）を 貸（か）して いただきました。","先生（せんせい）に 傘（かさ）を 貸（か）して くださいました。","先生（せんせい）が 傘（かさ）を 貸（か）して いただきました。","先生（せんせい）を 傘（かさ）を 貸（か）して いただきました。"],a:0,note:"〜ていただく: the giver takes に."},
  {type:"vocab",prompt:"「お見舞（みま）い」is:",choices:["a visit or gift to someone who is ill","a wedding gift","a thank-you letter","a farewell party"],a:0,note:"お見舞い: visiting or a gift for someone sick."}],
 cap:[
  {en:"I received a wedding gift from my manager.",jp:"部長（ぶちょう）に 結婚（けっこん）の お祝（いわ）いを いただきました。",note:"いただく with に for the giver."},
  {en:"The teacher's wife kindly showed me the town.",jp:"先生（せんせい）の 奥（おく）さんが 町（まち）を 案内（あんない）して くださいました。",note:"〜てくださる."},
  {en:"I read a picture book to my grandchild.",jp:"孫（まご）に 絵本（えほん）を 読（よ）んで やりました。",note:"〜てやる: doing a favour for someone younger."},
  {en:"Could you invite me to the party too?",jp:"私（わたし）も パーティーに 招待（しょうたい）して いただけませんか。",note:"Polite request with いただけませんか."}]},
{n:42,title:"〜ために / 〜のに (用途)",topic:"Purpose; what things are used for",
 vocab:[["包（つつ）みます","to wrap"],["沸（わ）かします","to boil"],["混（ま）ぜます","to mix"],["計算（けいさん）します","to calculate"],["健康（けんこう）","health"],["平和（へいわ）","peace"],["はさみ","scissors"],["道具（どうぐ）","tool"]],
 patterns:[
  {title:"〜ために",explain:"Dictionary form or noun の + ために = in order to / for the sake of. Use it with deliberate actions (for non-deliberate states use 〜ように).",
   ex:[["自分（じぶん）の 店（みせ）を 持（も）つ ために、 貯金（ちょきん）して います。","I'm saving to have my own shop."],["健康（けんこう）の ために、 毎朝（まいあさ） 走（はし）って います。","I run every morning for my health."]]},
  {title:"〜のに使います / 〜のにいいです",explain:"Dictionary form + のに = for (doing): what something is used for, good for, or takes.",
   ex:[["この はさみは 花（はな）を 切（き）るのに 使（つか）います。","These scissors are used for cutting flowers."],["この 家（いえ）を 建（た）てるのに 3年（ねん） かかりました。","It took three years to build this house."]]}],
 q:[
  {type:"grammar",prompt:"留学（りゅうがく）する ___、 アルバイトを して います。",choices:["ために","ように","のに","ので"],a:0,note:"Deliberate goal → ために."},
  {type:"grammar",prompt:"この 鍋（なべ）は お湯（ゆ）を 沸（わ）かす ___ 使（つか）います。",choices:["のに","ために","ように","ので"],a:0,note:"〜のに使う = used for."},
  {type:"structure",prompt:"\"For the sake of peace\"",choices:["平和（へいわ）の ために","平和（へいわ）ために","平和（へいわ）な ために","平和（へいわ）に ために"],a:0,note:"Noun + の + ために."},
  {type:"vocab",prompt:"「混（ま）ぜます」means:",choices:["to mix","to wrap","to boil","to calculate"],a:0,note:"混ぜる = to mix, stir."}],
 cap:[
  {en:"I'm studying hard to pass the exam.",jp:"試験（しけん）に 合格（ごうかく）する ために、 一生懸命（いっしょうけんめい） 勉強（べんきょう）して います。",note:"ために with a deliberate goal."},
  {en:"This paper is used for wrapping presents.",jp:"この 紙（かみ）は プレゼントを 包（つつ）むのに 使（つか）います。",note:"〜のに使う."},
  {en:"It took two hours to get to the airport.",jp:"空港（くうこう）へ 行（い）くのに 2時間（じかん） かかりました。",note:"〜のにかかる: it took (time) to."},
  {en:"A computer is handy for calculating.",jp:"パソコンは 計算（けいさん）するのに 便利（べんり）です。",note:"〜のに便利 / いい."}]},
{n:43,title:"〜そうです (様態) / 〜てきます",topic:"It looks as if ...; go and do something and come back",
 vocab:[["増（ふ）えます","to increase"],["減（へ）ります","to decrease"],["上（あ）がります","to rise"],["下（さ）がります","to fall"],["切（き）れます","to break, snap"],["落（お）ちます","to fall"],["今（いま）にも","at any moment"],["優（やさ）しい","kind"]],
 patterns:[
  {title:"〜そうです (looks like)",explain:"ます-stem / adjective stem + そうです = looks as if, about to: 雨が降りそうです (looks like rain), おいしそう. いい → よさそう; ない → なさそう. Not used with nouns.",
   ex:[["今（いま）にも 雨（あめ）が 降（ふ）りそうです。","It looks like it'll rain at any moment."],["この ケーキは おいしそうですね。","This cake looks delicious."],["彼（かれ）は 優（やさ）しそうな 人（ひと）です。","He looks like a kind person."]]},
  {title:"〜てきます",explain:"て-form + くる: go, do something, and come back.",
   ex:[["ちょっと たばこを 買（か）って きます。","I'll just go and buy cigarettes (and come back)."],["駅（えき）まで 友達（ともだち）を 迎（むか）えに 行（い）って きます。","I'll go and pick up my friend at the station."]]}],
 q:[
  {type:"grammar",prompt:"ひもが 切（き）れ___です。(The string looks about to snap.)",choices:["そう","よう","らしい","みたい"],a:0,note:"ます-stem + そうです = about to."},
  {type:"grammar",prompt:"「いい」+ そうです:",choices:["よさそうです","いいそうです","よそうです","いさそうです"],a:0,note:"いい → よさそう (irregular). いいそうです means 'I hear it's good'."},
  {type:"structure",prompt:"\"I'll go and post this letter (and come back).\"",choices:["この 手紙（てがみ）を 出（だ）して きます。","この 手紙（てがみ）を 出（だ）して いきます。","この 手紙（てがみ）を 出（だ）しに きます。","この 手紙（てがみ）を 出（だ）して みます。"],a:0,note:"〜てくる: go, do, come back."},
  {type:"vocab",prompt:"「減（へ）ります」means:",choices:["to decrease","to increase","to rise","to fall down"],a:0,note:"減る = to go down in number or amount."}],
 cap:[
  {en:"The number of foreign visitors looks set to increase.",jp:"外国人（がいこくじん）の 旅行者（りょこうしゃ）が 増（ふ）えそうです。",note:"そうです for a likely change."},
  {en:"That bag looks heavy. Shall I carry it?",jp:"その かばん、 重（おも）そうですね。持（も）ちましょうか。",note:"い-adj stem + そう."},
  {en:"I'll just go and check.",jp:"ちょっと 見（み）て きます。",note:"〜てくる."},
  {en:"It doesn't look very interesting.",jp:"あまり おもしろく なさそうです。",note:"ない → なさそう."}]},
{n:44,title:"〜すぎます / 〜やすい・〜にくい / 〜く・〜にします",topic:"Too much; easy and hard to do; deciding and changing",
 vocab:[["泣（な）きます","to cry"],["笑（わら）います","to laugh"],["乾（かわ）きます","to dry"],["ぬれます","to get wet"],["滑（すべ）ります","to slip"],["丁寧（ていねい）","polite, careful"],["細（こま）かい","fine, detailed"],["濃（こ）い","strong, dark"]],
 patterns:[
  {title:"〜すぎます",explain:"ます-stem / adjective stem + すぎる = too much: 食べすぎる, 高すぎる, 静かすぎる.",
   ex:[["昨日（きのう）の 夜（よる）は お酒（さけ）を 飲（の）みすぎました。","I drank too much last night."],["この 問題（もんだい）は 難（むずか）しすぎます。","This question is too hard."]]},
  {title:"〜やすい・〜にくい / 〜く・〜にします",explain:"ます-stem + やすい / にくい = easy / hard to do. い-adj く / な-adj に / noun に + します = make it ..., choose.",
   ex:[["この ペンは 書（か）きやすいです。","This pen is easy to write with."],["雨（あめ）の 日（ひ）は 道（みち）が 滑（すべ）りやすいです。","On rainy days the roads are slippery."],["音（おと）を 小（ちい）さく して ください。","Please turn the sound down."],["私（わたし）は 紅茶（こうちゃ）に します。","I'll have tea."]]}],
 q:[
  {type:"grammar",prompt:"ゆうべは 食（た）べ___、 お腹（なか）が 痛（いた）いです。",choices:["すぎて","やすくて","にくくて","そうで"],a:0,note:"ます-stem + すぎる = too much."},
  {type:"grammar",prompt:"この 薬（くすり）は 苦（にが）くて、 飲（の）み___です。",choices:["にくい","やすい","すぎ","そう"],a:0,note:"〜にくい = hard to do."},
  {type:"structure",prompt:"\"Please make it a little shorter.\" (hair)",choices:["少（すこ）し 短（みじか）く して ください。","少（すこ）し 短（みじか）いに して ください。","少（すこ）し 短（みじか）く なって ください。","少（すこ）し 短（みじか）くて して ください。"],a:0,note:"い-adj → く + する: make it ..."},
  {type:"vocab",prompt:"「濃（こ）い」coffee is:",choices:["strong","weak","sweet","cold"],a:0,note:"濃い = thick, strong, dark. Opposite: 薄い."}],
 cap:[
  {en:"This room is too small for five people.",jp:"この 部屋（へや）は 5人（にん）には 狭（せま）すぎます。",note:"Adjective stem + すぎる."},
  {en:"Cotton shirts dry easily.",jp:"綿（めん）の シャツは 乾（かわ）きやすいです。",note:"〜やすい."},
  {en:"Small print is hard to read.",jp:"細（こま）かい 字（じ）は 読（よ）みにくいです。",note:"〜にくい."},
  {en:"Please write a little more neatly.",jp:"もう 少（すこ）し 丁寧（ていねい）に 書（か）いて ください。",note:"な-adj + に as an adverb."}]},
{n:45,title:"〜場合（ばあい）は / 〜のに (逆接)",topic:"In case of ...; even though ...",
 vocab:[["信（しん）じます","to believe"],["キャンセルします","to cancel"],["知（し）らせます","to inform"],["保証書（ほしょうしょ）","warranty"],["領収書（りょうしゅうしょ）","receipt"],["非常口（ひじょうぐち）","emergency exit"],["係員（かかりいん）","staff in charge"],["せっかく","specially, with trouble"]],
 patterns:[
  {title:"〜場合（ばあい）は",explain:"Plain form / noun の + 場合は = in the case that, if (rules, instructions).",
   ex:[["火事（かじ）の 場合（ばあい）は、 エレベーターを 使（つか）わないで ください。","In case of fire, do not use the elevator."],["遅（おく）れる 場合（ばあい）は、 必（かなら）ず 連絡（れんらく）して ください。","If you are going to be late, be sure to let us know."]]},
  {title:"〜のに (even though)",explain:"Plain form + のに (な-adj/noun + なのに) = even though: the result is unexpected, often with disappointment or complaint.",
   ex:[["約束（やくそく）したのに、 彼女（かのじょ）は 来（き）ませんでした。","Even though she promised, she didn't come."],["日曜日（にちようび）なのに、 仕事（しごと）を しなければ なりません。","Even though it's Sunday, I have to work."]]}],
 q:[
  {type:"grammar",prompt:"領収書（りょうしゅうしょ）が 必要（ひつよう）な ___、 言（い）って ください。",choices:["場合（ばあい）は","のに","ために","ように"],a:0,note:"〜場合は = in case, if."},
  {type:"grammar",prompt:"たくさん 練習（れんしゅう）した ___、 負（ま）けて しまいました。",choices:["のに","ので","ために","から"],a:0,note:"のに = even though (disappointment)."},
  {type:"structure",prompt:"\"In case of an earthquake\"",choices:["地震（じしん）の 場合（ばあい）は","地震（じしん）場合（ばあい）は","地震（じしん）な 場合（ばあい）は","地震（じしん）に 場合（ばあい）は"],a:0,note:"Noun + の + 場合は."},
  {type:"vocab",prompt:"「非常口（ひじょうぐち）」is:",choices:["emergency exit","main entrance","ticket gate","reception"],a:0,note:"非常口 = emergency exit."}],
 cap:[
  {en:"If the machine breaks down, call the staff.",jp:"機械（きかい）が 故障（こしょう）した 場合（ばあい）は、 係員（かかりいん）を 呼（よ）んで ください。",note:"た-form + 場合は."},
  {en:"Even though I made it specially, nobody ate it.",jp:"せっかく 作（つく）ったのに、 だれも 食（た）べませんでした。",note:"せっかく + のに: wasted effort."},
  {en:"Even though it's quiet, I can't sleep.",jp:"静（しず）かなのに、 眠（ねむ）れません。",note:"な-adj + なのに."},
  {en:"If you cancel, please let us know by the day before.",jp:"キャンセルする 場合（ばあい）は、 前（まえ）の 日（ひ）までに 知（し）らせて ください。",note:"Rules with 場合は."}]},
{n:46,title:"〜ところです / 〜たばかりです / 〜はずです",topic:"Just about to, in the middle of, just did; should be",
 vocab:[["焼（や）けます","to be baked"],["通（とお）ります","to pass through"],["届（とど）けます","to deliver"],["故障（こしょう）","breakdown"],["ちょうど","exactly, just"],["たった今（いま）","just now"],["まだ","still, not yet"],["もうすぐ","soon"]],
 patterns:[
  {title:"〜ところです",explain:"Dictionary form + ところ = about to; ている + ところ = in the middle of; た-form + ところ = just finished.",
   ex:[["これから 昼（ひる）ご飯（はん）を 食（た）べる ところです。","I'm just about to have lunch."],["今（いま） 調（しら）べて いる ところです。","I'm looking into it right now."],["たった今（いま） 会議（かいぎ）が 終（お）わった ところです。","The meeting has just this moment ended."]]},
  {title:"〜たばかりです / 〜はずです",explain:"た-form + ばかり = only recently did (can be days or months ago). Plain form + はずです = should be, I expect (based on reasons).",
   ex:[["先月（せんげつ） 買（か）った ばかりなのに、 もう 壊（こわ）れました。","I only bought it last month, but it's already broken."],["荷物（にもつ）は 明日（あした） 届（とど）く はずです。","The parcel should arrive tomorrow."]]}],
 q:[
  {type:"grammar",prompt:"今（いま） 出（で）かける ___ です。(just about to leave)",choices:["ところ","ばかり","はず","つもり"],a:0,note:"Dictionary form + ところ = about to."},
  {type:"grammar",prompt:"日本（にほん）に 来（き）た ___ なので、 まだ 日本語（にほんご）が 下手（へた）です。",choices:["ばかり","ところ","はず","まま"],a:0,note:"た-form + ばかり = only recently."},
  {type:"structure",prompt:"\"He should know (I'd expect).\"",choices:["彼（かれ）は 知（し）って いる はずです。","彼（かれ）は 知（し）って いる ところです。","彼（かれ）は 知（し）った ばかりです。","彼（かれ）は 知（し）る つもりです。"],a:0,note:"はずです: a reasoned expectation."},
  {type:"vocab",prompt:"「たった今（いま）」means:",choices:["just now","soon","still","later"],a:0,note:"たった今 = just this moment."}],
 cap:[
  {en:"I'm in the middle of writing the report now.",jp:"今（いま） レポートを 書（か）いて いる ところです。",note:"ている + ところ."},
  {en:"The bread has just finished baking.",jp:"パンが ちょうど 焼（や）けた ところです。",note:"た-form + ところ."},
  {en:"I only just ate, so I'm not hungry.",jp:"さっき 食（た）べた ばかりですから、 お腹（なか）が すいて いません。",note:"〜たばかり."},
  {en:"Tanaka-san went to Osaka, so he shouldn't be in the office today.",jp:"田中（たなか）さんは 大阪（おおさか）へ 出張（しゅっちょう）しましたから、 今日（きょう）は 会社（かいしゃ）に いない はずです。",note:"Reasoned はず."}]},
{n:47,title:"〜そうです (伝聞) / 〜ようです",topic:"I hear that ...; it seems that ...",
 vocab:[["集（あつ）まります","to gather"],["別（わか）れます","to part"],["におい","smell"],["味（あじ）","taste"],["音（おと）","sound"],["天気予報（てんきよほう）","weather forecast"],["ニュース","news"],["によると","according to"]],
 patterns:[
  {title:"〜そうです (I hear)",explain:"Plain form + そうです = I hear / they say (passing on information). Source with 〜によると. Different from 降りそう (looks like).",
   ex:[["天気予報（てんきよほう）に よると、 明日（あした）は 寒（さむ）く なるそうです。","According to the forecast, it'll get cold tomorrow."],["田中（たなか）さんは 来月（らいげつ） 結婚（けっこん）するそうです。","I hear Tanaka-san is getting married next month."]]},
  {title:"〜ようです",explain:"Plain form + ようです (な-adj な / noun の) = it seems, judging from what I see, hear or smell.",
   ex:[["人（ひと）が 集（あつ）まって いますね。事故（じこ）の ようです。","People are gathering. It seems to be an accident."],["隣（となり）の 部屋（へや）に だれか いるようです。","It seems someone is in the next room."]]}],
 q:[
  {type:"grammar",prompt:"ニュースに よると、 台風（たいふう）が 来（く）る___。",choices:["そうです","ようです","みたいです","らしいです"],a:0,note:"With によると (information from a source), そうです is the standard pairing."},
  {type:"grammar",prompt:"Which means 'I hear it's delicious'?",choices:["おいしいそうです","おいしそうです","おいしいようです","おいしくそうです"],a:0,note:"Plain form + そうです = hearsay. おいしそう = looks delicious."},
  {type:"structure",prompt:"\"It seems the shop is closed.\" (from the dark windows)",choices:["店（みせ）は 休（やす）みの ようです。","店（みせ）は 休（やす）みようです。","店（みせ）は 休（やす）みな ようです。","店（みせ）は 休（やす）みそうです。"],a:0,note:"Noun + の + ようです."},
  {type:"vocab",prompt:"「におい」is:",choices:["a smell","a taste","a sound","a colour"],a:0,note:"におい = smell."}],
 cap:[
  {en:"According to Yamada-san, that restaurant is very expensive.",jp:"山田（やまだ）さんに よると、 あの レストランは とても 高（たか）いそうです。",note:"によると + そうです."},
  {en:"There's a smell of gas. Something seems strange.",jp:"ガスの においが します。何（なに）か 変（へん）な ようです。",note:"な-adj + な + ようです."},
  {en:"I hear the two of them broke up.",jp:"あの 二人（ふたり）は 別（わか）れたそうです。",note:"Past plain + そうです."},
  {en:"It seems nobody is home.",jp:"だれも 家（いえ）に いないようです。",note:"Judging from signs."}]},
{n:48,title:"使役（しえき）",topic:"The causative: make or let someone do",
 vocab:[["降（お）ろします","to drop off, unload"],["反対（はんたい）します","to oppose"],["世話（せわ）を します","to look after"],["嫌（いや）","unpleasant"],["自由（じゆう）に","freely"],["塾（じゅく）","cram school"],["習（なら）い事（ごと）","lessons, classes"],["早退（そうたい）します","to leave early"]],
 patterns:[
  {title:"使役形 / Nを・Nに〜させます",explain:"Group 1: -u → -aseru (行く→行かせる). Group 2: -る → -させる. する→させる, 来る→来させる. Make or let someone do: the person takes を with intransitive verbs and に when there's an object.",
   ex:[["部長（ぶちょう）は 田中（たなか）さんを 大阪（おおさか）へ 出張（しゅっちょう）させます。","The manager is sending Tanaka-san on a business trip to Osaka."],["母（はは）は 弟（おとうと）に 部屋（へや）を 掃除（そうじ）させました。","Mother made my brother clean his room."],["息子（むすこ）を 自由（じゆう）に 遊（あそ）ばせます。","I let my son play freely."]]},
  {title:"〜させていただけませんか",explain:"Causative て-form + いただけませんか asks very politely for permission to do something yourself.",
   ex:[["熱（ねつ）が あるので、 早（はや）く 帰（かえ）らせて いただけませんか。","I have a fever; could I go home early?"],["この 仕事（しごと）を 私（わたし）に やらせて ください。","Please let me do this job."]]}],
 q:[
  {type:"grammar",prompt:"Causative of 読（よ）む:",choices:["読（よ）ませる","読（よ）まれる","読（よ）めさせる","読（よ）まさせる"],a:0,note:"Group 1: -u → -aseru: 読む → 読ませる."},
  {type:"grammar",prompt:"先生（せんせい）は 学生（がくせい）___ 作文（さくぶん）を 書（か）かせました。",choices:["に","を","が","で"],a:0,note:"With an object (作文を), the person made to act takes に."},
  {type:"structure",prompt:"\"Could you let me use the phone?\"",choices:["電話（でんわ）を 使（つか）わせて いただけませんか。","電話（でんわ）を 使（つか）われて いただけませんか。","電話（でんわ）を 使（つか）って させて ください。","電話（でんわ）を 使（つか）わせられませんか。"],a:0,note:"Causative て + いただけませんか."},
  {type:"vocab",prompt:"「早退（そうたい）します」means:",choices:["to leave (work or school) early","to arrive early","to retire","to take a day off"],a:0,note:"早退する = to leave early."}],
 cap:[
  {en:"I make my child go to cram school.",jp:"子（こ）どもを 塾（じゅく）に 行（い）かせて います。",note:"Intransitive 行く → を for the person."},
  {en:"My father made me carry the luggage.",jp:"父（ちち）は 私（わたし）に 荷物（にもつ）を 運（はこ）ばせました。",note:"Object 荷物を → person takes に."},
  {en:"Please let me think about it a little.",jp:"少（すこ）し 考（かんが）えさせて ください。",note:"Group 2: 考える → 考えさせる."},
  {en:"Could you let me leave early today?",jp:"今日（きょう）は 早退（そうたい）させて いただけませんか。",note:"する → させる."}]},
{n:49,title:"尊敬語（そんけいご）",topic:"Honorific language: raising the other person",
 vocab:[["いらっしゃいます","to be, go, come (hon.)"],["召（め）し上（あ）がります","to eat, drink (hon.)"],["おっしゃいます","to say (hon.)"],["ご覧（らん）に なります","to see (hon.)"],["なさいます","to do (hon.)"],["ご存（ぞん）じです","to know (hon.)"],["お休（やす）みに なります","to sleep (hon.)"],["お掛（か）けください","please sit down"]],
 patterns:[
  {title:"特別な尊敬語 / お〜になります",explain:"Respect for what someone higher does. Special verbs: いらっしゃる (いる・行く・来る), 召し上がる, おっしゃる, ご覧になる, なさる, ご存じ. Others: お + ます-stem + になる; or the passive form (書かれる) as a lighter honorific.",
   ex:[["社長（しゃちょう）は 何時（なんじ）に いらっしゃいますか。","What time will the president come?"],["先生（せんせい）は もう お帰（かえ）りに なりました。","The teacher has already gone home."],["部長（ぶちょう）は 新聞（しんぶん）を 読（よ）まれて います。","The manager is reading the newspaper."]]},
  {title:"お〜ください",explain:"お + ます-stem + ください is a respectful request: お待ちください (please wait), お掛けください.",
   ex:[["こちらで 少々（しょうしょう） お待（ま）ち ください。","Please wait here a moment."],["どうぞ お掛（か）け ください。","Please have a seat."]]}],
 q:[
  {type:"grammar",prompt:"Honorific of 食（た）べる:",choices:["召（め）し上（あ）がる","いただく","参（まい）る","申（もう）す"],a:0,note:"召し上がる (respectful). いただく is humble."},
  {type:"grammar",prompt:"先生（せんせい）が そう ___。",choices:["おっしゃいました","申（もう）しました","参（まい）りました","いたしました"],a:0,note:"おっしゃる = respectful 'say'."},
  {type:"structure",prompt:"Respectful form of 読（よ）みます using お〜になります:",choices:["お読（よ）みに なります","お読（よ）みします","お読（よ）みいたします","読（よ）みに なります"],a:0,note:"お + ます-stem + になる raises the other person. お〜する is humble."},
  {type:"vocab",prompt:"「ご存（ぞん）じですか」asks:",choices:["Do you know?","Have you eaten?","Will you come?","Did you see it?"],a:0,note:"ご存じ = respectful 'know'."}],
 cap:[
  {en:"Have you seen this photo, sir?",jp:"この 写真（しゃしん）を ご覧（らん）に なりましたか。",note:"ご覧になる = respectful 'see'."},
  {en:"What will you have to drink?",jp:"何（なに）を 召（め）し上（あ）がりますか。",note:"召し上がる for eating and drinking."},
  {en:"Is the president in now?",jp:"社長（しゃちょう）は 今（いま） いらっしゃいますか。",note:"いらっしゃる = respectful いる."},
  {en:"Please write your name here.",jp:"こちらに お名前（なまえ）を お書（か）き ください。",note:"お〜ください."}]},
{n:50,title:"謙譲語（けんじょうご）",topic:"Humble language: lowering yourself",
 vocab:[["参（まい）ります","to go, come (humble)"],["おります","to be (humble)"],["いただきます","to eat, receive (humble)"],["申（もう）します","to say (humble)"],["いたします","to do (humble)"],["拝見（はいけん）します","to see (humble)"],["存（ぞん）じます","to know (humble)"],["伺（うかが）います","to visit, ask (humble)"]],
 patterns:[
  {title:"特別な謙譲語",explain:"Lowering your own actions toward someone higher: 参る (行く・来る), おる (いる), いただく (食べる・もらう), 申す (言う), いたす (する), 拝見する (見る), 伺う (訪ねる・聞く).",
   ex:[["はじめまして。ミラーと 申（もう）します。","How do you do. My name is Miller."],["明日（あした） 3時（じ）に そちらへ 伺（うかが）います。","I'll visit you tomorrow at three."],["父（ちち）は 今（いま） 出（で）かけて おります。","My father is out at the moment."]]},
  {title:"お〜します / ご〜します",explain:"お + ます-stem + する (ご + する-noun + する) humbly offers to do something for the other person: お持ちします, ご案内します.",
   ex:[["荷物（にもつ）を お持（も）ちしましょうか。","Shall I carry your bags?"],["会場（かいじょう）まで ご案内（あんない）します。","I'll show you to the venue."]]}],
 q:[
  {type:"grammar",prompt:"Humble form of 言（い）う:",choices:["申（もう）す","おっしゃる","言（い）われる","お言（い）いになる"],a:0,note:"申す = humble 'say'; おっしゃる is respectful."},
  {type:"grammar",prompt:"私（わたし）が 駅（えき）まで お送（おく）り ___。",choices:["します","に なります","ください","なさいます"],a:0,note:"お + ます-stem + する = humble offer."},
  {type:"structure",prompt:"On the phone: \"This is Tanaka from ABC.\"",choices:["ABCの 田中（たなか）と 申（もう）します。","ABCの 田中（たなか）と おっしゃいます。","ABCの 田中（たなか）さんで ございます。","ABCの 田中（たなか）と 言（い）われます。"],a:0,note:"Introduce yourself humbly: 〜と申します. Never add さん to your own name."},
  {type:"vocab",prompt:"「拝見（はいけん）します」means:",choices:["to see, look at (humble)","to visit (humble)","to know (humble)","to eat (humble)"],a:0,note:"拝見する = humble 'see'."}],
 cap:[
  {en:"May I see your ticket?",jp:"切符（きっぷ）を 拝見（はいけん）しても よろしいですか。",note:"拝見する + よろしいですか: very polite."},
  {en:"I'll come to your office tomorrow.",jp:"明日（あした） 事務所（じむしょ）へ 参（まい）ります。",note:"参る = humble 行く."},
  {en:"I'll explain the plan.",jp:"計画（けいかく）に ついて ご説明（せつめい）します。",note:"ご + する-noun + する."},
  {en:"I'm living in Tokyo now.",jp:"今（いま） 東京（とうきょう）に 住（す）んで おります。",note:"〜ております (humble ている)."}]}
];

const N4_REVIEW_CAPSTONES = [
  {block:30, title:"Review — Lessons 26–30", cap:[
    {en:"I'd like to read this book; could you lend it to me? I can read kanji a little.",jp:"この 本（ほん）を 読（よ）みたいんですが、 貸（か）して いただけませんか。漢字（かんじ）も 少（すこ）し 読（よ）めます。",
     note:"〜んですが + いただけませんか (26) with the potential 読める (27).",check:["〜んですが to set up the request","貸していただけませんか, not 借りて","読める with が or も, not を"]},
    {en:"The window is open, so I'll leave it as it is while I clean.",jp:"窓（まど）が 開（あ）いて いるから、 そのままに して おいて、 掃除（そうじ）しながら 風（かぜ）を 入（い）れます。",
     note:"State with 開いている (29), 〜ておく (30) and 〜ながら (28).",check:["開いている (intransitive) for the state","〜ておいて for leaving it that way","ながら with the ます-stem"]}]},
  {block:35, title:"Review — Lessons 31–35", cap:[
    {en:"If it's fine tomorrow, I'm thinking of climbing a mountain. It might rain, though.",jp:"明日（あした） 晴（は）れれば、 山（やま）に 登（のぼ）ろうと 思（おも）って います。でも、 雨（あめ）が 降（ふ）るかもしれません。",
     note:"ば conditional (35), volitional + と思っています (31), かもしれません (32).",check:["晴れれば (group 2 → れば)","登ろうと思っています","かもしれません for a possibility"]},
    {en:"Do it as I showed you, and after that you'd better rest.",jp:"私（わたし）が やった とおりに やって ください。その あとで、 休（やす）んだ ほうが いいですよ。",
     note:"〜とおりに and 〜あとで (34) with 〜たほうがいい (32).",check:["た-form + とおりに","その あとで","休んだ ほうが いい"]}]},
  {block:40, title:"Review — Lessons 36–40", cap:[
    {en:"I was praised by my teacher, so I was happy. I practise every day so I can speak better.",jp:"先生（せんせい）に ほめられて、 うれしかったです。もっと 上手（じょうず）に 話（はな）せるように、 毎日（まいにち） 練習（れんしゅう）して います。",
     note:"Passive (37), て for a feeling's cause (39), potential + ように (36).",check:["先生に ほめられて","話せるように (potential + ように)","て-form, not から, before the feeling"]},
    {en:"I don't know whether he likes cooking. Let's try asking him.",jp:"彼（かれ）が 料理（りょうり）を 作（つく）るのが 好（す）きかどうか わかりません。聞（き）いて みましょう。",
     note:"〜のが好き (38), 〜かどうか and 〜てみる (40).",check:["作るのが 好き","好きかどうか (no だ)","聞いて みましょう"]}]},
  {block:45, title:"Review — Lessons 41–45", cap:[
    {en:"My teacher kindly gave me a dictionary to study kanji. It's easy to use.",jp:"漢字（かんじ）を 勉強（べんきょう）する ために、 先生（せんせい）が 辞書（じしょ）を くださいました。とても 使（つか）いやすいです。",
     note:"ために (42), くださる (41), 〜やすい (44).",check:["勉強する ために","先生が くださいました (not いただきました with が)","使い やすい"]},
    {en:"Even though I cleaned it, it looks dirty already.",jp:"掃除（そうじ）したのに、 もう 汚（きたな）そうです。",
     note:"のに (45) with 〜そうです looks like (43).",check:["したのに for even though","汚そう (い-adj stem + そう)"]}]},
  {block:50, title:"Review — Lessons 46–50", cap:[
    {en:"I hear the president will come at three. I'll show him to the meeting room.",jp:"社長（しゃちょう）は 3時（じ）に いらっしゃるそうです。私（わたし）が 会議室（かいぎしつ）へ ご案内（あんない）します。",
     note:"Hearsay そうです (47), honorific いらっしゃる (49), humble ご〜します (50).",check:["いらっしゃるそうです","ご案内します for your own action","へ for the destination"]},
    {en:"I've only just arrived; please let me rest a little.",jp:"今（いま） 着（つ）いた ばかりなので、 少（すこ）し 休（やす）ませて ください。",
     note:"〜たばかり (46) and causative 〜させてください (48).",check:["着いた ばかり","休ませて ください (causative)"]}]}
];

// Fold the N4 lessons into the shared tables.
N4_LESSONS.forEach(l => {
  LESSONS.push({ n: l.n, title: l.title, topic: l.topic, q: l.q, cap: l.cap, level: 4 });
  TEXTBOOK.push({
    n: l.n,
    vocab: l.vocab.map(([jp, en]) => ({ jp, en })),
    patterns: l.patterns.map(p => ({ title: p.title, explain: p.explain, examples: p.ex.map(([jp, en]) => ({ jp, en })) }))
  });
});
N4_REVIEW_CAPSTONES.forEach(rc => REVIEW_CAPSTONES.push(rc));
