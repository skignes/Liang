import type { Course, Exercise, VocabItem } from '../types'

// ---------------------------------------------------------------------------
// Content engine.
//
// Difficulty is progressive:
//   level 1 = match + reverse match + pinyin
//   level 2 = + listening
// Special exercises (tone / fill blank / writing / speak / build sentence /
// translate) are authored per lesson and increase as the level rises.
// Wrong answers are drawn from the whole course's vocabulary (not just the
// current lesson), so questions stay challenging even in early lessons.
// ---------------------------------------------------------------------------

let seq = 0
const eid = (): string => `ex${++seq}`

function shuffle<T>(arr: T[]): T[] {
  const a = [...arr]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

/** Keep only items whose extracted value is unique within the list. */
function uniqueBy(vocab: VocabItem[], extract: (v: VocabItem) => string): VocabItem[] {
  const counts = new Map<string, number>()
  for (const v of vocab) counts.set(extract(v), (counts.get(extract(v)) ?? 0) + 1)
  return vocab.filter((v) => (counts.get(extract(v)) ?? 0) === 1)
}

function mcq(
  type: Exercise['type'],
  prompt: string,
  answer: string,
  valuePool: string[],
  audio?: string,
): Exercise {
  const unique = Array.from(new Set(valuePool)).filter((v) => v !== answer)
  const distractors = shuffle(unique).slice(0, 3)
  return {
    id: eid(),
    type,
    prompt,
    answer,
    options: shuffle([...distractors, answer]),
    ...(audio ? { audio } : {}),
  }
}

function makeMcq(vocab: VocabItem[], level: number): Exercise[] {
  const out: Exercise[] = []
  const meanings = vocab.map((x) => x.meaning)
  const pinyins = vocab.map((x) => x.pinyin)
  const hanzi = vocab.map((x) => x.hanzi)

  if (level >= 1) {
    for (const v of uniqueBy(vocab, (x) => x.meaning)) {
      out.push(mcq('match', v.hanzi, v.meaning, meanings))
    }
    for (const v of uniqueBy(vocab, (x) => x.meaning)) {
      out.push(mcq('reverseMatch', v.meaning, v.hanzi, hanzi))
    }
    for (const v of uniqueBy(vocab, (x) => x.pinyin)) {
      out.push(mcq('pinyin', v.hanzi, v.pinyin, pinyins))
    }
  }
  if (level >= 2) {
    for (const v of uniqueBy(vocab, (x) => x.pinyin)) {
      out.push(mcq('listen', '', v.hanzi, hanzi, v.hanzi))
    }
  }
  return out
}

interface RawLesson {
  id: string
  title: string
  vocab: VocabItem[]
  extra: Exercise[]
  level: number
}

function lesson(
  id: string,
  title: string,
  vocab: VocabItem[],
  extra: Exercise[] = [],
  level = 2,
): RawLesson {
  return { id, title, vocab, extra, level }
}

// --- Special exercise builders ---
const bs = (answer: string, meaning: string, wordBank: string[]): Exercise => ({
  id: eid(),
  type: 'buildSentence',
  prompt: 'Build the sentence',
  answer,
  meaning,
  wordBank,
})

const fb = (sentence: string, blank: string, options: string[], meaning: string): Exercise => ({
  id: eid(),
  type: 'fillBlank',
  prompt: 'Fill in the blank',
  sentence,
  blank,
  answer: blank,
  options,
  meaning,
})

const wr = (hanzi: string, pinyin: string, meaning: string): Exercise => ({
  id: eid(),
  type: 'writing',
  prompt: 'Trace the character',
  hanzi,
  pinyin,
  meaning,
  answer: hanzi,
})

const spk = (hanzi: string, pinyin: string): Exercise => ({
  id: eid(),
  type: 'speak',
  prompt: 'Repeat aloud',
  hanzi,
  pinyin,
  audio: hanzi,
  answer: hanzi,
})

const tr = (hanzi: string, pinyin: string, answer: string, options: string[]): Exercise => ({
  id: eid(),
  type: 'translate',
  prompt: 'What does this mean?',
  hanzi,
  pinyin,
  answer,
  options,
})

// ---------------------------------------------------------------------------
// Vocabulary helper
// ---------------------------------------------------------------------------

const v = (id: string, hanzi: string, pinyin: string, meaning: string): VocabItem => ({
  id,
  hanzi,
  pinyin,
  meaning,
})

// ---------------------------------------------------------------------------
// Unit 1 — Hello (你好)
// ---------------------------------------------------------------------------

const u1l1 = lesson('u1l1', 'Hello', [
  v('nihao', '你好', 'nǐ hǎo', 'hello'),
  v('ni', '你', 'nǐ', 'you'),
  v('hao', '好', 'hǎo', 'good'),
], [spk('你好', 'nǐ hǎo'), fb('你好', '好', ['好', '我', '吗'], 'hello'), wr('好', 'hǎo', 'good')], 1)

const u1l2 = lesson('u1l2', 'Polite & plural you', [
  v('nin', '您', 'nín', 'you (polite)'),
  v('nimen', '你们', 'nǐmen', 'you (plural)'),
  v('laoshi', '老师', 'lǎoshī', 'teacher'),
], [spk('老师好', 'lǎoshī hǎo'), fb('老师', '师', ['师', '老', '好'], 'teacher')], 1)

const u1l3 = lesson('u1l3', 'Thank you', [
  v('xiexie', '谢谢', 'xièxie', 'to thank'),
  v('bukeqi', '不客气', 'bú kèqi', "you're welcome"),
  v('bu', '不', 'bù', 'not'),
  v('keqi', '客气', 'kèqi', 'polite'),
], [bs('不客气', "You're welcome", ['不', '客气', '谢谢']), spk('谢谢', 'xièxie'), tr('谢谢', 'xièxie', 'Thank you', ['Thank you', 'Sorry', 'Goodbye', 'Please']), fb('不客气', '客', ['客', '气', '谢'], "You're welcome")], 2)

const u1l4 = lesson('u1l4', 'Sorry & goodbye', [
  v('duibuqi', '对不起', 'duìbuqǐ', 'sorry'),
  v('meiguanxi', '没关系', 'méi guānxi', "it doesn't matter"),
  v('zaijian', '再见', 'zàijiàn', 'goodbye'),
], [bs('再见', 'Goodbye', ['再', '见', '请']), spk('对不起', 'duìbuqǐ')], 2)

const u1l5 = lesson('u1l5', 'Classroom words', [
  v('qing', '请', 'qǐng', 'please'),
  v('jin', '进', 'jìn', 'to enter'),
  v('zuo', '坐', 'zuò', 'to sit'),
], [bs('请进', 'Please come in', ['请', '进', '坐'])], 2)

const u1l6 = lesson('u1l6', 'Classroom actions', [
  v('ting', '听', 'tīng', 'to listen'),
  v('shuo', '说', 'shuō', 'to say'),
  v('du', '读', 'dú', 'to read'),
  v('xie', '写', 'xiě', 'to write'),
], [wr('好', 'hǎo', 'good'), spk('请坐', 'qǐng zuò')], 3)

// ---------------------------------------------------------------------------
// Unit 2 — How are you? (你好吗)
// ---------------------------------------------------------------------------

const u2l1 = lesson('u2l1', 'How are you?', [
  v('ma', '吗', 'ma', '(question particle)'),
  v('wo', '我', 'wǒ', 'I, me'),
  v('hen', '很', 'hěn', 'very'),
], [bs('你好吗', 'How are you?', ['你', '好', '吗']), spk('你好吗', 'nǐ hǎo ma'), tr('你好吗', 'nǐ hǎo ma', 'How are you?', ['How are you?', 'Are you busy?', 'Goodbye', 'Thank you']), fb('我很好', '很', ['很', '不', '也'], "I'm very well")], 2)

const u2l2 = lesson('u2l2', 'And you?', [
  v('ne', '呢', 'ne', '(question particle)'),
  v('ye', '也', 'yě', 'too, also'),
  v('dou', '都', 'dōu', 'both, all'),
], [bs('我很好', "I'm very well", ['我', '很', '好'])], 2)

const u2l3 = lesson('u2l3', 'Family 1', [
  v('baba', '爸爸', 'bàba', 'father, dad'),
  v('mama', '妈妈', 'māma', 'mother, mom'),
  v('gege', '哥哥', 'gēge', 'elder brother'),
  v('jiejie', '姐姐', 'jiějie', 'elder sister'),
], [bs('我爸爸', 'my father', ['我', '爸爸', '妈妈']), spk('爸爸', 'bàba')], 2)

const u2l4 = lesson('u2l4', 'Family 2', [
  v('didi', '弟弟', 'dìdi', 'younger brother'),
  v('meimei', '妹妹', 'mèimei', 'younger sister'),
  v('airen', '爱人', 'àiren', 'husband or wife'),
], [bs('我妈妈', 'my mother', ['我', '妈妈', '哥哥'])], 2)

const u2l5 = lesson('u2l5', 'People', [
  v('ta_he', '他', 'tā', 'he, him'),
  v('ta_she', '她', 'tā', 'she, her'),
  v('tamen', '他们', 'tāmen', 'they, them'),
], [wr('我', 'wǒ', 'I, me'), spk('我很好', 'wǒ hěn hǎo')], 3)

const u2l6 = lesson('u2l6', 'Feelings', [
  v('mang', '忙', 'máng', 'busy'),
  v('lei', '累', 'lèi', 'tired'),
  v('e', '饿', 'è', 'hungry'),
  v('ke', '渴', 'kě', 'thirsty'),
], [bs('你忙吗', 'Are you busy?', ['你', '忙', '吗'])], 3)

// ---------------------------------------------------------------------------
// Unit 3 — What do you eat? (你吃什么)
// ---------------------------------------------------------------------------

const u3l1 = lesson('u3l1', 'School things 1', [
  v('shu', '书', 'shū', 'book'),
  v('bi', '笔', 'bǐ', 'pen'),
  v('benzi', '本子', 'běnzi', 'notebook'),
], [spk('书', 'shū')], 2)

const u3l2 = lesson('u3l2', 'School things 2', [
  v('cidian', '词典', 'cídiǎn', 'dictionary'),
  v('shubao', '书包', 'shūbāo', 'schoolbag'),
  v('xiangpi', '橡皮', 'xiàngpí', 'eraser'),
  v('qianbi', '铅笔', 'qiānbǐ', 'pencil'),
  v('zhi', '纸', 'zhǐ', 'paper'),
], [], 2)

const u3l3 = lesson('u3l3', 'Buying', [
  v('mai', '买', 'mǎi', 'to buy'),
  v('shenme', '什么', 'shénme', 'what'),
], [bs('我买书', 'I buy books', ['我', '买', '书']), spk('你买什么', 'nǐ mǎi shénme')], 2)

const u3l4 = lesson('u3l4', 'Food', [
  v('mifan', '米饭', 'mǐfàn', 'rice'),
  v('jiaozi', '饺子', 'jiǎozi', 'dumpling'),
  v('miantiao', '面条', 'miàntiáo', 'noodles'),
  v('mianbao', '面包', 'miànbāo', 'bread'),
], [bs('我吃米饭', 'I eat rice', ['我', '吃', '米饭']), wr('买', 'mǎi', 'to buy')], 3)

const u3l5 = lesson('u3l5', 'Drinks', [
  v('kafei', '咖啡', 'kāfēi', 'coffee'),
  v('niunai', '牛奶', 'niúnǎi', 'milk'),
  v('cha', '茶', 'chá', 'tea'),
  v('pijiu', '啤酒', 'píjiǔ', 'beer'),
  v('kele', '可乐', 'kělè', 'cola'),
  v('kuangquanshui', '矿泉水', 'kuàngquánshuǐ', 'mineral water'),
], [bs('我喝咖啡', 'I drink coffee', ['我', '喝', '咖啡'])], 3)

// ---------------------------------------------------------------------------
// Unit 4 — How much? (多少钱)
// ---------------------------------------------------------------------------

const u4l1 = lesson('u4l1', 'Numbers 1–5', [
  v('yi', '一', 'yī', 'one'),
  v('er', '二', 'èr', 'two'),
  v('san', '三', 'sān', 'three'),
  v('si', '四', 'sì', 'four'),
  v('wu', '五', 'wǔ', 'five'),
], [], 2)

const u4l2 = lesson('u4l2', 'Numbers 6–10', [
  v('liu', '六', 'liù', 'six'),
  v('qi', '七', 'qī', 'seven'),
  v('ba', '八', 'bā', 'eight'),
  v('jiu', '九', 'jiǔ', 'nine'),
  v('shi', '十', 'shí', 'ten'),
], [wr('一', 'yī', 'one'), wr('三', 'sān', 'three')], 2)

const u4l3 = lesson('u4l3', 'Money', [
  v('duoshao', '多少', 'duōshao', 'how much'),
  v('qian', '钱', 'qián', 'money'),
  v('kuai', '块', 'kuài', 'yuan (spoken)'),
  v('yuan', '元', 'yuán', 'yuan'),
  v('mao', '毛', 'máo', 'mao (0.1 yuan)'),
  v('jiao', '角', 'jiǎo', 'jiao (0.1 yuan)'),
  v('fen', '分', 'fēn', 'fen (0.01 yuan)'),
], [bs('多少钱', 'How much?', ['多少', '钱', '要']), tr('多少钱', 'duōshao qián', 'How much is it?', ['How much is it?', 'Where is it?', 'What is it?', 'How many?'])], 3)

const u4l4 = lesson('u4l4', 'Measure words', [
  v('liang', '两', 'liǎng', 'two (before measure words)'),
  v('bai', '百', 'bǎi', 'hundred'),
  v('bei', '杯', 'bēi', 'cup'),
  v('ge', '个', 'gè', '(measure word)'),
  v('ping', '瓶', 'píng', 'bottle'),
  v('ben', '本', 'běn', '(measure word for books)'),
], [bs('一瓶矿泉水', 'a bottle of mineral water', ['一', '瓶', '矿泉水']), wr('钱', 'qián', 'money')], 3)

const u4l5 = lesson('u4l5', 'Exchanging money', [
  v('yao', '要', 'yào', 'to want'),
  v('huan', '换', 'huàn', 'to change, exchange'),
  v('meiyuan', '美元', 'měiyuán', 'US dollar'),
  v('renminbi', '人民币', 'rénmínbì', 'RMB'),
], [bs('我要换钱', 'I want to exchange money', ['我', '要', '换', '钱']), spk('多少钱', 'duōshao qián')], 3)

// ---------------------------------------------------------------------------
// Unit 5 — Where is the library? (图书馆在哪儿)
// ---------------------------------------------------------------------------

const u5l1 = lesson('u5l1', 'Places 1', [
  v('tushuguan', '图书馆', 'túshūguǎn', 'library'),
  v('yinhang', '银行', 'yínháng', 'bank'),
  v('shitang', '食堂', 'shítáng', 'dining hall'),
  v('yiyuan', '医院', 'yīyuàn', 'hospital'),
], [spk('图书馆', 'túshūguǎn')], 2)

const u5l2 = lesson('u5l2', 'Places 2', [
  v('sushe', '宿舍', 'sùshè', 'dormitory'),
  v('shangdian', '商店', 'shāngdiàn', 'shop'),
  v('shudian', '书店', 'shūdiàn', 'bookstore'),
  v('youju', '邮局', 'yóujú', 'post office'),
], [], 2)

const u5l3 = lesson('u5l3', 'Places 3', [
  v('bangongshi', '办公室', 'bàngōngshì', 'office'),
  v('liuxuesheng', '留学生', 'liúxuéshēng', 'overseas student'),
  v('lou', '楼', 'lóu', 'building'),
  v('hao', '号', 'hào', 'number'),
], [], 2)

const u5l4 = lesson('u5l4', 'Where?', [
  v('naer', '哪儿', 'nǎr', 'where'),
  v('naer_there', '那儿', 'nàr', 'there'),
  v('zai', '在', 'zài', 'at, in, on'),
  v('jiu', '就', 'jiù', 'just'),
], [bs('图书馆在哪儿', 'Where is the library?', ['图书馆', '在', '哪儿']), wr('图', 'tú', 'map'), tr('图书馆在哪儿', 'túshūguǎn zài nǎr', 'Where is the library?', ['Where is the library?', 'Where is the bank?', 'I go to the library', 'How much?']), fb('图书馆', '馆', ['馆', '店', '堂'], 'library')], 3)

const u5l5 = lesson('u5l5', 'Asking the way', [
  v('qingwen', '请问', 'qǐngwèn', 'excuse me'),
  v('zhidao', '知道', 'zhīdào', 'to know'),
  v('qu', '去', 'qù', 'to go'),
], [bs('我去图书馆', 'I go to the library', ['我', '去', '图书馆']), spk('图书馆在哪儿', 'túshūguǎn zài nǎr')], 3)

// ---------------------------------------------------------------------------
// Unit 6 — Let me introduce (我来介绍一下)
// ---------------------------------------------------------------------------

const u6l1 = lesson('u6l1', 'Class & school', [
  v('ban', '班', 'bān', 'class'),
  v('xuesheng', '学生', 'xuésheng', 'student'),
  v('women', '我们', 'wǒmen', 'we, us'),
  v('jiaoshi', '教室', 'jiàoshì', 'classroom'),
], [bs('我们是学生', 'We are students', ['我们', '是', '学生']), spk('我们', 'wǒmen')], 2)

const u6l2 = lesson('u6l2', 'Friends', [
  v('pengyou', '朋友', 'péngyou', 'friend'),
  v('tongxue', '同学', 'tóngxué', 'classmate'),
  v('he', '和', 'hé', 'and, with'),
], [bs('我和朋友', 'my friend and I', ['我', '和', '朋友'])], 2)

const u6l3 = lesson('u6l3', 'Possession 的', [
  v('de', '的', 'de', '(possessive particle)'),
  v('gaoxing', '高兴', 'gāoxìng', 'happy'),
  v('piaoliang', '漂亮', 'piàoliang', 'pretty'),
], [bs('我的书', 'my book', ['我', '的', '书']), wr('的', 'de', '(particle)')], 3)

const u6l4 = lesson('u6l4', 'Praise', [
  v('congming', '聪明', 'cōngming', 'clever'),
  v('keai', '可爱', "kě'ài", 'lovely'),
  v('shuai', '帅', 'shuài', 'handsome'),
], [bs('我很高兴', 'I am happy', ['我', '很', '高兴']), spk('很高兴', 'hěn gāoxìng')], 3)

const u6l5 = lesson('u6l5', 'Describing', [
  v('xin', '新', 'xīn', 'new'),
  v('hou', '厚', 'hòu', 'thick'),
  v('da', '大', 'dà', 'big'),
  v('xiao', '小', 'xiǎo', 'small'),
], [wr('大', 'dà', 'big'), wr('小', 'xiǎo', 'small')], 3)

const u6l6 = lesson('u6l6', 'Countries', [
  v('zhongguo', '中国', 'Zhōngguó', 'China'),
  v('meiguo', '美国', 'Měiguó', 'America'),
  v('hanguo', '韩国', 'Hánguó', 'Korea'),
  v('riben', '日本', 'Rìběn', 'Japan'),
  v('faguo', '法国', 'Fǎguó', 'France'),
  v('deguo', '德国', 'Déguó', 'Germany'),
  v('eluosi', '俄罗斯', 'Éluósī', 'Russia'),
  v('yidali', '意大利', 'Yìdàlì', 'Italy'),
  v('xibanya', '西班牙', 'Xībānyá', 'Spain'),
  v('yingguo', '英国', 'Yīngguó', 'England'),
], [bs('我是中国人', 'I am Chinese', ['我', '是', '中国人']), wr('中', 'zhōng', 'middle'), spk('中国', 'Zhōngguó')], 3)

// ---------------------------------------------------------------------------
// Unit 7 — How is your health? (你身体好吗)
// ---------------------------------------------------------------------------

const u7l1 = lesson('u7l1', 'Health & study', [
  v('shenti', '身体', 'shēntǐ', 'body, health'),
  v('xuexi', '学习', 'xuéxí', 'to study'),
  v('chengji', '成绩', 'chéngjì', 'score, grade'),
], [bs('我身体很好', 'My health is very good', ['我', '身体', '很', '好']), spk('你身体好吗', 'nǐ shēntǐ hǎo ma')], 2)

const u7l2 = lesson('u7l2', 'Adverbs', [
  v('mamahuhu', '马马虎虎', 'mǎmǎhūhū', 'so-so'),
  v('nuli', '努力', 'nǔlì', 'hardworking'),
  v('feichang', '非常', 'fēicháng', 'very'),
  v('bijiao', '比较', 'bǐjiào', 'relatively'),
  v('ting', '挺', 'tǐng', 'quite'),
  v('zuijin', '最近', 'zuìjìn', 'recently'),
], [wr('学', 'xué', 'to study')], 3)

const u7l3 = lesson('u7l3', 'Far & near', [
  v('tai', '太', 'tài', 'too'),
  v('yuan', '远', 'yuǎn', 'far'),
  v('jin_near', '近', 'jìn', 'near'),
  v('li', '离', 'lí', 'from (distance)'),
  v('xuexiao', '学校', 'xuéxiào', 'school'),
], [bs('宿舍离教室远不远', 'Is the dorm far from the classroom?', ['宿舍', '离', '教室', '远', '不', '远'])], 3)

const u7l4 = lesson('u7l4', 'To have', [
  v('you', '有', 'yǒu', 'to have'),
  v('meiyou', '没有', 'méiyǒu', 'to not have'),
  v('li_inside', '里', 'lǐ', 'inside'),
], [bs('我有朋友', 'I have friends', ['我', '有', '朋友']), wr('有', 'yǒu', 'to have'), fb('我有朋友', '有', ['有', '没', '在'], 'I have friends')], 3)

const u7l5 = lesson('u7l5', 'Things at home', [
  v('kongtiao', '空调', 'kōngtiáo', 'air conditioner'),
  v('tongwu', '同屋', 'tóngwū', 'roommate'),
  v('dianshi', '电视', 'diànshì', 'television'),
  v('diannao', '电脑', 'diànnǎo', 'computer'),
  v('zenmeyang', '怎么样', 'zěnmeyàng', 'how about'),
  v('bucuo', '不错', 'búcuò', 'not bad'),
  v('duo', '多', 'duō', 'many, much'),
], [bs('宿舍里有空调', 'There is an air conditioner in the dorm', ['宿舍', '里', '有', '空调']), spk('我有朋友', 'wǒ yǒu péngyou')], 3)

// ---------------------------------------------------------------------------
// Unit 8 — What nationality? (你是哪国人)
// ---------------------------------------------------------------------------

const u8l1 = lesson('u8l1', 'Name & surname', [
  v('jiao', '叫', 'jiào', 'to be called'),
  v('mingzi', '名字', 'míngzi', 'name'),
  v('xing', '姓', 'xìng', 'surname'),
], [bs('你叫什么名字', 'What is your name?', ['你', '叫', '什么', '名字']), spk('你叫什么名字', 'nǐ jiào shénme míngzi'), tr('你叫什么名字', 'nǐ jiào shénme míngzi', 'What is your name?', ['What is your name?', 'What nationality are you?', 'Where are you from?', 'How are you?']), fb('名字', '字', ['字', '国', '天'], 'name')], 2)

const u8l2 = lesson('u8l2', 'Honorifics', [
  v('ming', '名', 'míng', 'given name'),
  v('zi', '字', 'zì', 'character, word'),
  v('gui', '贵', 'guì', 'honorable'),
  v('ji', '几', 'jǐ', 'how many (small)'),
  v('wei', '位', 'wèi', '(measure word for people)'),
], [wr('名', 'míng', 'name')], 3)

const u8l3 = lesson('u8l3', 'Nationality', [
  v('na', '哪', 'nǎ', 'which'),
  v('guo', '国', 'guó', 'country'),
  v('zhongguo', '中国', 'Zhōngguó', 'China'),
  v('meiguo', '美国', 'Měiguó', 'America'),
  v('hanguo', '韩国', 'Hánguó', 'Korea'),
  v('riben', '日本', 'Rìběn', 'Japan'),
], [bs('你是哪国人', 'What nationality are you?', ['你', '是', '哪', '国', '人']), spk('我是中国人', 'wǒ shì Zhōngguó rén')], 2)

const u8l4 = lesson('u8l4', 'Daily routine', [
  v('mei', '每', 'měi', 'every'),
  v('tian', '天', 'tiān', 'day'),
  v('shangwu', '上午', 'shàngwǔ', 'morning'),
  v('xiawu', '下午', 'xiàwǔ', 'afternoon'),
  v('zhongwu', '中午', 'zhōngwǔ', 'noon'),
  v('wanshang', '晚上', 'wǎnshang', 'evening'),
  v('zaoshang', '早上', 'zǎoshang', 'early morning'),
], [bs('我每天下午学习汉语', 'I study Chinese every afternoon', ['我', '每天', '下午', '学习', '汉语']), wr('天', 'tiān', 'day')], 3)

const u8l5 = lesson('u8l5', 'Rest & sleep', [
  v('xiuxi', '休息', 'xiūxi', 'to rest'),
  v('shuijiao', '睡觉', 'shuìjiào', 'to sleep'),
  v('xuexi', '学习', 'xuéxí', 'to study'),
], [spk('我学习汉语', 'wǒ xuéxí Hànyǔ'), wr('国', 'guó', 'country')], 3)

const u8l6 = lesson('u8l6', 'With whom', [
  v('gen', '跟', 'gēn', 'with, and'),
  v('shei', '谁', 'shéi', 'who'),
  v('yiqi', '一起', 'yìqǐ', 'together'),
  v('jiao_teach', '教', 'jiāo', 'to teach'),
  v('zhu', '住', 'zhù', 'to live'),
  v('fangjian', '房间', 'fángjiān', 'room'),
  v('dianhua', '电话', 'diànhuà', 'telephone'),
  v('haoma', '号码', 'hàomǎ', 'number'),
], [bs('我跟朋友学习', 'I study with my friend', ['我', '跟', '朋友', '学习']), wr('跟', 'gēn', 'with')], 3)

// ---------------------------------------------------------------------------
// Course
// ---------------------------------------------------------------------------

const rawUnits: {
  id: string
  title: string
  description: string
  color: string
  lessons: RawLesson[]
}[] = [
    {
      id: 'u1',
      title: 'Hello',
      description: 'Greetings, thanks & apologies',
      color: 'from-violet-500 to-blue-500',
      lessons: [u1l1, u1l2, u1l3, u1l4, u1l5, u1l6],
    },
    {
      id: 'u2',
      title: 'How are you?',
      description: 'Asking how someone is',
      color: 'from-blue-500 to-cyan-500',
      lessons: [u2l1, u2l2, u2l3, u2l4, u2l5, u2l6],
    },
    {
      id: 'u3',
      title: 'What do you eat?',
      description: 'School things, food & drinks',
      color: 'from-cyan-500 to-emerald-500',
      lessons: [u3l1, u3l2, u3l3, u3l4, u3l5],
    },
    {
      id: 'u4',
      title: 'How much?',
      description: 'Numbers, money & shopping',
      color: 'from-emerald-500 to-teal-500',
      lessons: [u4l1, u4l2, u4l3, u4l4, u4l5],
    },
    {
      id: 'u5',
      title: 'Where is the library?',
      description: 'Places & asking the way',
      color: 'from-teal-500 to-sky-500',
      lessons: [u5l1, u5l2, u5l3, u5l4, u5l5],
    },
    {
      id: 'u6',
      title: 'Let me introduce',
      description: 'Introductions, adjectives & countries',
      color: 'from-sky-500 to-indigo-500',
      lessons: [u6l1, u6l2, u6l3, u6l4, u6l5, u6l6],
    },
    {
      id: 'u7',
      title: 'How is your health?',
      description: 'Health, study & daily life',
      color: 'from-indigo-500 to-violet-500',
      lessons: [u7l1, u7l2, u7l3, u7l4, u7l5],
    },
    {
      id: 'u8',
      title: 'What nationality?',
      description: 'Nationality, time & daily routine',
      color: 'from-violet-500 to-fuchsia-500',
      lessons: [u8l1, u8l2, u8l3, u8l4, u8l5, u8l6],
    },
]

export const course: Course = {
  version: 4,
  language: 'zh-CN',
  title: 'Short-term Spoken Chinese · Book 1',
  units: rawUnits.map((u) => ({
    id: u.id,
    title: u.title,
    description: u.description,
    color: u.color,
    lessons: u.lessons.map((l) => ({
      id: l.id,
      title: l.title,
      vocabulary: l.vocab,
      exercises: [...makeMcq(l.vocab, l.level), ...l.extra],
    })),
  })),
}
