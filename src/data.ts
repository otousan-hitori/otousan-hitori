import type { DadType, LovedCategory, Post } from './types';

// ---------- 基本データ ----------

export const PREFECTURES = [
  '北海道', '青森県', '岩手県', '宮城県', '秋田県', '山形県', '福島県',
  '茨城県', '栃木県', '群馬県', '埼玉県', '千葉県', '東京都', '神奈川県',
  '新潟県', '富山県', '石川県', '福井県', '山梨県', '長野県', '岐阜県',
  '静岡県', '愛知県', '三重県', '滋賀県', '京都府', '大阪府', '兵庫県',
  '奈良県', '和歌山県', '鳥取県', '島根県', '岡山県', '広島県', '山口県',
  '徳島県', '香川県', '愛媛県', '高知県', '福岡県', '佐賀県', '長崎県',
  '熊本県', '大分県', '宮崎県', '鹿児島県', '沖縄県',
];

export type Region = 'hokkaido' | 'tohoku' | 'kansai' | 'chugoku-shikoku' | 'kyushu' | 'okinawa' | 'standard';

export function regionOf(prefecture: string): Region {
  if (prefecture === '北海道') return 'hokkaido';
  if (['青森県', '岩手県', '宮城県', '秋田県', '山形県', '福島県'].includes(prefecture)) return 'tohoku';
  if (['滋賀県', '京都府', '大阪府', '兵庫県', '奈良県', '和歌山県'].includes(prefecture)) return 'kansai';
  if (
    ['鳥取県', '島根県', '岡山県', '広島県', '山口県', '徳島県', '香川県', '愛媛県', '高知県'].includes(prefecture)
  )
    return 'chugoku-shikoku';
  if (['福岡県', '佐賀県', '長崎県', '熊本県', '大分県', '宮崎県', '鹿児島県'].includes(prefecture)) return 'kyushu';
  if (prefecture === '沖縄県') return 'okinawa';
  return 'standard';
}

export const LOVED_LABELS: Record<LovedCategory, string> = {
  mother: '母',
  father: '父',
  child: '子ども',
  lover: '恋人',
  friend: '友人',
};

export const LOVED_TITLES: Record<LovedCategory, string> = {
  mother: 'お母さんに会いにいく',
  father: 'お父さんに会いにいく',
  child: '子どもに会いにいく',
  lover: '好きだった人に会いにいく',
  friend: '友人に会いにいく',
};

export const DAD_TYPES: { key: DadType; label: string }[] = [
  { key: 'suit', label: 'スーツのお父さん' },
  { key: 'apron', label: 'エプロンのお父さん' },
  { key: 'casual', label: 'カジュアルなお父さん' },
  { key: 'work', label: '作業着のお父さん' },
  { key: 'childcare', label: '子育て中のお父さん' },
];

// ---------- 調子の言葉 ----------

export interface ConditionBand {
  label: string;
  max: number;
  chipValue: number;
  color: string;
}

export const CONDITION_BANDS: ConditionBand[] = [
  { label: 'ちょっときついよ', max: 20, chipValue: 10, color: '#d96a6a' },
  { label: 'なんかな〜', max: 40, chipValue: 30, color: '#e0a458' },
  { label: 'まあまあかな', max: 60, chipValue: 50, color: '#e5cf6a' },
  { label: '問題ないよ', max: 80, chipValue: 70, color: '#8fc97a' },
  { label: 'いける！いける！', max: 100, chipValue: 90, color: '#5d8a5f' },
];

export function bandOf(value: number): ConditionBand {
  return CONDITION_BANDS.find((b) => value <= b.max) ?? CONDITION_BANDS[CONDITION_BANDS.length - 1];
}

// ---------- 投稿への AI 風返信（Phase 1: テンプレート） ----------

