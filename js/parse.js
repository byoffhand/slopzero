/* Sorts typed text into poster parts with plain rules. No model, no network.
   Result: { kicker, title, support[], when[], where[], fine[], topics[], unused[], notes[] } */
(function () {
  const SZ = window.SZ;
  const MONTHS = [
    'January',
    'February',
    'March',
    'April',
    'May',
    'June',
    'July',
    'August',
    'September',
    'October',
    'November',
    'December',
  ];
  const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  const MON =
    '(?:jan(?:uary)?|feb(?:ruary)?|mar(?:ch)?|apr(?:il)?|may|june?|july?|aug(?:ust)?|sept?(?:ember)?|oct(?:ober)?|nov(?:ember)?|dec(?:ember)?)\\b\\.?';
  const DAY =
    '(?:mon(?:day)?|tue(?:s(?:day)?)?|wed(?:nesday|s)?|thu(?:rs?(?:day)?)?|fri(?:day)?|sat(?:urday)?|sun(?:day)?)\\b\\.?';
  const NUM = '(?:[12]\\d|3[01]|0?[1-9])(?:st|nd|rd|th)?(?![\\d:]|\\s*(?:am|pm|a\\.m|p\\.m)\\b)';
  const monthOf = (s) => MONTHS.findIndex((m) => m.toLowerCase().startsWith(s.toLowerCase().slice(0, 3)));
  const dayOf = (s) => DAYS.findIndex((d) => d.toLowerCase().startsWith(s.toLowerCase().slice(0, 3)));
  const SMALL = /^(a|an|and|as|at|but|by|for|from|in|into|nor|of|on|or|the|to|vs|with|&|\+)$/i;
  const EVENT =
    '(?:open[ -]mic(?: night)?|(?:book|record|cd|album) (?:launch|release|sale|club|fair)(?: party)?|bake sale|yard sale|garage sale|rummage sale|jumble sale|plant sale|sale|seed swap|clothing swap|swap|concert|gig|show|live music|recital|festival|fest|fundraiser|benefit(?: concert)?|gala|raffle|auction|potluck|dinner|supper|brunch|breakfast|barbecue|bbq|cookout|picnic|tasting|party|dance|rave|dj night|quiz night|trivia night|trivia|bingo(?: night)?|game night|games night|movie night|film night|screening|comedy night|karaoke(?: night)?|jazz night|poetry (?:reading|slam|night)|reading|play|musical|exhibition|exhibit|art show|opening|workshop|class|course|lesson|seminar|lecture|talk|panel|webinar|(?:public|town hall|community|neighbou?rhood|general|annual general|council|board|team|parent|pta|union)? ?meeting|town hall|rally|march|protest|vigil|clean[ -]?up|cook[ -]?off|bake[ -]?off|blood drive|food drive|toy drive|coat drive|drive|open house|market|craft fair|job fair|fair|bazaar|parade|race|fun run|5k|walk|walkathon|tournament|meetup|reunion|shower|wedding|retreat|service|celebration|auditions?|tryouts|registration)';
  const TOPICS = [
    ['jazz', /\b(jazz|trumpet|quartet|quintet|swing|big band|saxophone)\b/i],
    [
      'music',
      /\b(concert|gig|bands?|(?:is|are) playing|music|dj|album|record release|choir|orchestra|headlin\w+|opening act|live set|songs?|acoustic|karaoke|open mic|festival|punk|folk|rock|hip[ -]?hop|recital|sets?)\b/i,
    ],
    ['cat', /\b(cat|kittens?|kitty|tabby)\b|^(?=[^]*\b(?:adopt|rescue|shelter|foster|humane))[^]*\bcats\b/i],
    [
      'food',
      /\b(soup|supper|dinner|brunch|breakfast|lunch|potluck|bake|bbq|barbecue|chili|food|tasting|cook\w*|pancakes?|pizza|coffee|cookies?|pies?|bread)\b/i,
    ],
    [
      'library',
      /\b(library|librarian|books?|reading|poetry|authors?|school|council|town hall|meeting|vote|class|workshop|lecture|talk)\b/i,
    ],
    [
      'garden',
      /\b(garden\w*|seeds?|plants?|flowers?|greenhouse|farm\w*|bloom|trees?|spring|harvest|park|compost)\b/i,
    ],
  ];

  /* only the sticker drawings tell these apart */
  const FINER = [
    [
      'craft',
      /\b(potter\w*|ceramics?|clay|(?<!wet )paint\w*|draw(?:ing)?|sketch\w*|crafts?|knit\w*|crochet|sew\w*|quilt\w*|weav\w*|printmaking|art (?:show|class|fair)|life drawing)\b/i,
    ],
    [
      'tech',
      /\b(demo (?:night|day)|start-?ups?|coding|coders?|hack\w*|software|robot\w*|developers?|makers?|science|3d print\w*|web|tech\w*|ai)\b/i,
    ],
    [
      'sport',
      /\b(5k|10k|fun run|race|marathon|tournament|soccer|football|baseball|basketball|hockey|volleyball|tennis|pickleball|softball|league|playoffs?|yoga)\b/i,
    ],
    [
      'party',
      /\b(block party|birthday|house ?warming|cookout|picnic|neighbou?rhood|reunion|barbecue|bbq|street party|baby shower|party)\b/i,
    ],
    [
      'shop',
      /\b(grand (?:re-?)?opening|now open|opening (?:day|soon)|stores?|shops?|boutique|yard sale|garage sale|market|bazaar|sale)\b/i,
    ],
    [
      'cause',
      /\b(rais\w+ (?:money|funds)|fund-?rais\w+|charity|donat\w+|benefit|food bank|shelter|in aid of)\b/i,
    ],
  ];

  /* A vigil shouldn't come out looking like a party. The wording has to be unmistakable, and anything that reads as a
     show is left alone, because plenty of bands have names like these. */
  const SOLEMN =
    /\b(?:candle ?light vigil|vigil (?:for|in|to)|celebration of life|(?:memorial|funeral|remembrance|graveside) (?:service|ceremony|gathering|walk|fund|fundraiser)|(?:memorial|funeral) for|remembrance day|day of (?:mourning|remembrance)|in (?:loving )?(?:memory|remembrance) of|moment of silence|(?:suicide|overdose) (?:prevention|awareness)|(?:grief|bereavement) (?:support|group|circle|counselling|counseling)|(?:cancer|hospice|palliative|dementia|alzheimer['’]?s|als|domestic violence|refugee|earthquake|wildfire|flood|famine|hurricane|disaster) (?:awareness|research|support|survivors?|relief|patients|care|walk|benefit|fund|fundraiser|charity|victims))\b/i;
  const SHOW =
    /\b(?:doors?|gigs?|concerts?|bands?|tour|album|e\.?p\.?|vinyl|dj|openers?|opening act|headlin\w+|live music|live set|sets?|songs?|punk|metal|hardcore|folk|jazz|indie|rock|hip[ -]?hop|open mic|karaoke|choir|orchestra|festival|all ages|19\+|21\+|w\/)(?![\w-])/i;
  const solemn = (s) => SOLEMN.test(s) && !SHOW.test(s);
  SZ.topics = [...TOPICS, ...FINER].map(([k]) => k).concat('quiet');

  /* "Austin, TX" is one place, so its comma is hidden from the clause splitter */
  const REGION =
    '(?:A[LKZR]|C[AOT]|D[EC]|FL|GA|HI|I[DLNA]|K[SY]|LA|M[EDAINSOT]|N[EVHJMYCDSLTBU]|O[HKRN]|P[AREQ]|QC|RI|S[CDK]|T[NX]|UT|V[TA]|W[AVIY]|YT|AB|BC|MB|ON|UK|USA|Alabama|Alaska|Arizona|Arkansas|California|Colorado|Connecticut|Delaware|Florida|Georgia|Hawaii|Idaho|Illinois|Indiana|Iowa|Kansas|Kentucky|Louisiana|Maine|Maryland|Massachusetts|Michigan|Minnesota|Mississippi|Missouri|Montana|Nebraska|Nevada|New (?:Hampshire|Jersey|Mexico|York)|(?:North|South) (?:Carolina|Dakota)|Ohio|Oklahoma|Oregon|Pennsylvania|Rhode Island|Tennessee|Texas|Utah|Vermont|Virginia|Washington|West Virginia|Wisconsin|Wyoming|Alberta|British Columbia|Manitoba|New Brunswick|Newfoundland|Nova Scotia|Ontario|Prince Edward Island|Quebec|Québec|Saskatchewan|Canada|England|Scotland|Wales|Ireland|Australia|New Zealand|France|Germany|Spain|Italy)';
  const COMMA = '\u201a',
    WORD1 = "[A-ZÀ-Þ][\\wÀ-ÿ'\u2024&-]*",
    CITY = `${WORD1}(?:\\s+${WORD1}){0,2}`;
  /* "A, B and C" to its names; "the" after "and" belongs to a band name */
  const split = (s) => {
    const l = s
      .split(/\s*,\s*(?:(?:and|&)\s+)?|\s*,?\s+(?:and|&)\s+(?!the\b|his\b|her\b|their\b)(?=[^,]*$)/i)
      .map((v) => v.trim())
      .filter(Boolean);
    return l;
  };
  const listed = (l) => (l.length < 2 ? l.join('') : l.slice(0, -1).join(', ') + ' + ' + l[l.length - 1]);
  const clean = (s) =>
    s
      .replace(/\s+/g, ' ')
      .replace(/^[\s,;:.\-–—|/]+|[\s,;:\-–—|/]+$/g, '')
      .replace(/\.$/, '')
      .trim();
  const trimJoin = (s) => {
    let p;
    do {
      p = s;
      s = clean(s)
        .replace(
          /^(?:and|but|so|then|at|on|in(?!\s+(?:loving\s+)?(?:memory|honou?r|support|solidarity)\b)|from|starting|starts?|beginning|begins?|is|are|will be|it's(?! an? (?:girl|boy)\b)|its|with|which|where|happening|taking place|held|located|located at|the date is|date|time|when|where|venue|location|place|on the|this)\b[:\s]+(?=\S)/i,
          (m) => (/^(with|where|this)\b/i.test(m) && !/:/.test(m) ? m : ''),
        )
        .replace(
          /\s+(?:and|at|on|in|from|starting|starts?|begins?|beginning|is|are|will be|happening|taking place|held|of|by|for|the|this|to|with|until|till|@)$/i,
          '',
        );
    } while (s !== p && !/^(with|where|this)$/i.test(s));
    return s;
  };
  const cap = (s) => s.replace(/^(["“(]?)([a-zà-ÿ])/, (m, a, b) => a + b.toUpperCase());
  const titleCase = (s) =>
    s
      .replace(ACRONYM, (a) => a.toUpperCase())
      .split(' ')
      .map((w, i, l) =>
        i && i < l.length - 1 && SMALL.test(w)
          ? w.toLowerCase()
          : /^[a-z]/.test(w)
            ? w[0].toUpperCase() + w.slice(1)
            : w,
      )
      .join(' ');
  const ACRONYM = /\b(dj|mc|bbq|pta|ymca|ywca|lgbtq|diy|ufo|tv|uk|usa|nyc|cpr|ama|vip|rsvp)\b/gi;
  const curl = (s) =>
    s
      .replace(/(\d)\s*-\s*(\d)/g, (m, a, b, i, t) => (/\d{3}-\d{4}|\(\d{3}\)/.test(t) ? m : a + '–' + b))
      .replace(/(^|[\s(\[])"/g, '$1“')
      .replace(/"/g, '”')
      .replace(/(^|[\s(\[“])'(?!\d\ds?\b)/g, '$1‘')
      .replace(/'/g, '’');

  function parse(input, now) {
    now = now || new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const out = {
      kicker: '',
      title: '',
      support: [],
      when: [],
      where: [],
      fine: [],
      topics: [],
      unused: [],
      notes: [],
    };
    let raw = input
      .replace(/[\u2018\u2019]/g, "'")
      .replace(/[\u201c\u201d]/g, '"')
      .replace(/\u00a0/g, ' ')
      .replace(/[\p{Extended_Pictographic}\u200d\ufe0f]/gu, '')
      .replace(/[ \t]+/g, ' ')
      .trim();
    if (!raw) return out;
    const lower = !/[A-Z]/.test(raw),
      shout = !/[a-z]/.test(raw) && /[A-Z]{4}/.test(raw),
      fix = (s) => (lower ? titleCase(s) : cap(s));
    /* a removed piece leaves a bar, so the words on each side never run together */
    const DOT = '\u2024';
    let t = raw
      .replace(/\s*\n+\s*/g, ' | ')
      .replace(/\?\s+/g, ' | ')
      .replace(/\b(Dr|Mr|Mrs|Ms|Mt|Jr|vs|No)\.(?=\s)/g, '$1' + DOT)
      .replace(/(^|[,.;|(]\s*|(?:^|\s)(?:[a-z]+|\S*\d\s?[ap]m) )St\.(?=\s+[A-Z])/g, '$1St' + DOT)
      .replace(/\s+[—–-]\s+(?=[A-Za-z"])(?!(?:noon|midnight|midday|late|close)\b)/gi, (m, at, all) =>
        new RegExp('^' + MON, 'i').test(all.slice(at + m.length)) ? m : ' | ',
      )
      .replace(
        new RegExp(
          `(\\b${WORD1}),\\s*(${REGION})\\b(?:\\s+\\d{5})?(?=\\s*(?:[,.;:|!)]|$)|\\s+(?:on|at|this|from|with)\\b)`,
          'g',
        ),
        `$1${COMMA} $2`,
      );
    /* where a piece sat in the original text, since t shrinks as pieces leave */
    const src = t.toLowerCase(),
      P = (m, at) => {
        const i = src.indexOf(clean(m).toLowerCase());
        return i < 0 ? at : i;
      };
    /* "until", "by" or "deadline" in front of a date is held as one mark, and goes back on when the date is read */
    const dates = [],
      marks = [],
      mark = (word) => String.fromCharCode(0xe000 + marks.push(word) - 1);
    const take = (re, fn) => {
      t = t.replace(re, (...m) => {
        const had = dates.length,
          r = fn(...m);
        if (r === false) return m[0];
        if (dates.length > had) {
          const q = m[m.length - 1].slice(0, m[m.length - 2]).match(/([\uE000-\uE0FF])\s*(?:on\s+)?$/);
          if (q) dates[had][1] = `${marks[q[1].charCodeAt(0) - 0xe000]} ${dates[had][1]}`;
        }
        return r === undefined ? ' | ' : r;
      });
    };

    /* ---- requests addressed to the tool, and invitations ---- */
    let above = '';
    take(
      /^(?:hi|hey|hello|dear|good (?:morning|afternoon|evening))(?:\s+(?:all|everyone|everybody|folks|team|there|friends|neighbou?rs|y'all|guys))?\s*(?:[,!.:]\s*|\s(?=\S))/i,
      () => '',
    );
    /* chat before the news: "just a quick reminder that", "please note", "attention residents:" */
    take(
      /^(?:(?:this is |here's )?(?:just )?(?:an? )?(?:(?:quick|friendly|gentle|final|last) )?reminder\b(?: to (?:all|everyone))?(?: that|:|,|!| about)?|please (?:note|be advised|remember)(?: that)?:?|(?:just )?(?:wanted|want|writing) to (?:let (?:you|everyone|you all) know|remind (?:you|everyone))(?: that)?|just so you know,?|fyi[,:]?|heads up[,:!]?)\s+(?=\S)/i,
      (m) => {
        if (/remind/i.test(m)) above = 'Reminder';
        return '';
      },
    );
    take(
      /^(attention(?: (?:all )?[\w-]+){0,3}|notice(?: to [\w -]+)?|important(?: notice)?)\s*[:!]\s*/i,
      (m, a) => {
        above = cap(clean(a));
        return '';
      },
    );
    take(
      /^(?:don't miss(?: out on)?|come (?:see|watch|hear)|get ready for)\s+(?:(?:the|our|an?)\s+)?/i,
      () => '',
    );
    /* "Do you like chess? Join the chess club!" leads with the invitation */
    {
      const q = raw.match(
        /^((?:do|are|is|want|need|love|like|ready|got|have|feeling|tired|curious|know|looking)\b[^.!?\n]{4,56}\?)\s+(?=(?:join|come|try|learn|sign|meet|we|call)\b)/i,
      );
      if (q) {
        above = cap(q[1]);
        t = t.slice(t.indexOf('|') + 1).trim();
      }
    }
    /* a reason in front of the news follows it instead */
    take(/^((?:due to|because of|owing to)\s+[^,.;|]+),\s*([^.;|]+)/i, (m, a, b) => `${b} | ${a}`);
    t = t.replace(/\b(tonight|today|tomorrow)'s\s+([^,.;|]+)/i, (m, d, x) => `${x} ${d}`);
    take(
      /^(?:(?:can|could) you |please |i(?:'d like| need| want)(?: to)? |we need |help me )*(?:make|create|design|do|give|get)?\s*(?:me |us )?(?:a |an |some )?(?:poster|flyer|flier|post|sign|graphic|instagram post|social post)s?\s*(?:for|about|to (?:promote|advertise|announce)|that says|saying|advertising|announcing|:)\s*/i,
      () => '',
    );
    take(/^(?:please )?(?:come )?join us (?:as we|in|while we|to) celebrat(?:e|ing)\s+/i, () => '');
    take(
      /^(?:(?:please )?(?:come (?:join us|along|on down|out|down|see|to)|join us|you(?:'re| are) (?:all )?(?:invited|welcome)|we(?:'re| are) (?:having|hosting|holding|throwing|putting on|running)|i(?:'m| am) (?:having|hosting|holding|throwing)|there(?:'s| is| will be)(?: going to be)?|it's|this is|announcing|introducing)\s*(?!an? (?:girl|boy)\b)(?:for |to |at )?(?=[\w"]))+/i,
      () => '',
    );

    /* "my dog walking business, Happy Tails" */
    let named = '';
    take(
      /^\s*(?:my|our)\s+([^,.;|]*?)(business|company|band|shop|store|studio|service|restaurant|caf[eé]|bakery|salon|club|podcast)\s*(?:,|called|named)\s*([A-Z][^,.;|]*)/,
      (m, a, b, n) => {
        named = clean(n);
        out.kicker = cap(clean(/business|company/.test(b) && a.trim() ? a : a + b));
      },
    );

    /* "New album out now: Glass Rivers", "our spring musical Into the Woods", "season opener: Hawks vs Bruins" */
    take(
      /^((?:our |the |a |an )?(?:[a-z][\w-]* ){0,3}?(?:album|single|ep|book|novel|zine|podcast|musical|play|opera|film|exhibition|exhibit|screening|movie night)(?: (?:out now|available now|is here))?)\s*(?::\s*|\s(?=[A-Z]))([A-Z0-9][^.;|:,!]*?)(?=\s*(?:[,.;|!]|$|\b(?:at|on|is|opens|runs|by)\b))/i,
      (m, a, n) => {
        if (named || !/^[A-Z0-9]/.test(n) || /^(?:at|on|is|by|in|for|with)\b/i.test(n)) return false;
        named = clean(n);
        above = cap(clean(a).replace(/^(?:our|the|an?)\s+/i, ''));
      },
    );
    take(
      /(?:^|(?<=[.;|]\s*))(?:([^,.;|:]{3,40}):\s*)?([A-Z][\w'& -]*? (?:vs\u2024?|versus|v) [A-Z][\w'& -]*?)(?=\s*(?:[,.;|!]|$))/,
      (m, a, n) => {
        if (named) return false;
        named = clean(n);
        if (a) above = cap(clean(a));
      },
    );

    let host = '';
    take(
      /(?<=^\s*|[.!|]\s*)((?:the |our )?[A-Za-z][^,.;|!]*?) (?:is|are) (?:hosting|holding|having|throwing|putting on|presenting|organi[sz]ing|running) (?:an? |the |its |their |our )?/i,
      (m, a) => {
        if (/^(?:we|i|there|it)$/i.test(a) || a.split(' ').length > 6) return false;
        host = `${cap(clean(a))} present${/ are /.test(m) ? '' : 's'}`;
        return ' | ';
      },
    );

    /* ---- quoted name ---- */
    take(/"([^"]{2,70})"/, (m, a) => {
      if (named) return false;
      named = a.replace(/[,.]$/, '');
      return ' | ';
    });

    /* ---- contact, price, conditions: all small print, in the order typed ---- */
    const fine = [];
    const put = (at, s) => {
      fine.push([P(s, at), s]);
    };
    const pos = (args) => args[args.length - 2];
    take(
      /\b(?:rsvp|register|sign up|apply|respond|reply|order|enter)\b[^.;|,]*? by (?!phone|text|email|mail)(?:[^,.;|]|\.(?=\w))+/gi,
      (...m) => put(pos(m), clean(m[0])),
    );
    take(
      /\b(?:sign up|register|apply|enquire|inquire|(?:pick up |get |buy )?(?:tickets|forms)(?: (?:are )?available)?)\s+(?:at|in|from)\s+(?:the\s+)?(?:[\w'-]+\s+){0,3}?(?:office|desk|counter|reception|door|lobby|store)\b/gi,
      (...m) => put(pos(m), clean(m[0])),
    );
    take(
      /(?:(?:for )?(?:more )?(?:info(?:rmation)?|details|tickets?|rsvp|register|sign up|contact|questions|write|email|e-mail|call|text|visit|see|call or text|book(?: now)?)(?: (?:are|us|me|now|online|available|on sale))*(?: (?:at|to|via|by|from))?:?\s*)?(?:https?:\/\/)?(?:[\w.+-]+@[\w-]+(?:\.[\w-]+)+|(?:www\.)?[a-z0-9-]+(?:\.[a-z0-9-]+)*\.(?:com|org|net|ca|co|io|uk|edu|info|events|band|bar|club|town|xyz|us|me|app)\b(?:\/[\w\-./?=&#%]*[\w/])?)/gi,
      (...m) => put(pos(m), clean(m[0]).replace(/https?:\/\/(?:www\.)?/i, '')),
    );
    take(
      /(?:(?:please )?(?:call|text|phone|tel|call or text|contact|ring|rsvp)(?: to(?= [A-Z]))?(?: (?!at\b|on\b|to\b)[a-z]+){0,4}?(?: (?:at|on|to))?:?\s*)?(?:\+?1[ .-]?)?(?:\(\d{3}\)\s*|\d{3}[ .-])?\d{3}[.-]\d{4}\b/gi,
      (...m) => put(pos(m), clean(m[0]).replace(/^please /i, '')),
    );
    const MONEY = '[$£€]\\s?(?:\\d{1,3}(?:,\\d{3})+|\\d+(?:[.,]\\d{2})?)(?!\\d)';
    take(
      new RegExp(
        `(?:\\b(?:tickets?|vip|general admission|adults|kids|children|students|seniors|members|entry|admission|cover(?: charge)?|entrance|all you can eat for|cost|price|suggested donation|donation|it costs|costs)(?: (?:is|are|of|from|cost))?:?\\s*)?${MONEY}(?:\\s*(?:-|–|to)\\s*${MONEY}|\\s*(?:-|–|to)\\s*\\d+)?(?:\\s?/\\s?[a-z]+)?(?: (?:at the door|in advance|advance|adv|cover(?: charge)?|entry|admission|tickets?|per person|each|a head|a ticket|suggested donation|donation|suggested|for (?:adults|kids|children|members|students|seniors)|adults|kids|children|members|students|seniors|day of(?: show)?|per \\w+|an? (?:hour|session|class|lesson|month|week|night|table|plate|family|team)|/ ?(?:hr|hour|month|mo|week|night|day|person|session|class)))*(?:\\s+(?!at\\b|on\\b|in\\b|for\\b|and\\b|or\\b|to\\b|with\\b)[a-z]+){0,2}(?=\\s*(?:[,.;|!)/]|$|(?:at|on|in|for|and|or|to|with|or)\\b|[$£€]|kids|children))`,
        'gi',
      ),
      (...m) => put(pos(m), clean(m[0].replace(/^(?:it costs|costs?|price)(?: is)?:?\s*/i, ''))),
    );
    take(
      /\b(?:kids|children|under \d+s?|students|members|seniors)(?: under \d+)?(?: (?:eat|get in|are|go|enter))? (?:for )?free\b|\b(?:free (?:entry|admission|parking|childcare|to attend|for (?:all|everyone|kids|members)|and open to (?:all|the public)|(?:food|coffee|refreshments|drinks|snacks|pizza|lunch|cake)(?:\s+(?:and|&)\s+[^,.;|]+)?(?!\s+(?:after|before|until|till?|from|with)\b)|event)|(?:it's |entry is |admission is )?free(?=\s*(?:[,.;|!]|$))|by donation|pay what you can|donations? (?:welcome|accepted)|no cover|cash only|cash bar|all ages(?: welcome)?|(?:ages )?(?:16|18|19|21)\s?\+|(?:16|18|19|21) and (?:over|up)|byob|rain or shine|everyone(?:'s| is)? welcome|all (?:are )?welcome|open to (?:all|everyone|the public)|limited seating|wheelchair accessible|doors close[^,.;|]*|refreshments (?:provided|served|will be served)|limited spots|while supplies last)/gi,
      (...m) => put(pos(m), clean(m[0]).replace(/^(?:it's|entry is|admission is) /i, '')),
    );
    take(
      /(?:^|(?<=[,.;|!]\s*)|(?<=\band ))(?:(?:please )?(?:bring|wear|don't forget|remember to bring|dress)\b(?! back)[^,.;|]*|(?:all )?(?:proceeds|profits|money raised|funds)\b[^.;|]*|(?:kids|dogs|pets|families|beginners|newcomers|volunteers|extra \w+)(?: are)?(?: always)? welcome)/gi,
      (...m) => put(pos(m), clean(m[0]).replace(/^please /i, '')),
    );

    take(
      /(?<=^|[,.;|!]\s*)(?:there(?:'s| is| will be) )?(?:(?:free|street|limited|plenty of|ample|no|overflow|paid) )*parking\b[^.;|]*/gi,
      (...m) => (pos(m) === 0 ? false : put(pos(m), clean(m[0]).replace(/^there(?:'s| is| will be) /i, ''))),
    );

    /* ---- times ---- */
    const H = '(?:1[0-2]|0?[1-9])',
      TM = `(?:${H}(?:[:.][0-5]\\d)?)`,
      AP = '(?:\\s?[ap]\\.?m\\b\\.?|\\s?[ap](?=[\\s,.;|]|$))',
      WORD = '(?:noon|midnight|midday)';
    const fmt = (h, ap) => {
      h = h.trim().replace('.', ':').replace(/^0/, '').replace(/:00$/, '');
      if (/noon|midday/i.test(h)) return 'noon';
      if (/midnight/i.test(h)) return 'midnight';
      return ap ? `${h} ${/a/i.test(ap) ? 'am' : 'pm'}` : h;
    };
    const times = [];
    /* opening hours: "Monday to Friday 10am to 6pm, Saturday 10 to 4, closed Sunday" */
    const HRS = `(${TM}|noon)(${AP})?\\s*(?:-|–|to|until|till?)\\s*(${TM}|noon|midnight|late)(${AP})?`,
      days = (a, b) => DAYS[dayOf(a)] + (b ? ` to ${DAYS[dayOf(b)]}` : '');
    if (
      new RegExp(`\\b${DAY}\\s*(?:-|–|to|through|thru)\\s*${DAY},?:?\\s*(?:from\\s+)?${HRS}`, 'i').test(t)
    ) {
      const table = [];
      let half = '';
      take(
        new RegExp(
          `\\b(${DAY})(?:\\s*(?:-|–|to|through|thru|and|&)\\s*(${DAY}))?,?:?\\s*(?:from\\s+)?${HRS}(?=[\\s,.;|)]|$)`,
          'gi',
        ),
        (m, a, b, h1, a1, h2, a2, at) => {
          half = a2 || half;
          table.push([
            P(m, at),
            `${days(a, b)}, ${fmt(h1, a1 || (a2 ? '' : 'am'))} to ${/late/i.test(h2) ? 'late' : fmt(h2, a2 || half || 'pm')}`,
          ]);
        },
      );
      take(
        new RegExp(`\\bclosed\\s+(?:on\\s+)?(${DAY})s?(?:\\s*(?:to|and|&)\\s*(${DAY})s?)?`, 'gi'),
        (m, a, b, at) => {
          table.push([P(m, at), `Closed ${days(a, b)}`]);
        },
      );
      dates.push(...table);
    }
    const one = `(${TM}|${WORD})(${AP})?`;
    take(
      new RegExp(
        `\\b(sign[ -]?ups?|registration|check-?in|doors?|gates?|games?|(?<=(?:^|[,.;|/]|\\band|\\d(?:\\s?[ap]m)?)\\s*)(?:show|music|dinner|walk|race|run)|kick-?off|starts?)(?: (?:open|opens|starts?|begins?|is|are))?(?: at| from)?:?\\s*${one}(?!\\s*(?:-|–|to)\\s*\\d)(?=[\\s,.;|/)]|$)`,
        'gi',
      ),
      (m, w, h, ap, at) => {
        times.push([
          P(m, at),
          /^start/i.test(w)
            ? ''
            : cap(w.toLowerCase())
                .replace(/^Door$/, 'Doors')
                .replace(/^Gate$/, 'Gates')
                .replace(/^Sign[ -]?ups?$/, 'Sign-up'),
          h,
          ap,
        ]);
      },
    );
    take(
      new RegExp(
        `(?:\\b(?:from|between|at|@)\\s*|@\\s*)?\\b${one}\\s*(?:-|–|—|to|til|till|until|and(?=\\s*${TM}\\s?[ap]m))\\s*(${TM}|${WORD}|late|close)(${AP})?(?=[\\s,.;|)]|$)`,
        'gi',
      ),
      (m, a, ap, b, bp, at, all) => {
        if (
          !ap &&
          !bp &&
          !/noon|mid|late|close/i.test(a + b) &&
          !/^(?:from|between|at|@)/i.test(m) &&
          !new RegExp(`\\b${DAY}s?,?\\s*$`, 'i').test(all.slice(0, at))
        )
          return false;
        if (/^(?:st|nd|rd|th)\b/i.test(all.slice(at + m.length))) return false;
        const A = fmt(a, ap),
          B2 = /late|close/i.test(b) ? b.toLowerCase() : fmt(b, bp);
        const same = ap && bp && /a/i.test(ap) === /a/i.test(bp);
        times.push([
          P(m, at),
          '',
          null,
          null,
          `${same ? fmt(a) : /late|close/i.test(b) && !ap && !/noon|mid/i.test(a) && parseInt(a) >= 4 && parseInt(a) < 12 ? fmt(a, 'pm') : A} to ${B2}`,
        ]);
      },
    );
    take(
      new RegExp(
        `(?<=(?:^|[,.;|])\\s*)${one}\\s*(?:-|–|to|til|till|until)\\s*(${TM}|${WORD}|late|close)(${AP})?(?:\\s+(both days|daily|each day|every day|weekdays))?(?=\\s*(?:[,.;|]|$))`,
        'gi',
      ),
      (m, a, ap, b, bp, each, at) => {
        times.push([
          P(m, at),
          '',
          null,
          null,
          `${fmt(a, ap)} to ${/late|close/i.test(b) ? b.toLowerCase() : fmt(b, bp)}${each ? ' ' + each.toLowerCase() : ''}`,
        ]);
      },
    );
    take(new RegExp(`\\bfrom\\s+(${H})(?=\\s*(?:[,.;|]|$|at\\b|in\\b|on\\b))`, 'gi'), (m, h, at) => {
      times.push([P(m, at), 'From', h, '']);
    });
    take(
      new RegExp(
        `(?:\\b(?:starting|starts|beginning|begins|from|until|till|at|around|by)\\s+(?:at\\s+)?|@\\s*)?\\b(${TM})(${AP}|\\s?o'?clock\\b)(?: sharp| start)?`,
        'gi',
      ),
      (m, h, ap, at) => {
        times.push([
          P(m, at),
          /^from/i.test(m) ? 'From' : /^(?:un)?till?/i.test(m) ? 'Until' : /^by/i.test(m) ? 'By' : '',
          h,
          /clock/i.test(ap) ? '' : ap,
        ]);
      },
    );
    take(
      new RegExp(
        `(?:\\bat\\s+|@\\s*)(${H}[:.][0-5]\\d|${H}|${WORD})(?=\\s*(?:[,.;|]|$|on\\b|at\\b|in\\b|this\\b|tonight|tomorrow|${DAY}|${MON}))`,
        'gi',
      ),
      (m, h, at) => {
        times.push([P(m, at), '', h, '']);
      },
    );
    take(/\b(?:([01]?\d|2[0-3]):([0-5]\d))\b/g, (m, h, mi, at) => {
      const v = +h;
      if (v < 13 && v && h[0] !== '0') times.push([P(m, at), '', `${v}:${mi}`, '']);
      else times.push([P(m, at), '', `${v % 12 || 12}:${mi}`, v >= 12 ? 'pm' : 'am']);
    });
    take(
      new RegExp(
        `\\b(?:(until|'?til|till|by|at)\\s+)?(noon|midnight)\\b(?=\\s*(?:[,.;|]|$|(?:on|this)\\s+${DAY}|${DAY}|from\\b))`,
        'gi',
      ),
      (m, q, h, at) => {
        times.push([P(m, at), !q || /at/i.test(q) ? '' : /by/i.test(q) ? 'By' : 'Until', h, '']);
      },
    );
    take(/\bat (dawn|dusk|sunrise|sunset|sundown|lunch|lunchtime|recess)\b/gi, (m, h, at) => {
      times.push([
        P(m, at),
        '',
        '',
        '',
        /^(?:lun|rec)/i.test(h) ? `At ${h.toLowerCase()}` : cap(h.toLowerCase()),
      ]);
    });
    times.sort((a, b) => a[0] - b[0]);
    const known = times
      .map((x) => x[3])
      .filter(Boolean)
      .pop();
    /* a gig "at 8" is in the evening */
    if (
      !known &&
      /\b(?:concert|gig|bands?|show|dj|tour|open mic|headlin\w+|opening act|openers?)\b|\bplaying\b/i.test(
        raw,
      )
    )
      times.forEach((x) => {
        const h = parseInt(x[2]);
        if (!x[4] && !x[3] && h >= 4 && h <= 11) {
          x[3] = 'pm';
          if (!x[1]) out.notes.push(`Read “${clean(x[2])}” as ${clean(x[2])} pm.`);
        }
      });
    const timeText = times.map(([, w, h, ap, done]) => {
      const s = done || fmt(h, ap || (w || times.length > 1 ? known : ap));
      return w ? `${w} ${s}` : s;
    });

    /* ---- dates ---- */
    const label = (d) => `${DAYS[d.getDay()]}, ${MONTHS[d.getMonth()]} ${d.getDate()}`,
      plus = (k) => new Date(today.getFullYear(), today.getMonth(), today.getDate() + k);
    const resolve = (m, d, y) => {
      if (y) return new Date(y < 100 ? 2000 + y : y, m, d);
      const c = new Date(today.getFullYear(), m, d);
      return c < today ? new Date(today.getFullYear() + 1, m, d) : c;
    };
    const onDate = (at, wd, m, d, y) => {
      const r = resolve(m, d, y);
      if (r.getMonth() !== m) {
        dates.push([at, `${MONTHS[m]} ${d}`]);
        return;
      }
      if (wd >= 0 && r.getDay() !== wd) {
        out.notes.push(`${MONTHS[m]} ${d} is a ${DAYS[r.getDay()]}, not a ${DAYS[wd]}.`);
        dates.push([at, `${DAYS[wd]}, ${MONTHS[m]} ${d}`]);
      } else dates.push([at, label(r)]);
    };
    const YR = '(?:,?\\s*(20\\d\\d))?';
    {
      const SOON = `(?=(?:on\\s+)?(?:(?:this|next)\\s+)?(?:${DAY}|(?:${MON})\\s*${NUM}|(?:the\\s+)?${NUM}\\s*(?:of\\s+)?${MON}|\\d{1,2}/\\d{1,2}|tomorrow\\b|tonight\\b))`;
      t = t.replace(
        new RegExp(
          `(?<!\\d(?:st|nd|rd|th)?\\s)\\b(until|'?til|till|by|before|after|through|thru)\\s+${SOON}`,
          'gi',
        ),
        (m, w) =>
          mark(
            cap(
              w
                .toLowerCase()
                .replace(/^'?till?$/, 'until')
                .replace('thru', 'through'),
            ),
          ),
      );
      t = t.replace(
        new RegExp(
          `\\b(from|starting|starts|beginning|begins)\\s+(?:on\\s+)?(?=(?:${MON})\\s*${NUM})(?!(?:${MON})\\s*${NUM}\\s*(?:-|–|to|through|until|and|&))`,
          'gi',
        ),
        (m, w) => mark(/^(?:start|begin)/i.test(w) ? 'Starts' : 'From'),
      );
      t = t.replace(
        new RegExp(
          `\\b(election day|deadline|last day|closing (?:date|night)|opening night)(?:\\s+is|\\s*:|\\s*,)?\\s+${SOON}`,
          'gi',
        ),
        (m, w) => mark(cap(w.toLowerCase()) + ':'),
      );
    }
    take(
      new RegExp(
        `\\b(?:every|each) (?:other )?(?:first |second |third |last )?${DAY}(?: and ${DAY})?(?: (?:morning|afternoon|evening|night|of the month|in ${MON}))*`,
        'gi',
      ),
      (m, at) => {
        dates.push([
          P(m, at),
          cap(
            m
              .replace(new RegExp(DAY, 'gi'), (x) => DAYS[dayOf(x)])
              .replace(new RegExp(MON, 'gi'), (x) =>
                /^(mon|may)$/i.test(x) && !/may/i.test(x) ? x : MONTHS[monthOf(x)] || x,
              ),
          ).trim(),
        ]);
      },
    );
    take(new RegExp(`\\bborn\\s+(?:on\\s+)?(${MON})\\s*(${NUM})`, 'gi'), (m, a, d) => {
      out.support.push(`Born ${MONTHS[monthOf(a)]} ${parseInt(d)}`);
    });
    take(
      new RegExp(
        `\\b(?:on\\s+)?(?:the\\s+)?(first|second|third|fourth|last|1st|2nd|3rd|4th)\\s+(${DAY})\\s+of\\s+(?:the|each|every)\\s+month\\b`,
        'gi',
      ),
      (m, k, d, at) => {
        dates.push([P(m, at), `${cap(k.toLowerCase())} ${DAYS[dayOf(d)]} of the month`]);
      },
    );
    take(
      new RegExp(
        `\\b(\\d{1,2}\\s+)?(${DAY.slice(0, -5)}s)\\b(?=\\s*(?:[,.;|\\ue000-\\uf8ff]|$|in\\b|at\\b|from\\b|until\\b|till\\b))`,
        'gi',
      ),
      (m, k, a, at) => {
        if (dayOf(a) < 0 || !/days$/i.test(a)) return false;
        dates.push([P(m, at), (k ? parseInt(k) + ' ' : '') + DAYS[dayOf(a)] + 's']);
      },
    );
    take(
      new RegExp(
        `(?:\\b(?:on|from|between)\\s+)?\\b(${MON})\\s*(${NUM})\\s*(?:-|–|to|through|and|&)\\s*(?:(${MON})\\s*)?(${NUM})${YR}`,
        'gi',
      ),
      (m, a, d1, b, d2, y, at) => {
        const A = monthOf(a),
          B2 = b ? monthOf(b) : A;
        dates.push([
          P(m, at),
          `${MONTHS[A]} ${parseInt(d1)}${/ and |&/.test(m) && !/^between/i.test(m) ? ' and ' : ' to '}${B2 !== A ? MONTHS[B2] + ' ' : ''}${parseInt(d2)}`,
        ]);
      },
    );
    take(
      new RegExp(
        `\\b(${MON})\\s*(${NUM}(?:\\s*,\\s*${NUM})+(?:\\s*,?\\s*(?:and|&)\\s*${NUM})?)(?!\\s+(?:lbs?|pounds|people|am|pm|[a-z]+s\\b))`,
        'gi',
      ),
      (m, a, l, at) => {
        const d = l.match(/\d+/g);
        dates.push([P(m, at), `${MONTHS[monthOf(a)]} ${d.slice(0, -1).join(', ')} and ${d[d.length - 1]}`]);
      },
    );
    take(
      new RegExp(
        `(?:\\bon\\s+)?(?:\\b(?:this |next )?(${DAY}),?\\s*(?:the\\s+)?)?\\b(${MON})\\s*(${NUM})${YR}`,
        'gi',
      ),
      (m, wd, a, d, y, at) => onDate(P(m, at), wd ? dayOf(wd) : -1, monthOf(a), parseInt(d), +y || 0),
    );
    take(
      new RegExp(
        `(?:\\bon\\s+)?(?:\\b(${DAY}),?\\s*)?(?:the\\s+)?\\b(${NUM})\\s*(?:of\\s+)?(${MON})${YR}`,
        'gi',
      ),
      (m, wd, d, a, y, at) => onDate(P(m, at), wd ? dayOf(wd) : -1, monthOf(a), parseInt(d), +y || 0),
    );
    take(
      new RegExp(`(?:\\bon\\s+)?(?:\\b(${DAY}),?\\s*)?\\b(\\d{1,2})[/](\\d{1,2})(?:[/](\\d{2,4}))?\\b`, 'gi'),
      (m, wd, a, b, y, at) => {
        let mo = +a,
          d = +b;
        if (mo > 12) [mo, d] = [d, mo];
        if (mo < 1 || mo > 12 || d < 1 || d > 31) return false;
        if (+a <= 12 && +b <= 12 && a !== b) out.notes.push(`Read ${a}/${b} as ${MONTHS[mo - 1]} ${d}.`);
        onDate(P(m, at), wd ? dayOf(wd) : -1, mo - 1, d, +y || 0);
      },
    );
    take(
      new RegExp(
        `(?:\\bon\\s+)?\\b(?:(?:this|next)\\s+)?(${DAY}),?\\s+the\\s+([12]?\\d|3[01])(?:st|nd|rd|th)\\b`,
        'gi',
      ),
      (m, wd, d, at) => {
        const w = dayOf(wd);
        for (let k = 0; k < 370; k++) {
          const q = plus(k);
          if (q.getDate() === +d && q.getDay() === w) {
            dates.push([P(m, at), label(q)]);
            return;
          }
        }
        return false;
      },
    );
    take(
      new RegExp(
        `\\b(?:(?:on|this|this coming|coming)\\s+)?(next\\s+)?(${DAY})(\\s+(?:morning|afternoon|evening|night))?(?=[\\s,.;:|!)]|$)`,
        'gi',
      ),
      (m, nx, wd, part, at, all) => {
        if (
          /\b(?:taco|pizza|giving|fat|black|good|cyber|casual|throwback|easter|palm|shrove|small business) $/i.test(
            all.slice(0, at),
          )
        )
          return false;
        if (
          !/^(?:on|this|next|coming)\s/i.test(m) &&
          /[a-z]\s*$/i.test(all.slice(0, at)) &&
          /^\s+(?:returns|is back|is here|specials?|club|market|social|sessions)\b/i.test(
            all.slice(at + m.length),
          )
        )
          return false;
        const bare = wd.replace('.', '');
        if (
          /^(?:sun|sat|wed|mon|fri)$/i.test(bare) &&
          !/^(?:on|this|next|coming)\s/i.test(m) &&
          !lower &&
          /^[a-z]/.test(bare)
        )
          return false;
        if (/^sun$/i.test(bare) && /\bthe $/i.test(all.slice(0, at))) return false;
        let k = (dayOf(wd) - today.getDay() + 7) % 7;
        if (nx) {
          const toNextWeek = 7 - ((today.getDay() + 6) % 7);
          k = toNextWeek + ((dayOf(wd) + 6) % 7);
        }
        dates.push([P(m, at), label(plus(k))]);
        if (part && !lower && /^\s+[A-Z]/.test(all.slice(at + m.length))) return m;
        if (nx) out.notes.push(`Read “next ${DAYS[dayOf(wd)]}” as ${label(plus(k)).split(', ')[1]}.`);
      },
    );
    take(/\b(?:later )?(?:tonight|this evening)\b/gi, (m, at) => {
      dates.push([P(m, at), 'Tonight']);
    });
    take(/\btomorrow(?: (?:night|evening|morning|afternoon))?\b/gi, (m, at) => {
      dates.push([P(m, at), label(plus(1))]);
    });
    take(/\btoday\b/gi, (m, at) => {
      dates.push([P(m, at), 'Today']);
    });
    take(/\b(?:this|next) weekend\b/gi, (m, at) => {
      dates.push([P(m, at), cap(m.toLowerCase())]);
    });
    take(new RegExp(`\\b(?:in|all|throughout|this)\\s+(${MON})(?=\\s*(?:[,.;|]|$))`, 'gi'), (m, a, at) => {
      if (
        /votes?|voting|closes|ends|opens\b/i.test(
          t
            .slice(Math.max(0, at - 30), at)
            .split(/[,.;|]/)
            .pop(),
        )
      )
        return false;
      dates.push([P(m, at), MONTHS[monthOf(a)]]);
    });
    t = t.replace(/[\uE000-\uE0FF]/g, ' ');
    dates.sort((a, b) => a[0] - b[0]);
    out.when = [...new Set([...dates.map((d) => d[1]), ...timeText])];
    /* "Friday 9 to 5 and Saturday 9 to noon" keeps each day with its own hours */
    if (
      dates.length > 1 &&
      dates.length === times.length &&
      dates.every((d, i) => d[0] < times[i][0] && (i === dates.length - 1 || times[i][0] < dates[i + 1][0]))
    )
      out.when = dates.map((d, i) => `${d[1]}, ${timeText[i]}`);

    /* ---- places ---- */
    const STREET =
      '(?:street|st|avenue|ave|road|rd|boulevard|blvd|lane|ln|drive|dr|way|court|ct|place|pl|square|sq|highway|hwy|crescent|cres|terrace|parkway|pkwy|row|alley)\\b\\.?';
    const ST = STREET.replace(/(?<=[(|:])([a-z])/g, (c) => `[${c.toUpperCase()}${c}]`);
    const strip = (s) =>
      s
        .replace(/^(?:an?|our|the annual|we have an?|we are having an?|we're having an?) (?=\w)/i, (m) =>
          /annual/i.test(m) ? 'Annual ' : '',
        )
        .trim();
    const isEvent = (s) =>
        new RegExp(`^(?:(?!for\\b|with\\b|the\\b)[\\w'’&-]+ ){0,3}${EVENT}$`, 'i').test(strip(s)),
      generic = (s) =>
        /^(?:concert|gig|show|event|live music|live concert|live show|party|meeting|sale)$/i.test(strip(s));
    const where = [];
    const street = (s) => clean(s);
    /* "meet at the footbridge" stays whole: it says where to be, which may not be where the event is */
    take(
      /(?:^|(?<=[,.;|!]\s*))(?:please\s+)?(meet|gather)(?:\s+up)?(?:\s*\|)?\s+(at|by|in|near|outside|behind)\s+([^,.;|!]+?)(?=\s*(?:[,.;|!]|$))/gi,
      (m, a, b, c, at) => {
        where.push([P(c, at), `${cap(a.toLowerCase())} ${b.toLowerCase()} ${clean(c)}`]);
      },
    );
    /* an agenda keeps its name and its list together */
    take(/(?:^|(?<=[,.;|!]\s*))(?:the )?agenda(?: includes)?\s*[:|]?\s+([^.;|!]+)/gi, (m, a, at) => {
      if (at === 0 && !/[.;|!]\s*\S/.test(t.slice(m.length))) return false;
      out.support.push(`Agenda: ${clean(a)}`);
    });
    take(/\b(?:last seen|found|seen)\b(?: (?:near|on|at|in|around|by))?[^.;|]*/gi, (m, at) => {
      where.push([P(m, at), cap(clean(m))]);
    });
    /* "Blaineville Ball Diamond in Amityville, AL" */
    const CAPS = `(?:[Tt]he\\s+)?${WORD1}(?:\\s+(?:${WORD1}|of|the|and)){0,6}`;
    take(
      new RegExp(
        `(?:(?<=^|[,.;|!]\\s*)|\\b(?:at|@)\\s+)(${CAPS})(?:\\s+(?:in|near)|\\s*,)\\s+(${CITY}${COMMA}\\s${REGION}|(?<=\\bin\\s+)${CITY})(?=\\s*(?:[,.;:|!)]|$)|\\s+(?:on|at|this|from|with)\\b)`,
        'g',
      ),
      (m, a, c, at) => {
        const sure = /^(?:at|@)\s/.test(m);
        if (!sure && (!clean(t.slice(0, at)) || isEvent(a) || !/\s/.test(clean(a)))) return false;
        where.push([P(a, at), fix(clean(a))], [P(a, at) + 1, clean(c)]);
      },
    );
    take(new RegExp(`(?:\\b(?:in|near)\\s+)?\\b(${CITY}${COMMA}\\s${REGION})\\b`, 'g'), (m, c, at) => {
      where.push([P(m, at), clean(c)]);
    });
    take(new RegExp(`\\bfrom\\s+(${CAPS})\\s+to\\s+(${CAPS})(?=\\s*(?:[,.;|!]|$))`, 'g'), (m, a, b, at) => {
      where.push([P(m, at), `${fix(clean(a))} to ${clean(b)}`]);
    });
    /* a name right before a street address is the venue */
    take(
      new RegExp(
        `(?<=[,.;|]\\s*)((?:(?:[A-Z][\\w'\u2024&-]*|of|the|and|&)\\s+){0,4}[A-Z][\\w'&-]*)\\s*,\\s*(?=\\d{1,5}[a-z]?\\s+(?:[\\w'.-]+\\s+){1,3}?${ST})`,
        'g',
      ),
      (m, a, at) => {
        if (isEvent(a) || !clean(t.slice(0, at))) return false;
        where.push([P(a, at), fix(clean(a))]);
      },
    );
    take(
      new RegExp(
        `(?:\\b(?:at|on|in front of|in|across from)\\s+)?\\b(\\d{1,5}[a-z]?\\s+(?:[NSEW]\\.?\\s+)?(?:[\\w'.-]+\\s+){1,3}?${STREET}(?:\\s+(?:[NSEW]|north|south|east|west)\\b)?(?:,?\\s*(?:suite|unit|room|floor|apt|#)\\s*\\w+)?)`,
        'gi',
      ),
      (m, a, at) => {
        where.push([P(m, at), fix(street(a))]);
      },
    );
    /* "at the greenhouse in Miller Park", "at Phil's Bar on Main" */
    const stop =
      '(?<!\\b(?:St|Mt|Dr))(?=\\s*(?:[,.;|!()]|$)|\\s+(?:with|featuring|feat|ft|for|to|and (?:the|we|there|it|bring|\\w+ (?:is|are))|where|is|are|has|have|will|hosted|presented|starting|because|so)\\b|\\s+w/)';
    /* "is playing Madison Square Garden" */
    take(
      new RegExp(
        `(\\bis|\\bare|'re|\\bwill be)\\s+(playing|performing|appearing|headlining)\\s+(?:live\\s+)?(?:at\\s+)?((?:the\\s+)?${WORD1}(?:\\s+(?:${WORD1}|of|the))*)${stop.replace('(?:with|', '(?:with|in|on|at|this|')}`,
        'g',
      ),
      (m, b, v, a, at) => {
        where.push([P(a, at), fix(clean(a))]);
        return `${b} ${v} `;
      },
    );
    const NOTPLACE =
      /^(?:the (?:door|end|moment|time|same time|start|back|front)|least|most|all|once|home|last|first|advance|person|support|aid|memory|honou?r|need|case|concert|sale|risk|noon|work|night|stake|which|\d|january|february|march|april|may|june|july|august|september|october|november|december|spring|summer|fall|autumn|winter)\b/i;
    take(new RegExp(`(?:\\bat|@)\\s+((?:the\\s+)?[\\w"][\\w'’.&/ -]*?)${stop}`, 'gi'), (m, a, at) => {
      a = clean(a);
      if (!a || NOTPLACE.test(a) || a.split(' ').length > 9) return false;
      const near = a.match(/^(.*?)\s+(on|in|near|beside|behind|across from|next to|off)\s+(.+)$/i);
      if (near) {
        const [, p, w, q] = near;
        if (/^in$/i.test(w) || (/^on$/i.test(w) && new RegExp(STREET + '$', 'i').test(q)))
          where.push([P(m, at), fix(p)], [P(m, at) + 1, fix(q)]);
        else where.push([P(m, at), `${fix(p)} ${w.toLowerCase()} ${lower ? titleCase(q) : q}`]);
      } else where.push([P(m, at), fix(a)]);
    });
    take(
      new RegExp(
        `\\b(?:in|inside|outside|behind|near)\\s+((?:the\\s+)?(?:[A-Z][\\w'’.&-]*|room \\d+)(?:\\s+(?:[A-Z\\d][\\w'’.&-]*|of|the))*)${stop}`,
        'g',
      ),
      (m, a, at) => {
        if (NOTPLACE.test(a)) return false;
        const w = m.match(/^\w+/)[0].toLowerCase();
        where.push([P(m, at), w === 'in' || w === 'inside' ? fix(clean(a)) : cap(`${w} ${clean(a)}`)]);
      },
    );
    take(
      new RegExp(
        `\\bon\\s+((?:[A-Z][\\w'’.-]*\\s+){0,3}${ST}(?:\\s+between [^,.;|]+)?|(?:the\\s+)?corner of [^,.;|]+|[A-Z][\\w'’-]+ and [A-Z\\d][\\w'’-]+)${stop}`,
        lower ? 'gi' : 'g',
      ),
      (m, a, at) => {
        where.push([P(m, at), fix(clean(a).replace(/^the /i, ''))]);
      },
    );
    take(
      /(?:\b(?:in\s+(?:the\s+)?)?)(room\s+(?:\d\w*|[a-z]\b)|(?:\d+(?:st|nd|rd|th)|second|third|ground|main|top) floor(?: [A-Z][\w'-]+){0,3}|(?<=in\s+(?:the\s+)?)(?:front |main )?(?:lobby|foyer|atrium|cafeteria|staff room|courtyard)|(?:church |school )?basement of [^,.;|]+)\b/gi,
      (m, a, at) => {
        where.push([P(m, at), fix(a)]);
      },
    );
    /* a bare venue between commas, only when nothing better was found */
    const VENUE =
      /\b(?:hall|bar|pub|tavern|park|church|school|library|cafe|café|centre|center|theatre|theater|club|room|arena|gallery|museum|studio|brewery|legion|gym|house|basement|plaza|pavilion|community centre|stadium|bookstore|square|steps|grounds|parking lot|cellar|lounge|field|beach|green|gardens?|orchard|rink|pool|market|farm|diamond|court|fairgrounds?|dock|pier|amphitheat(?:re|er)|auditorium|ballroom|chapel|temple|mosque|synagogue|cathedral|hotel|inn|lodge|mall|depot|station|barn|winery|vineyard|restaurant|diner|coffeehouse|campus|marina|ranch|speakeasy|saloon|warehouse|courthouse|cafeteria|lobby|atrium|firehall|fire hall)$/i;
    if (!where.some((w) => !/^(?:room )?\d|^room /i.test(w[1]) && !w[1].includes(COMMA))) {
      const before = where.length;
      take(/(?:^|(?<=[|,;])|(?<=[.!]\s))\s*([^,.;|]{3,40}?)\s*(?=[,.;|]|$)/g, (m, a, at) => {
        a = trimJoin(a);
        if (
          where.length > before ||
          at === 0 ||
          !VENUE.test(a) ||
          (isEvent(a) && !/^town hall$/i.test(a)) ||
          a.split(' ').length > 5 ||
          /^(?:save|help|support|visit|join|friends of|love|clean|fix|build|protect)\b/i.test(a)
        )
          return false;
        where.push([P(a, at), fix(a)]);
      });
    }
    if (!where.length)
      take(/(?<=\|\s*,?\s*)(The [A-Z][\w'&-]*(?: [A-Z][\w'&-]*)?)(?=\s*(?:[,.;|]|$))/, (m, a, at) => {
        where.push([P(a, at), a]);
      });
    where.sort((a, b) => a[0] - b[0]);
    out.where = [...new Set(where.map((w) => w[1]))];

    /* ---- people on the bill ---- */
    /* a line-up: "the bands A, B and C are playing", "live music by A and B" */
    take(/(?:^|(?<=[.;|]\s*))((?:influences|for fans of|sounds like|genres?)\b:?\s+[^.;|]+)/gi, (m, a) => {
      out.support.push(cap(clean(a)));
    });
    const ACTS =
        '(?:bands?|artists?|musicians|singers?|performers?|acts?|musical guests?|djs?|comedians|comics|groups?|line-?up)',
      PLAY = '(?:playing|performing|appearing|taking the stage|on (?:stage|the bill))',
      acts = [];
    /* where a list of acts stops and other attractions begin */
    const tail = (a) => {
      const c = a.search(/,?\s+and\s+(?:an?|some|lots|more)\s/),
        e = lower ? -1 : a.search(/,\s+(?!and\b)[a-z]/);
      return Math.min(c < 0 ? a.length : c, e < 0 ? a.length : e);
    };
    const sign = (s) => {
      const l = split(clean(s))
        .map((v) =>
          fix(
            trimJoin(v).replace(
              new RegExp(
                `^(?:(?:the|our|local|special|featured|amazing|great|incredible)\\s+)*(?:${ACTS.replace('djs?', 'djs')}|guests?)\\s+(?=\\S)`,
                'i',
              ),
              '',
            ),
          ),
        )
        .filter(Boolean);
      if (!l.length || l.some((v) => v.split(' ').length > 7)) return false;
      acts.push(...l);
    };
    take(
      new RegExp(
        `(?<=^|[.;|!]\\s*)([^.;|!]*?),?\\s+(?:is|are|will be|'ll be)\\s+(?:all\\s+|also\\s+)?${PLAY}(?:\\s+(?:live|for you|sets?|(?:an?|their|our)\\s+(?:[\\w-]+\\s+){0,3}(?:show|set|concert|gig)))?(?=\\s*(?:[,.;|!]|$))`,
        'gi',
      ),
      (m, a, at) => (
        /\bfree\b/i.test(m.slice(a.length)) && put(P(m, at), 'Free'),
        /\b(?:is|are|will|headlin\w+|opening)\b/i.test(a) || (!lower && !/[A-Z]/.test(a)) ? false : sign(a)
      ),
    );
    take(
      new RegExp(
        `(?<=^|[.;|!]\\s*)([^.;|!]*?)\\s+(?:will\\s+)?(?:play|perform)(?:\\s+(?:live|sets?))?(?=\\s*(?:[.;|!]|$))`,
        'gi',
      ),
      (m, a) =>
        !/[A-Z]/.test(a) || /\b(?:is|are|come|to|headlin\w+|kids|children)\b/i.test(a) ? false : sign(a),
    );
    take(
      new RegExp(
        `(?<=^|[.;|!]\\s*)(?:the\\s+|our\\s+)?(?:${ACTS}|music|entertainment)(?:\\s+(?:includes?|including|are|is|features?|by|from)|\\s*:)+\\s+([^.;|!]+)`,
        'gi',
      ),
      (m, a) => {
        const k = tail(a);
        return sign(a.slice(0, k)) === false ? false : ' | ' + a.slice(k);
      },
    );
    take(/(?<=^|[.;|!]\s*)([^.:;|!]*\bbands\b[^.:;|!]*):\s*([^.;|!]+)/i, (m, k, a) => {
      if (sign(a) === false) return false;
      out.kicker = out.kicker || cap(clean(k));
    });

    take(new RegExp(`(?<=^|[.;|!]\\s*)([^.;|!]+?)\\s+live(?=\\s*(?:[,.;|!]|$))`, 'g'), (m, a) =>
      !lower && split(clean(a)).length > 1 && split(clean(a)).every((v) => /^(?:the )?[A-ZÀ-Þ\d]/.test(v))
        ? sign(a)
        : false,
    );
    /* after "Relief concert!", a sentence that is only names is the line-up */
    if (!acts.length && !named && !lower && /\b(?:concert|gig|show|benefit|bands?|tour)\b/i.test(raw))
      take(/(?<=[.;|!:]\s*)([^.;|!:]+?)(?=\s*(?:[.;|!]|$))/g, (m, a) => {
        const l = split(clean(a));
        if (
          acts.length ||
          l.length < 2 ||
          !l.every((v) => new RegExp(`^(?:[Tt]he )?${WORD1}(?: (?:${WORD1}|\\d+|of|the|and))*$`).test(v))
        )
          return false;
        return sign(a);
      });

    const gigs =
      /\b(?:concert|gig|shows?|bands?|headlin\w+|tour|playing|festival|fest|music|djs?|opening for|doors)\b/i.test(
        raw,
      );
    const NAME =
      '((?:(?!\\bheadlin|\\bopen(?:ing|s|er)?\\b|\\bsupporting\\b)[^,.;|]|(?<=\\b(?:St|Dr|Mr|Mrs|Ms|Jr|vs))\\.)+?)';
    let head = '';
    const bill = [];
    const person = (s) =>
      fix(
        trimJoin(s)
          .replace(/^with /i, '')
          .replace(/^(?:the band |local (?:band|artist)s? |our friends |special guests? |and )/i, ''),
      );
    const END = '(?=\\s*(?:[,.;|!]|$|\\band\\b))';
    take(
      new RegExp(
        `(?:^|(?<=[,.;|]\\s*)|(?<=\\b(?:and|with)\\s+))${NAME}\\s+(?:is|are|will be)?\\s*(headlining|headline|headlines)${END}`,
        'gi',
      ),
      (m, a) => {
        const p = person(a);
        if (!p) return false;
        head = p;
      },
    );
    take(
      new RegExp(
        `(?:^|(?<=[,.;|]\\s*)|(?<=\\b(?:and|with)\\s+))${NAME}\\s+(?:is|are|will be)?\\s*(?:opening(?: up)?|supporting|open|opens)(?: (?:for them|the show|the night|for ([^,.;|]+?)))?${END}`,
        'gi',
      ),
      (m, a, f) => {
        const p = person(a);
        if (
          !p ||
          !gigs ||
          /\bgrand (?:re-?)?opening\b/i.test(raw) ||
          (!lower && !/[A-Z\d]/.test(a.replace(/^\s*(?:with\s+)?(?:The|Our|A)\b/, ''))) ||
          new RegExp(`^(?:grand|art|gallery|the)$`, 'i').test(p)
        )
          return false;
        bill.push(p);
        if (f && !head) head = person(f);
      },
    );
    take(
      new RegExp(
        `\\b(?:headliners?|headlined by|headlining)(?: (?:is|are))?:?\\s+${NAME}(?=\\s*(?:[,.;|!]|$|\\bwith\\b))`,
        'gi',
      ),
      (m, a) => {
        head = head || person(a);
      },
    );
    take(
      new RegExp(
        `\\b(?:openers?|opening acts?|support(?: from)?|opening)(?: (?:is|are|by))?:?\\s+${NAME}(?=\\s*(?:[,.;|!]|$))`,
        'gi',
      ),
      (m, a) => {
        if (!gigs || /^(?:of|night|reception|our|the)\b/i.test(a)) return false;
        bill.push(person(a));
      },
    );
    take(/([^,.;|]+?) (?:proudly )?(presents?|brings you|invites you to)\b:?/i, (m, a, v) => {
      host = `${person(a)} ${/^present$/i.test(v) ? 'present' : 'presents'}`;
    });
    take(
      new RegExp(
        `\\b((?:hosted|presented|sponsored|organi[sz]ed|led|taught|moderated) by|sponsors?:)\\s+${NAME}(?=\\s*(?:[;.|!]|$|,))`,
        'gi',
      ),
      (m, w, a) => {
        out.support.push(`${cap(w.toLowerCase())} ${person(a)}`);
      },
    );
    take(
      new RegExp(
        `\\b(featuring|feat\\.?|ft\\.?|starring|with (?:special guests?|music (?:by|from)|live music (?:by|from)|performances? by)|music by|live music by)\\s+([^.;|]+?)(?=\\s*(?:[.;|]|$))`,
        'gi',
      ),
      (m, w, full) => {
        const a = full.slice(0, tail(full)),
          rest = ' | ' + full.slice(a.length);
        const l = split(clean(a));
        if (
          /music|perform/i.test(w) ||
          (l.length > 1 &&
            /\b(?:concert|gig|bands?|music|benefit|show|festival|fest)\b/i.test(raw) &&
            !named &&
            !acts.length &&
            !lower &&
            l.every((v) => /^(?:the )?[A-Z\d]/.test(v)))
        ) {
          if (/guest/i.test(w) || sign(a) === false) out.support.push(`Featuring ${person(a)}`);
        } else out.support.push(`Featuring ${person(a)}`);
        return rest;
      },
    );

    take(/\b(?:with|w\/)\s+([A-Z][^.;|]*)(?=\s*(?:[.;|]|$))/, (m, a, at) => {
      if (lower) return false;
      const l = split(clean(a));
      if (
        l.length > 1 &&
        !named &&
        !head &&
        !acts.length &&
        /\b(?:concert|gig|show|benefit)\b/i.test(t.slice(0, at)) &&
        l.every((v) => /^(?:the )?[A-Z\d]/.test(v)) &&
        sign(a) !== false
      )
        return ' | ';
      out.support.push(`with ${clean(a)}`);
    });

    /* ---- lost and found, or anything "named" or "called" something ---- */
    take(
      /\b(lost|missing|found|adopt(?: me)?|for sale|wanted|help wanted)\b:?\s*((?:our |my |an? |the )?(?:[\w-]+ ){0,3}?[\w-]+)?,?\s*(?:named|called|answers to|goes by|,\s*(?:his|her|its|their) name is)\s+"?([A-Za-zÀ-ÿ][\w'’À-ÿ-]*(?: [A-Z][\w'’-]*)?)"?/i,
      (m, w, thing, nm) => {
        out.kicker = cap(clean(`${w} ${(thing || '').replace(/^(?:our|my|an?|the)\s+/i, '')}`).toLowerCase());
        named = named || fix(nm);
      },
    );
    take(
      /\b(?:called|titled|named|entitled)\s+([^,.;|]+?)(?=\s+and (?:we|it|they|i|she|he)\b|\s*[,.;|!]|\s*$)/i,
      (m, a) => {
        if (named) return false;
        named = fix(clean(a));
      },
    );

    /* ---- what is left, in order ---- */
    let parts = t
      .split(/\s*[|;]\s*|(?<!\b(?:St|Dr|Mr|Mrs|Ms|Jr|vs|No))[.](?=\s|$)|\s+[–—-]\s+|:\s+|!\s*(?=\S)/)
      .flatMap((s) => {
        const c = s.split(/\s*,\s*/);
        return c;
      })
      .map((s) => trimJoin(s))
      .filter(
        (s) =>
          s &&
          /[\p{L}\d]/u.test(s) &&
          !/^(?:and|or|the|a|an|is|are|it|we|with|to|for|of|on|at|by|so|please|there|be|will|will be|its|it's|that|this|us|questions|starting|starts|start|beginning|performances|shows|(?:and )?(?:we|they|it)(?:'re|'s| are| is)(?: (?:playing|performing))?|more info|info|tickets?|details|come|join us|only|find us|see you there|(?:(?:the |our )?\w+|we|it) (?:runs?|meets?|starts?|opens?|begins?))$/i.test(
            s,
          ),
      );
    /* "benefit fundraiser for those affected by the X Tornado" says it in three words as "X Tornado benefit" */
    const brief = (s) => {
      const m = s.match(
        /^(.*?\b(?:benefit|fundraiser|concert|relief|drive|show|gig|auction|dinner)\b.*?)\s+(?:for|to (?:help|support|raise (?:money|funds) for)|in (?:aid|support) of)\s+(?:all\s+)?(?:the\s+)?(?:those|people|families|everyone|anyone|victims|survivors|residents|neighbou?rs|communities)\s+(?:who (?:were|have been|are)\s+)?(?:affected by|impacted by|displaced by|hit by|hurt by|devastated by|of|from)\s+(?:the\s+)?(.+)$/i,
      );
      return m ? `${m[2]} ${/benefit/i.test(m[1]) ? 'benefit' : m[1].split(' ').pop().toLowerCase()}` : s;
    };
    const longest = (s) => s.split(' ').length;
    out.kicker = out.kicker || host || above;
    /* the first act named leads, and the occasion moves to the line above */
    if (acts.length) {
      const gig = (s) =>
          new RegExp(`^${EVENT}\\b`, 'i').test(strip(s)) ||
          isEvent(s) ||
          /\b(?:benefit|fundraiser|concert|show|gig)\b/i.test(s),
        at = parts.findIndex(gig),
        occasion = at >= 0 ? parts[at] : '';
      if (head) bill.push(...acts.filter((v) => v !== head && !bill.includes(v)));
      else if (
        !named &&
        (!parts.length || at >= 0) &&
        !/\b(?:fest|festival|fair|parade|market|picnic|party|wedding|gala)\b/i.test(occasion)
      ) {
        head = acts[0];
        bill.unshift(...acts.slice(1));
      } else out.support.push(`${/\bcomedy\b/i.test(raw) ? 'With' : 'Music by'} ${listed(acts)}`);
      if (head && occasion && !generic(occasion)) {
        parts.splice(at, 1);
        out.kicker = out.kicker || cap(brief(strip(occasion)));
        out.swap = true;
      }
    }
    if (head) {
      out.title = head;
      if (named) out.kicker = out.kicker || named;
    } else if (named) out.title = named;
    if (bill.length) out.support.unshift(`with ${listed(bill)}`);
    /* "with X" clauses belong under the headline */
    parts = parts
      .map((s) => {
        const m = s.match(/^(.*?)\s*\b(?:with|w\/)\s+(.+)$/i);
        if (
          m &&
          !/^(?:us|me|you|them|your|our)\b/i.test(m[2]) &&
          (!m[1] ||
            isEvent(m[1]) ||
            out.title ||
            (!lower && /^[A-Z]/.test(m[2]) && m[1].split(' ').length < 7))
        ) {
          if (m[2]) out.support.push(`with ${m[2]}`);
          return m[1];
        }
        return s;
      })
      .filter(Boolean);
    /* "Grand reopening! ... Dot's Diner is back" */
    const open = parts.findIndex((s) => /^grand (?:re-?)?opening$/i.test(s)),
      back = parts.findIndex((s) =>
        /^(?:the )?[A-Z].* (?:is (?:back|open|here|now open|opening)|opens)$/.test(s),
      );
    if (!out.title && open >= 0 && back >= 0) {
      out.kicker = cap(parts[open]);
      out.title = parts[back].replace(/ (?:is (?:back|open|here|now open|opening)|opens)$/, '');
      parts = parts.filter((_, i) => i !== open && i !== back);
    }
    /* news about a thing: "the rooftop pool will be closed for repairs" leads with "Rooftop pool closed" */
    if (!out.title && parts.length) {
      const DONE =
          'closed|cancell?ed|postponed|rescheduled|delayed|returns|shut off|turned off|sold out|extended|out of (?:order|service)',
        AUX = '(?:will be|will have been|is being|is|are|was|were|has been|have been|has|have)';
      const m = parts[0].match(
          new RegExp(
            `^(the |our |all )?(.{2,44}?) (?:${AUX} (?:now |temporarily |being )?(${DONE}|moved|due|meeting|back|(?:now )?open(?: late)?)|(${DONE}))(?:\\s+(.+))?$`,
            'i',
          ),
        ),
        verb = m && (m[3] || m[4]).toLowerCase();
      if (m && !/\b(?:who|that|which|we|you|they|i)\b/i.test(m[2])) {
        const what = `${/^(?:back|open)/.test(verb) && /our/i.test(m[1] || '') ? m[1] : ''}${m[2]}`;
        m[3] = m[5];
        out.title = cap(
          verb === 'meeting'
            ? what
            : /^(?:back|(?:now )?open)/.test(verb)
              ? `${what} ${/\bare\b/i.test(parts[0]) ? 'are' : 'is'} ${verb}`
              : `${what} ${verb}`,
        );
        parts = parts.slice(1);
        const more = m[3] && m[3].replace(/^to$/i, '');
        if (more) {
          if (/^open/.test(verb) && /^for /i.test(more)) out.title += ' ' + more;
          else out.support.unshift(cap(more));
        }
      }
    }
    if (!out.title) {
      /* the first real clause leads; a plain event word gives way to a more specific neighbour */
      let i = parts.findIndex((s) => !generic(s) && !isEvent(s));
      const e = parts.findIndex((s) => isEvent(s));
      if (
        e >= 0 &&
        (i < 0 ||
          (e < i &&
            !(i === e + 1 && raw.includes(parts[e] + ': ')) &&
            !(
              i === e + 1 &&
              longest(parts[i]) <= 8 &&
              /^[A-Z"]/.test(parts[i]) &&
              /[a-z] [A-Z]/.test(parts[i]) &&
              !/\b(?:goes?|is|are|will|gets?|helps?|benefits|supports|raises?)\b/.test(parts[i])
            )))
      )
        i = e;
      if (i < 0) i = 0;
      if (parts.length) {
        let s = brief(parts.splice(i, 1)[0]);
        s = isEvent(s)
          ? strip(s)
          : s
              .replace(/^(?:an?\s+)?(?:production|performance|staging) of /i, '')
              .replace(/^an? (?=[a-z])/i, (q) => (/^[Aa]n? [A-Z]/.test(s) ? q : ''));
        const w = s.split(' ');
        if (w.length > 9) {
          const m = s.match(
            /^(.{12,60}?)\s+((?:so|because|before|after|when|while|where|to|that|which|if|and|for|from)\s.+)$/i,
          );
          if (m) {
            s = m[1];
            out.support.unshift(cap(m[2]));
          }
        }
        out.title = isEvent(s) || lower ? titleCase(s) : cap(s);
      } else if (out.kicker) {
        out.title = titleCase(out.kicker);
        out.kicker = '';
      } else if (fine.length || out.when.length) {
        out.title = fine.length ? cap(fine.shift()[1]) : out.when.shift();
      }
    }
    /* "Lost" alone says too little */
    if (
      /^(?:lost|found|wanted|missing|free|for sale|notice|needed)$/i.test(out.title) &&
      parts.length &&
      parts[0].split(' ').length <= 9
    ) {
      const [a, ...b] = parts
        .shift()
        .replace(/^(?:one|an?|the|our|my)\s+/i, '')
        .split(/,\s*|\s+(?=near\b|in\b|on\b|at\b)/);
      out.title = `${out.title} ${a}`;
      if (b.length) out.support.unshift(cap(b.join(' ')));
    }
    /* the author goes under the title of the work */
    {
      const m = !lower && out.title.match(/^(.{4,}?) by ((?:[A-Z][\w'.-]+ ){1,3}[A-Z][\w'-]+)$/);
      if (m) {
        out.title = m[1];
        out.support.unshift(`by ${m[2]}`);
      }
    }
    for (const s of parts) {
      const q = strip(s).replace(
        /^(?:there(?:'ll| will) be|there(?:'s| is| are)|we(?:'ll| will) have|for(?= free\b))\s+(?:an? )?/i,
        '',
      );
      if (out.title && /^(?:my|our)\b.*\b(?:band|show|gig|concert)$/i.test(q)) {
        out.unused.push(q);
        continue;
      }
      if (generic(q) && (head || named || out.kicker)) out.unused.push(q);
      else if (!out.kicker && isEvent(q)) out.kicker = cap(q);
      else out.support.push(cap(q));
    }
    /* taking a phone number or a time out of a sentence can leave half of it behind. Then the whole sentence goes back in. */
    const clauses = raw
        .split(/[!?;\n]|\.(?=\s|$)|,(?!\d{3})/)
        .map((c) => clean(c))
        .filter(Boolean),
      flat = (v) => v.toLowerCase().replace(/^with /, '');
    const mend = (list) => [
      ...new Set(
        list.map((s) => {
          const c = clauses.find((v) => v.toLowerCase().includes(flat(s)));
          if (!c || c.length === s.length || c.split(' ').length > 13) return s;
          const at = c.toLowerCase().indexOf(flat(s)),
            head = c.slice(0, at).trim(),
            rest = c.slice(at + flat(s).length).trim(),
            low = c.toLowerCase();
          const torn =
            (rest && /\b(?:of|from|only|last|born|is|are|on|at|by)$/i.test(s)) ||
            /^(?:of|only|returns)\b/i.test(s) ||
            (rest && /\b(?:or|and|til|till|a|the)$/i.test(s)) ||
            /^(?:or|and|til|till|until|by|before|after|for)\b/i.test(rest) ||
            /^[$£€]/.test(rest) ||
            /[$£€]/.test(head);
          if (!torn || low.startsWith(out.title.toLowerCase())) return s;
          for (let i = fine.length - 1; i >= 0; i--)
            if (low.includes(fine[i][1].toLowerCase())) fine.splice(i, 1);
          const spare = timeText.filter((v) => /^(?:until|by) /i.test(v));
          if (/\b(?:til|till|until|by)\b/i.test(rest)) out.when = out.when.filter((v) => !spare.includes(v));
          return cap(c.replace(/^(?:please|and|but|so)\s+/i, ''));
        }),
      ),
    ];
    /* short scraps from one sentence read better on one line */
    out.support = mend(out.support).filter(
      (s) => !/^(?:register|sign up|rsvp|book|call|text|email)[.!]?$/i.test(s),
    );
    const sup = [];
    for (const s of out.support) {
      const l = sup[sup.length - 1];
      if (
        l &&
        !/^(with|Featuring|Music|Hosted|Presented|Sponsored)/.test(s) &&
        !/^(with|Featuring|Music|Hosted|Presented|Sponsored)/.test(l) &&
        (l + s).length < 56 &&
        raw.toLowerCase().includes((l + ', ' + s).toLowerCase())
      )
        sup[sup.length - 1] = l + ', ' + (raw.includes(', ' + s) ? s : s[0].toLowerCase() + s.slice(1));
      else sup.push(s);
    }
    out.support = sup;
    out.fine = fine
      .sort((a, b) => a[0] - b[0])
      .map((f) => (/^\S+\.\S+$/.test(f[1]) ? f[1] : cap(f[1])))
      .filter((s, i, l) => l.indexOf(s) === i);
    /* artwork follows the headline first, so a cook-off with a band shows food */
    const about = (s) => TOPICS.filter(([, re]) => re.test(s)).map(([k]) => k),
      lead = about(`${out.title} ${out.kicker}`);
    const finer = (s) => FINER.filter(([, re]) => re.test(s)).map(([k]) => k),
      near = finer(`${out.title} ${out.kicker}`),
      elsewhere = out.where.reduce((v, w) => v.split(w).join(' '), raw),
      loose = lead.length ? lead : about(elsewhere),
      /* "Jess + the Freaks at Phil's Bar. Alley Cats open." is a gig, though no word says so */
      base =
        loose.length || !out.support.some((q) => /^(?:[A-ZÀ-Þ][\w'’]*\s+){2,4}(?:open|opening)$/.test(q))
          ? loose
          : ['music'];
    out.topics = [
      ...near,
      ...base,
      ...finer(raw).filter((k) => !near.includes(k)),
      ...(solemn(raw) ? ['quiet'] : []),
    ];
    if (shout) {
      const calm = (s) => titleCase(s.toLowerCase());
      out.title = calm(out.title);
      out.kicker = cap(out.kicker.toLowerCase());
      out.support = out.support.map((s) => cap(s.toLowerCase()));
      out.where = out.where.map(calm);
      out.fine = out.fine.map((s) => cap(s.toLowerCase()));
    }
    for (const k of ['kicker', 'title']) {
      const v = out[k];
      if (/ /.test(v) && v.length > 6 && v === v.toUpperCase() && /[A-Z]{3}/.test(v))
        out[k] = titleCase(v.toLowerCase());
      out[k] = curl(out[k]);
    }
    for (const k of ['support', 'when', 'where', 'fine', 'unused']) out[k] = out[k].map(curl);
    const dots = (s) => s.replace(/\u2024/g, '.').replace(/\u201a/g, ',');
    for (const k of ['kicker', 'title']) out[k] = dots(out[k]);
    for (const k of ['support', 'when', 'where', 'fine', 'unused']) out[k] = out[k].map(dots);
    return out;
  }
  SZ.parse = parse;
})();
