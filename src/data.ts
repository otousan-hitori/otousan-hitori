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

// ---------- 俳句と言葉 ----------

export const HAIKU_LIST: { text: string; author: string }[] = [
  { text: '閑さや　岩にしみ入る　蝉の声', author: '松尾芭蕉' },
  { text: '柿くへば　鐘が鳴るなり　法隆寺', author: '正岡子規' },
  { text: '春の海　ひねもすのたり　のたりかな', author: '与謝蕪村' },
  { text: '目には青葉　山ほととぎす　初鰹', author: '山口素堂' },
  { text: '朝顔に　つるべ取られて　もらい水', author: '加賀千代女' },
  { text: '古池や　蛙飛びこむ　水の音', author: '松尾芭蕉' },
  { text: '雀の子　そこのけそこのけ　お馬が通る', author: '小林一茶' },
  { text: '痩せ蛙　負けるな一茶　これにあり', author: '小林一茶' },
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

// ---------- 会いにいく：ひと言テンプレート ----------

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

export function lovedLine(
  category: LovedCategory,
  opts: { prefecture: string; callName: string; feeling: string; seed: string }
): string {
  const { prefecture, callName, feeling } = opts;
  const name = callName.trim();
  switch (category) {
    case 'mother':
      return motherLine(regionOf(prefecture), name, feeling);
    case 'father':
      return name
        ? `${name}、よくやってる。無理すんな。体だけは大事にしろよ。……たまには顔見せに来い。`
        : 'よくやってる。無理すんな、体だけは大事にしろよ。お前は立派になったな。';
    case 'child':
      return 'お父さん、元気だして！　いつもがんばってくれてありがとう。ぼくはお父さんが大好きだよ！';
    case 'lover':
      return 'あなたと過ごした日々は、今でも特別な思い出よ。あなたの性格はよく知ってるつもり。だから、頑張りすぎないでね。';
    case 'friend':
      return name
        ? `おう、${name}。相変わらず頑張ってんな。たまには息抜きしろよ。何かあったらいつでも言えよ。`
        : 'おう、久しぶり。相変わらず頑張ってるな。無理すんなよ。たまにはゆっくり話そうぜ。';
  }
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