const REPLY_KEYWORDS: { words: string[]; replies: string[] }[] = [
  {
    words: ['疲れ', 'つかれ', '眠い', 'ねむい', '寝不足', 'しんどい'],
    replies: [
      '今日もお疲れさまです。疲れているのに家族のために動いている、それだけで十分立派ですよ。今夜は少しでも早く休めますように。',
      '寝不足の中よく頑張っていますね。無理を重ねないで、座れるタイミングで一度深呼吸してくださいね。',
    ],
  },
  {
    words: ['片付け', '掃除', '散らか', 'きれい', '整頓'],
    replies: [
      '「元の場所に戻せば、掃除の時間を楽しいことに使える」——その感覚、すごく分かります。少数派でも、あなたの感覚は間違っていませんよ。',
      '片付けるたびに感じる小さなもやもや、ここでは当たり前に分かってもらえます。今日も家のことを見てくれてありがとうございます。',
    ],
  },
  {
    words: ['妻', '嫁', 'パートナー', '夫婦'],
    replies: [
      '家族のことを考えているからこその悩みですね。言い方に迷う日もありますが、思いやりの気持ちはきっと伝わっています。',
      '夫婦の温度差は、どちらが悪いわけでもないんですよね。今日は言葉にするだけでも一歩です。',
    ],
  },
  {
    words: ['子ども', '子供', '息子', '娘', '育児'],
    replies: [
      '子どものことをこんなに考えているお父さん、素敵です。完璧じゃなくていいんです。そばにいることが一番の贈り物ですよ。',
      '育児の悩みは尽きませんね。でも、悩めるのは向き合っている証拠です。今日もお疲れさまです。',
    ],
  },
  {
    words: ['仕事', '会社', '残業', '上司'],
    replies: [
      '仕事と家庭の両立、本当にお疲れさまです。どちらも手を抜いていないからこそ、しんどくなるんですよね。',
      '今日も一日よく働きました。帰ってからの家のことも気にかけるあなたは、ちゃんと家族の真ん中にいますよ。',
    ],
  },
  {
    words: ['怒', 'イライラ', '喧嘩', 'けんか'],
    replies: [
      'イライラしてしまう自分を責めていませんか。感情が動くのは、一生懸命だからです。深呼吸して、まずは自分を落ち着かせてあげてください。',
      '言い過ぎたかな、と振り返れる人は優しい人です。今日はここで気持ちを置いて、少し休みましょう。',
    ],
  },
  {
    words: ['寂しい', 'さみしい', '孤独', 'ひとり', '一人'],
    replies: [
      'ひとりぼっちに感じる夜もありますよね。でも、ここには同じ気持ちのお父さんがたくさんいます。あなたは一人じゃありません。',
      'その気持ち、言葉にしてくれてありがとうございます。ここでは、そのままで大丈夫です。',
    ],
  },
];

const REPLY_BY_CATEGORY: Record<string, string[]> = {
  日々の気持ち: [
    '気持ちを言葉にしてくれてありがとうございます。うまく言えなくても大丈夫。今日のあなたのがんばりは、ちゃんとここに届いています。',
    'お疲れさまです。毎日いろいろありますよね。ここでは肩の力を抜いてください。あなたのペースで大丈夫です。',
    '書いてくれてありがとう。良い日もそうでない日も、あなたは立派なお父さんです。',
  ],
  家庭環境の相談: [
    '家庭の環境のこと、ひとりで抱え込まなくて大丈夫です。専門的なことは自治体の相談窓口も力になってくれますが、まずは気持ちをここに置いていってください。',
    '家のことは、外からは見えにくい分つらさも大きいですよね。あなたの感覚を大切に、少しずつ整えていきましょう。',
  ],
  離婚のこと: [
    '離婚のことは、人生の大きな分かれ道ですよね。答えを急がなくて大丈夫です。ここでは、あなたの気持ちをそのまま聞かせてください。',
    '夫婦のことは、外からは分からないことばかりです。ひとりで抱え込まず、ここに置いていってください。同じ経験をしたお父さんもいます。',
    'つらい決断の途中にいるのですね。手続きや法律のことは専門家の方が確実ですが、気持ちの面ではここで一緒に考えましょう。',
  ],
  親の介護: [
    '親の介護は、体力も気持ちも使う大変なことです。がんばりすぎていませんか。お住まいの地域包括支援センターも力になってくれますよ。',
    '介護と仕事と家庭の両立は、本当に大変ですよね。あなたのしんどさは、ここでは分かってもらえます。',
    '親のことを思う気持ちがあるからこそ、悩むのだと思います。ひとりで抱え込まないでくださいね。',
  ],
  仕事と役割の変化: [
    '仕事の役割が変わると、自分の居場所まで揺らぐように感じることがありますよね。その気持ち、よく分かります。',
    '長く続けてきた仕事ほど、変化は不安なものです。ここでは弱音も置いていって大丈夫です。',
    '役割が変わっても、あなたが積み重ねてきたものが消えるわけではありません。少しずつ、新しい場所に慣れていきましょう。',
  ],
  中年の不安: [
    '40代・50代は、仕事、親のこと、子どものこと、自分の体力まで、いろいろなことが重なる時期です。不安になるのは自然なことですよ。',
    '「このままでいいのかな」と思う夜もありますよね。同じ年代のお父さんがここにはいます。一人で考え込まないでください。',
    '人生の折り返しで感じる焦りや不安は、真面目に生きてきた証拠でもあります。ここで少しずつ気持ちを整理していきましょう。',
  ],
};

export function pickAiReply(text: string, category: string, seed: string): string {
  for (const group of REPLY_KEYWORDS) {
    if (group.words.some((w) => text.includes(w))) {
      return group.replies[hashCode(seed) % group.replies.length];
    }
  }
  const pool = REPLY_BY_CATEGORY[category] ?? REPLY_BY_CATEGORY['日々の気持ち'];
  return pool[hashCode(seed) % pool.length];
}

export function hashCode(s: string): number {
  let h = 0;
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0;
  return Math.abs(h);
}

// ---------- 哲学者の言葉 ----------

export const PHILOSOPHER_QUOTES: { text: string; author: string; era: string }[] = [
  { text: '吟味されざる生は、生きるに値しない', author: 'ソクラテス', era: '古代ギリシャ' },
  { text: '朝に道を聞かば、夕べに死すとも可なり', author: '孔子', era: '古代中国' },
  { text: '足るを知る者は富む', author: '老子', era: '古代中国' },
  { text: '人間は生まれつき、知ることを欲する', author: 'アリストテレス', era: '古代ギリシャ' },
  { text: '人生の幸福は、思考の質に左右される', author: 'マルクス・アウレリウス', era: '古代ローマ' },
  { text: '我思う、ゆえに我あり', author: 'デカルト', era: '17世紀・フランス' },
  { text: '人間は考える葦である', author: 'パスカル', era: '17世紀・フランス' },
  { text: '人間は、教育によってのみ人間となる', author: 'カント', era: '18世紀・ドイツ' },
  { text: '人生は振り子のように、苦痛と退屈のあいだを揺れ動く', author: 'ショーペンハウアー', era: '19世紀・ドイツ' },
  { text: '人生は後ろ向きにしか理解できないが、前向きに生きなければならない', author: 'キルケゴール', era: '19世紀・デンマーク' },
  { text: '生きる理由を持つ者は、ほとんどどんな状況にも耐えられる', author: 'ニーチェ', era: '19世紀・ドイツ' },
  { text: '生きるとは変わることであり、変わるとは成熟することである', author: 'ベルクソン', era: '19〜20世紀・フランス' },
  { text: '人は人、吾は吾なり。ともかくも吾行く道を吾は行くなり', author: '西田幾多郎', era: '明治〜昭和・日本' },
  { text: '悲観主義は気分によるものであり、楽観主義は意志によるものである', author: 'アラン', era: '19〜20世紀・フランス' },
  { text: '人間は自由の刑に処せられている', author: 'サルトル', era: '20世紀・フランス' },
  { text: '冬の真っ只中で、私は自分の内に、揺るぎない夏があることを知った', author: 'カミュ', era: '20世紀・フランス' },
  { text: '問題は、人生から何を期待できるかではなく、人生が私たちに何を期待しているかである', author: 'ヴィクトール・フランクル', era: '20世紀・オーストリア' },
];

export const ENCOURAGING_WORDS: string[] = [
  'あなたは立派です',
  '無理はしないでね',
  '自分の人生を優先して',
  '一度きりの人生だから',
  '今日もよく頑張った',
  '休むことも仕事のうち',
  'そのままで大丈夫',
  '仲間はここにいます',
  '好きだったことを思い出して',
  '自分を大切に',
  '小さな一歩でいい',
  '笑える日は必ず来る',
];

// ---------- 会いにいく：ひと言 ----------
//
// 人は同じ言い回しをほとんどしない。そこで返信は決まった文章の使い回し
// ではなく、部品の組み合わせで毎回つくる：
//   1) 伝えたいこと（feeling）の話題に反応する一文
//   2) その人がよく言っていた言葉（phrases、登録があれば）を一文として織り込む
//   3) 締めの一言（たまに短く返すこともある）
// 候補をいくつか組み立て、最近の返信と重ならないものを選ぶ。

function motherLine(region: Region, name: string, feeling: string): string {
  const n = name || 'あんた';
  const tired = /疲|つかれ|しんど|きつ|眠/.test(feeling);
  switch (region) {
    case 'kansai':
      return tired
        ? `${n}、今日は疲れたんやね。ほんまによく頑張ってるで。無理せんと、ゆっくり休みなはれ。`
        : `${n}、元気にしてるか？　あんたは小さい頃から頑張り屋さんやったね。たまには甘えてええんやで。`;
    case 'tohoku':
      return tired
        ? `${n}、疲れたべ。無理すねで、あったかいもの飲んで休むんだよ。あんたはよくやってる。`
        : `${n}、よくやってるよ。あんたの頑張り、ちゃんと見でるからね。体だけは大事にすんだよ。`;
    case 'kyushu':
      return tired
        ? `${n}、疲れたやろ。よう頑張っとるよ。無理せんで、今日はゆっくり休みなさい。`
        : `${n}、元気しとるね。あんたは昔から優しい子やった。自分も大事にするとよ。`;
    case 'okinawa':
      return tired
        ? `${n}、疲れたね。ゆっくり休むことも大事さ。あんたの頑張り、ちゃんと見てるよ。なんくるないさ。`
        : `${n}、元気そうで安心したよ。あんたはあんたのペースでいいさ。大事にされてね。`;
    case 'hokkaido':
      return tired
        ? `${n}、疲れたしょ。無理しないで、温かくして休むんだよ。あんたはよく頑張ってる。`
        : `${n}、元気にしてるかい。あんたの頑張り、ちゃんと届いてるよ。体に気をつけてね。`;
    case 'chugoku-shikoku':
      return tired
        ? `${n}、疲れたねえ。よう頑張っとるよ。無理せんで、ゆっくり休んでええけえね。`
        : `${n}、元気しとる？　あんたは小さい頃からしっかり者じゃった。たまには肩の力抜いてね。`;
    default:
      return tired
        ? `${n}、今日もよく頑張ったね。疲れたでしょう。無理しないで、ゆっくり休んでね。`
        : `${n}、元気にしてる？　あなたの頑張りは、ちゃんと見ているからね。自分のことも大切にしてね。`;
  }
}

type LovedTheme =
  | 'tired'
  | 'work'
  | 'child'
  | 'lonely'
  | 'thanks'
  | 'food'
  | 'happy'
  | 'hard'
  | 'general';

function lovedTheme(feeling: string): LovedTheme {
  if (/つら|辛|泣|落ち込|不安/.test(feeling)) return 'hard';
  if (/疲|つかれ|しんど|きつ|眠|寝不足|だる|へとへと/.test(feeling)) return 'tired';
  if (/仕事|残業|会社|現場|働|職場/.test(feeling)) return 'work';
  if (/子ども|子供|息子|娘|家族|孫/.test(feeling)) return 'child';
  if (/寂し|さみし|会いたい|孤独|ひとり|一人/.test(feeling)) return 'lonely';
  if (/ありがとう|感謝|おかげ/.test(feeling)) return 'thanks';
  if (/ごはん|ご飯|食べ|お腹|飯/.test(feeling)) return 'food';
  if (/嬉し|うれし|楽し|よかった|良かった|笑/.test(feeling)) return 'happy';
  return 'general';
}

/** 伝えたいことの要約（返信の中で触れる用）。 */
function echoOf(feeling: string): string {
  const f = feeling.trim().replace(/[。．！!？?\s]+$/u, '');
  return f.length > 26 ? `${f.slice(0, 26)}…` : f;
}

type LineFn = (n: string, f: string) => string;
/** 名前への呼びかけ（名前が無ければ空）。 */
const V = (n: string) => (n ? `${n}、` : '');

interface LovedVoice {
  reactions: Record<LovedTheme, LineFn[]>;
  closers: LineFn[];
}

const LOVED_VOICES: Record<LovedCategory, LovedVoice> = {
  mother: {
    reactions: {
      tired: [
        (n) => `${n}、疲れたんだね。今日はもう十分頑張ったよ`,
        (n, f) => (f ? `「${f}」か。そりゃ体も疲れるよ` : `${n}、顔が疲れてるよ`),
        (n) => `お疲れさま、${n}。無理が続くと体にこたえるからね`,
      ],
      hard: [
        (n, f) => (f ? `「${f}」…そうか。よく話してくれたね` : `つらいね、${n}`),
        (n) => `${n}、泣きたいときは泣いていいんだよ`,
        () => `大丈夫。あんたは一人じゃないからね`,
      ],
      work: [
        (n) => `仕事のこと、${n}はいつも一生懸命だね`,
        (n, f) => (f ? `「${f}」って、頑張ってる証拠だね` : `今日も仕事、ご苦労さま`),
      ],
      child: [
        () => `子どものこと、よく考えてるね`,
        (n) => `${n}の愛情は、ちゃんと子どもに届いてるよ`,
      ],
      lonely: [
        (n) => `会いに来てくれて嬉しいよ、${n}`,
        () => `寂しいときは、無理に元気出さなくていいんだよ`,
      ],
      thanks: [(n) => `こちらこそだよ、${n}`, () => `そんなふうに思ってくれて、嬉しいよ`],
      food: [(n) => `ちゃんと食べてる？　${n}`, () => `食べることは生きることだよ`],
      happy: [
        (n, f) => (f ? `「${f}」か、いい話だね。聞けて嬉しいよ` : `よかったね、${n}`),
        (n) => `${n}の笑顔が一番の安心だよ`,
      ],
      general: [
        (n) => `${n}、今日もよくやってるね`,
        (n) => `元気にしてる？　${n}`,
        (n, f) => (f ? `「${f}」って教えてくれてありがとう` : `${n}、来てくれてありがとう`),
      ],
    },
    closers: [
      () => `自分のことも大切にするんだよ。`,
      () => `あんたの頑張りは、ちゃんと見てるからね。`,
      () => `たまには肩の力を抜いてね。`,
      () => `温かいもの飲んで、ゆっくり休みなさい。`,
      () => `いつも応援してるよ。`,
    ],
  },
  father: {
    reactions: {
      tired: [
        (n) => `${V(n)}疲れたか。体だけは大事にしろよ`,
        () => `無理すんな。今日はもう十分やった`,
        (n) => `${V(n)}休むのも仕事のうちだぞ`,
      ],
      hard: [
        (n) => `${V(n)}つらいときもある。でもお前なら大丈夫だ`,
        () => `顔上げていけ。話なら聞くぞ`,
        (n, f) => (f ? `「${f}」か。…よく言ってくれた` : `無理だけはするな`),
      ],
      work: [
        (n) => `仕事か。${n || 'お前'}は昔から真面目だからな`,
        () => `抱え込みすぎるなよ。一人で全部背負うな`,
      ],
      child: [
        () => `子どものことを考えるお前は立派だ。自信持て`,
        (n) => `${V(n)}いい父親やってるじゃないか`,
      ],
      lonely: [() => `……来てくれて、ありがとうな`, (n) => `${V(n)}お前は一人じゃないぞ`],
      thanks: [() => `礼なんていい。元気でやってるなら十分だ`, (n) => `${V(n)}気にするな`],
      food: [() => `飯はちゃんと食えよ。それが一番の薬だ`, (n) => `${V(n)}体が資本だぞ`],
      happy: [() => `そうか、よかったな`, (n) => `${V(n)}たまにはそういう日もないとな`],
      general: [
        (n) =>
          n
            ? `${n}、よくやってる。無理すんな。体だけは大事にしろよ`
            : `よくやってる。無理すんな、体だけは大事にしろよ`,
        () => `お前は立派になったな`,
        () => `たまには顔見せに来い`,
      ],
    },
    closers: [
      () => `体に気をつけてな。`,
      () => `……応援してるぞ。`,
      () => `無理すんなよ。`,
      () => `元気でやれよ。`,
    ],
  },
  child: {
    reactions: {
      tired: [() => `お父さん、おつかれさま！`, () => `お父さん、今日はゆっくり休んでね`],
      hard: [() => `お父さん、元気だして`, () => `ぼくはお父さんが大好きだよ`],
      work: [
        () => `お仕事がんばってるお父さん、かっこいいよ！`,
        () => `お父さん、お仕事おつかれさま！`,
      ],
      child: [
        () => `お父さん、いつも遊んでくれてありがとう！`,
        () => `ぼく、お父さんと一緒が一番好き！`,
      ],
      lonely: [
        () => `お父さん、寂しくなったらぼくを思い出してね`,
        () => `ぼくはいつもお父さんのそばにいるよ`,
      ],
      thanks: [() => `どういたしまして！`, () => `お父さんの笑顔がぼくは大好き！`],
      food: [() => `お父さん、ごはんいっぱい食べてね`, () => `元気もりもりだよ！`],
      happy: [() => `やったね、お父さん！`, () => `ぼくも嬉しい！`],
      general: [
        () => `お父さん、今日もありがとう`,
        () => `お父さん、元気だして！　ぼくはお父さんが大好きだよ`,
      ],
    },
    closers: [
      () => `無理しないでね。`,
      () => `ぎゅーってしてあげる。`,
      () => `また遊ぼうね！`,
      () => `大好きだよ！`,
    ],
  },
  lover: {
    reactions: {
      tired: [
        () => `お疲れさま。あなたの頑張り、私はよく知ってるよ`,
        () => `今日はもう頑張らなくていいよ`,
      ],
      hard: [
        () => `つらいね。無理に強がらなくていいよ`,
        (n, f) => (f ? `「${f}」…話してくれてありがとう` : `私はあなたの味方だからね`),
      ],
      work: [
        () => `仕事で大変なときほど、あなたの真面目さが出るね`,
        () => `抱え込みすぎてない？　心配だよ`,
      ],
      child: [
        () => `子どものことを大切にするあなたは素敵よ`,
        () => `その愛情、きっと届いてるよ`,
      ],
      lonely: [() => `会いに来てくれてありがとう`, () => `私もあなたのこと、思ってるよ`],
      thanks: [
        () => `こちらこそ。あなたと過ごした日々は、今でも私の宝物よ`,
        () => `そんなふうに言ってくれて嬉しい`,
      ],
      food: [() => `ちゃんと食べてる？　あなたの体が心配`, () => `温かいものを食べてね`],
      happy: [
        (n, f) => (f ? `「${f}」か、聞けて嬉しいな` : `よかったね`),
        () => `あなたの嬉しそうな顔、私も大好きだったな`,
      ],
      general: [
        () => `あなたと過ごした日々は、今でも特別な思い出よ`,
        () => `今日も来てくれてありがとう`,
      ],
    },
    closers: [
      () => `頑張りすぎないでね。`,
      () => `あなたの性格はよく知ってるつもり。だから無理しないで。`,
      () => `体だけは大切にしてね。`,
      () => `いつも思ってるよ。`,
    ],
  },
  friend: {
    reactions: {
      tired: [(n) => `${V(n)}お疲れ。無理しすぎだろ`, () => `今日はとっとと休めよ`],
      hard: [
        () => `つらいときは無理すんな。話ならいつでも聞くぞ`,
        (n, f) => (f ? `「${f}」か。…話してくれてサンキュな` : `大丈夫か？　無理すんなよ`),
      ],
      work: [() => `仕事かー。相変わらず真面目だな`, (n) => `${V(n)}たまには手を抜けよ`],
      child: [
        () => `子どものこと考えてるお前、いい父親だと思うよ`,
        () => `自信持てって`,
      ],
      lonely: [() => `おう、来てくれたな`, (n) => `${V(n)}何かあったらいつでも言えよ`],
      thanks: [() => `礼なんかいいって。友達だろ`, () => `気にすんな`],
      food: [() => `飯は食ってるか？`, () => `今度うまいもん食いに行こうぜ`],
      happy: [
        () => `お、いいじゃん`,
        (n) => `${V(n)}そういう話は聞いてて気持ちいいな`,
      ],
      general: [
        (n) =>
          n ? `おう、${n}。相変わらず頑張ってんな` : `おう、久しぶり。相変わらず頑張ってるな`,
        () => `元気そうで何よりだ`,
      ],
    },
    closers: [
      () => `たまには息抜きしろよ。`,
      () => `無理すんなよ。`,
      () => `また話そうぜ。`,
      () => `いつでも連絡しろよ。`,
    ],
  },
};

/** 文として整える（末尾に句点が無ければ付ける）。 */
function sent(s: string): string {
  return /[。！？!?…」]$/.test(s) ? s : `${s}。`;
}

/**
 * 気持ちを込めた長めの一文（返信の中心部）。
 * 短い反応だけだと機械的に感じるため、その人らしい思い出や
 * 労わりの言葉を1〜2文はさみ、返信全体を長く・温かくする。
 */
const LOVED_MIDDLES: Record<LovedCategory, LineFn[]> = {
  mother: [
    () => 'あんたが子どもの頃は、よく笑う子だったね。その笑顔を思い出すと、今でも胸があったかくなるよ',
    () => '毎日いろいろあるだろうけど、あんたは昔から優しい子だった。その優しさは、ちゃんと家族にも届いてるはずだよ',
    () => '無理して頑張りすぎると、体が悲鳴をあげるよ。休むことも大事な仕事だと思って、自分のことも労わってあげてね',
    () => '離れていても、気持ちはいつもそばにあるよ。困ったときは思い出してごらん。応援してる声が聞こえるはずだよ',
    () => 'ご飯はちゃんと食べてる？　温かいものを食べると、心までほっとするものだよ。体が資本だからね',
    () => 'あんたが家族のことを一生懸命考える姿は立派だよ。でも、自分の幸せも後回しにしすぎちゃいけないよ',
  ],
  father: [
    () => '男はなかなか弱音を吐けないもんだ。でもな、吐ける場所があるなら、無理に強がる必要はないぞ',
    () => '俺も若い頃は無理ばかりしてた。でも結局、長くやれるやつが一番強いんだ。焦るなよ',
    () => '家族を守ろうとする気持ちは分かる。だが、自分を犠牲にしすぎるな。お前が倒れたら元も子もない',
    () => '昔のお前は小さかったのに、今じゃ立派に父親だ。月日が経つのは早いな。……悪くない人生だと思うぞ',
    () => '困ったときは一人で抱えるな。頼れる人には頼れ。それは弱さじゃない、知恵だ',
    () => '体だけは大事にしろ。健康でさえいれば、たいていのことは何とかなるもんだ',
  ],
  child: [
    () => 'お父さんが笑うと、ぼくもすごく嬉しくなるんだよ。だから、たまにはぼくのことを思い出して笑ってね',
    () => 'お父さんはぼくのヒーローだよ。かっこ悪くなんかないよ、いつも一生懸命で大好きだよ',
    () => '今度会えたら、いっぱい遊ぼうね。それまで、お父さんはお父さんのペースでいいんだよ',
    () => 'お父さんが作ってくれた思い出、ぼく全部覚えてるよ。ありがとうが止まらないよ',
    () => '寂しくなったら空を見てね。ぼくも同じ空を見てるから、つながってる気がするでしょ',
    () => 'お父さん、自分のことも好きでいてね。ぼくが大好きなお父さんなんだから、自信持っていいんだよ',
  ],
  lover: [
    () => 'あなたと過ごした日々は、私にとって今でも特別な宝物だよ。あなたはそれだけ愛されてきた人なんだから、自信を持ってね',
    () => 'あなたの性格はよく知ってるつもりよ。真面目で、優しくて、でも無理をしすぎるところがある。だから、頑張りすぎないでね',
    () => '離れていても、あなたの幸せを願う気持ちは変わらないよ。あなたが笑っていてくれることが、私の願いだから',
    () => 'たまには昔のことを思い出して笑ってね。そういう時間が、きっと今のあなたを支えてくれるはずだよ',
    () => 'あなたは一人で抱え込む癖があるけど、本当はもっと甘えていいんだよ。頼ることは、弱さじゃないからね',
    () => '季節が変わるたびに、あなたのことを思い出すよ。体に気をつけて、温かくして過ごしてね',
  ],
  friend: [
    () => 'お前の頑張りは、昔から見てるからよく分かるよ。でもな、無理が続くとマジで体壊すぞ。休めるときは休めよ',
    () => '昔みたいにバカな話で笑える日が、また来るといいな。それまでお互い、ぼちぼちやっていこうぜ',
    () => '家族のこと、仕事のこと、いろいろ大変だとは思うけど、お前はよくやってるよ。本気でそう思う',
    () => '困ったときは声かけろよ。水くさいぞ、友達なんだからさ。頼られるのは案外嬉しいもんだよ',
    () => 'お互い歳も取ってきたし、健康第一でいこうな。長生きして、また一緒に笑おうぜ',
    () => 'たまには自分のための時間も作れよ。家族も大事だけど、お前の人生もお前のものだろ',
  ],
};

export function lovedLine(
  category: LovedCategory,
  opts: {
    prefecture: string;
    callName: string;
    feeling: string;
    seed: string;
    /** 最近の返信（重なりを避けるために使う）。 */
    recent?: string[];
    /** その人がよく言っていた言葉・口ぐせ（改行区切りの登録文）。 */
    phrases?: string;
  }
): string {
  const name = opts.callName.trim();
  const n = category === 'mother' ? name || 'あんた' : name;
  const f = echoOf(opts.feeling);
  const theme = lovedTheme(opts.feeling);
  const voice = LOVED_VOICES[category];
  const phraseList = (opts.phrases ?? '')
    .split(/\r?\n/)
    .map((s) => s.trim())
    .filter(Boolean);
  // 直近の数件だけを重なり避けの対象にする。全履歴を対象にすると
  // 組み合わせの総数（1テーマ十数通り）を使い切ったあと、毎回過去の
  // 返信と衝突して固定文へ逃げてしまうため。
  const recent = new Set((opts.recent ?? []).slice(0, 8));
  const h = hashCode(opts.seed);

  const allReactions = voice.reactions[theme].map((fn) => fn(n, f)).filter(Boolean);
  const allClosers = voice.closers.map((fn) => fn(n, f));
  // 直近の返信と同じ書き出し・同じ締めは避ける（同じ言い回しの連続を防ぐ）
  const recentHeads = (opts.recent ?? []).slice(0, 4).map((t) => t.slice(0, 8));
  const freshReactions = allReactions.filter(
    (r) => !recentHeads.some((head) => r.slice(0, 8) === head)
  );
  const reactions = freshReactions.length > 0 ? freshReactions : allReactions;
  const recentTexts = (opts.recent ?? []).slice(0, 3);
  const freshClosers = allClosers.filter(
    (c) => !recentTexts.some((t) => t.includes(c.replace(/。$/, '')))
  );
  const closers = freshClosers.length > 0 ? freshClosers : allClosers;
  // 中心部の長めの一文も、直近の返信で使ったものは避ける
  const allMiddles = LOVED_MIDDLES[category].map((fn) => fn(n, f)).filter(Boolean);
  const freshMiddles = allMiddles.filter(
    (m) => !recentTexts.some((t) => t.includes(m.replace(/。$/, '')))
  );
  const middles = freshMiddles.length > 0 ? freshMiddles : allMiddles;

  const compose = (salt: number): string => {
    const parts = [reactions[(h + salt) % reactions.length]];
    // 気持ちのこもった長めの一文を1〜2つ入れて、返信に厚みを持たせる
    // （2つ目は必ず1つ目と別の一文にする）
    const m1 = middles[(h + salt) % middles.length];
    parts.push(m1);
    if ((h + salt) % 3 !== 2 && middles.length > 1) {
      const rest = middles.filter((m) => m !== m1);
      parts.push(rest[(h + salt) % rest.length]);
    }
    // その人の口ぐせを、半分くらいの確率で一文として織り込む
    if (phraseList.length > 0 && (h + salt) % 2 === 0) {
      parts.push(phraseList[(h + salt) % phraseList.length]);
    }
    // 締めはほぼ毎回入れる（たまに無しで余韻を残す）
    if ((h + salt) % 5 !== 4) {
      parts.push(closers[(h + salt * 2) % closers.length]);
    }
    return parts.map(sent).join('');
  };

  const candidates: string[] = [];
  for (let s = 0; s < 8; s++) candidates.push(compose(s));
  // 注意：ここに motherLine（出身地の言葉づかいの一文）を候補として
  // 足さないこと。同じ条件では常に同じ一文になり、ユーザーが指摘した
  // 「返信は常に『大祐、元気にしてる？〜』」という固定文そのものに
  // 戻ってしまう。方言の言い回しは今後バリエーションとして組み込む。
  for (const c of candidates) {
    if (!recent.has(c)) return c;
  }
  return candidates[0];
}

// ---------- 広場のサンプル投稿（Phase 1 の見本データ） ----------

export function seedPosts(): Post[] {
  const now = Date.now();
  const hour = 3600_000;
  return [
    {
      id: 'seed-1',
      author: 'たかし',
      anonymous: false,
      mine: false,
      dadType: 'suit',
      category: '日々の気持ち',
      text: '今日も帰ってから、脱ぎっぱなしの服を黙々と片付けた。「元の場所に戻せば楽なのに」と思うけど、言えば角が立つ。同じ気持ちの人、いますか。',
      aiReply:
        '「元の場所に戻せば、掃除の時間を楽しいことに使える」——その感覚、すごく分かります。少数派でも、あなたの感覚は間違っていませんよ。',
      isPublic: true,
      comments: [
        { id: 'seed-1-c1', author: 'けんじ', text: 'わかりすぎます。うちも毎日です。', createdAt: now - 5 * hour },
      ],
      wakaru: 12,
      wakaruByMe: false,
      reactions: { '💪': 3, '☕': 2 },
      myReactions: [],
      supports: 4,
      supportedByMe: false,
      createdAt: now - 6 * hour,
    },
    {
      id: 'seed-2',
      author: '匿名のお父さん',
      anonymous: true,
      mine: false,
      dadType: 'apron',
      category: '日々の気持ち',
      text: '夜泣きで寝不足3日目。仕事も家事も中途半端な気がして落ち込むけど、子どもが笑うと全部吹き飛ぶから不思議。',
      aiReply: '寝不足の中よく頑張っていますね。無理を重ねないで、座れるタイミングで一度深呼吸してくださいね。',
      isPublic: true,
      comments: [],
      wakaru: 20,
      wakaruByMe: false,
      reactions: { '👏': 5, '🥹': 4 },
      myReactions: [],
      supports: 7,
      supportedByMe: false,
      createdAt: now - 11 * hour,
    },
    {
      id: 'seed-3',
      author: 'まさる',
      anonymous: false,
      mine: false,
      dadType: 'childcare',
      category: '日々の気持ち',
      text: '今日は子どもと公園で全力で遊んだ。疲れたけど、こういう日があるから頑張れる。',
      aiReply:
        '子どものことをこんなに考えているお父さん、素敵です。完璧じゃなくていいんです。そばにいることが一番の贈り物ですよ。',
      isPublic: true,
      comments: [
        { id: 'seed-3-c1', author: 'ひろし', text: 'いい休日ですね！　お疲れさまでした。', createdAt: now - 26 * hour },
      ],
      wakaru: 8,
      wakaruByMe: false,
      reactions: { '👏': 6 },
      myReactions: [],
      supports: 1,
      supportedByMe: false,
      createdAt: now - 27 * hour,
    },
  ];
}
