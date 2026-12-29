/* Hand-picked things: codes known to look good, sample messages, and the posters on the start page. */
(function () {
  const SZ = window.SZ;
  const good = {
    sunrise:
      '2EQU YVMK 58YR LRK2 GWGC DKTD P8BS M6JM HJCU 2FA5 VNMK WPFU Q6E6 TEYU 23RK HZFS U72M PBM6 GXUX BYB5 56M7 F82X 32CD 2GYE EB6M FDGY C3LZ 2677 84WU UMCF WML6',
    incline:
      '5BD7 J79J G346 8KR7 T46E FWUH PPWG 4HN8 KYWL Q49U Z6LC 5X6X R8MR CNJ9 M9MY FBR6 9AB3 L954 E38Q 3FWP 5A6Y C7J4 YTEF BNLA HCV5 W7BD MFLA ZWYL 9K65 KW7E FVEZ TF4D 6WU4 FYKV PYJV SQM9',
    headliner:
      'RF3C TTFS WZB5 PPST MMSE B7X4 V9MZ TCHA Y98X MVFU 4ZHS SA9C 3XJ5 WJWG JQUN C2NE VESY ACBB SW5W CDJQ EQYQ L2S4 S2P4 D7L6 AU94 K5W9 RR32 8E7S QRNR 49W5',
    cutout:
      '8BKX CV7A KU35 SEWU 5X9C 7SN6 LXKZ 7BVB LPM2 M3WK WTM4 HPAC USYK 443G ZX5M YB2D LUN3 6J5J LEY9 BC8C UBBM KKWV F4YC G646 4W5B B23W ER34 TMME WK9P 5CRA 8HL2 7A3E 24UM 55FS 4Y7U T2CQ',
    archway:
      'EC9E UB52 2GS7 YFMY QB3C D9F9 H4VD EH7J 4DLT GWKF K27X ZTG9 S49N 9RL7 JXSQ TDFE FKU5 VY8V AETS KH3A W6UU 349L G2VD 8377 LQQ6 WAA5 Y594 UTGA A8KK F6R9 EUYY UG2N UVL4 X8RR 5ERC 39PN',
    folk: 'CG69 X972 789K 3DE5 4JJQ SKZ9 HEW6 GEA8 L7XD 8TQ3 2HM7 C5SN KAWG D659 UC8Y SH5E TQUJ U32H GMEA X3XW TR2Y CHXL MLNC YNEG SD27 AU85 Z9H6 73TM KCN7 68RD AQGU 3F85',
    overprint:
      'TSX5 DDA7 CBFD UHQT S7H8 B5HE DQVR 2WBH MZVT DDCV CS9D ZZTS BYY7 L28B 3TDT 8UYB 2AAV 53C6 2CVX UX8C BKPP KVLP FYRG U2G5 E3J6 HLHD KRBF Q84U RLDK VD7H E77H R75P DW9Y 5TVG CYPX',
    glow: 'PLJ8 QCKY YGXF C8NM L76R Q5QC 53LJ LTK5 VAXR WGRN CY64 NMQC XULE 8BRT 72QJ XD2S 7SFX AGKF X395 6AQR 25LU HFLP TWZG PDK4 59AV FWN6 YB7S 3RM4 536Q BJ53 S4R2 ANSB HYTE A86K MXH9 ZNM3',
    sticker:
      'SL6R XJN3 HX44 KZNP W6MB BLFW RNNF BGVM M2YX SMKA FH6E NH9D XPGY 8J85 PL4B KNYP NJUW HR2P R3BR J8P7 H9UN YBYN CBZY FB5W ML78 T94C H2QN ZL8G SPHJ DNHB R8MS',
    slap: 'KKBR 7399 XDK7 4EK2 M363 P72Z RF56 42AL 7K8R FQX9 SKWD PNMZ ZTZR RSRL BPET 5D8Z HYDH M6WQ XD82 RJE8 P34Y UWSA Q9BB S6MC T5LD DJM5 6KUT JYQX SWQ2 M3DJ Y2QB KRY4 6DKC EJAR XD77',
    block:
      '74UJ ZFV3 UKN9 G74F PXJA B4G4 J46T EYA6 26AB 999M 6PAR ECDV FU8A ZPW4 U98X BC3E QF9R 29B2 GYCG WN95 PASQ 2PPT CGNP E9JD EFJN 96QZ GTGT 2Z6D B5PP LQJX 3FWS FEYQ FUD9 GE3T YWZC',
    plain:
      'PY43 VGLJ LV6G DD7K 64W2 FWCP 5TVS L6Y6 XJY4 EE7Q 2K66 XL9C 9G7Z VW4Z BUL4 HU2B CWUU G6XR EQGW WNX5 RE6B 2UJX GLUY R6ZJ PLDD 9TXA AGCD 5DBG 2M3P LAP2 BFRX EWAT 5Q5L SS39 NCY5 2FYQ',
    mono: 'JQ9M ZUHL 98WT 7Y57 R9B9 RL8B NBYQ YD9W W5ZK TU2V N49C QKP3 GMVB HMQL J8K7 CUH9 WWMD RVZ4 4JH5 7P8Y EYCV RVS5 TTJ3 MLMC WADE UB6D H2AU 4XL5 J4DS RWWE',
    thread:
      '3QPG CSXX TUM9 AD6R 48FJ 5VEY LPER YBV4 VZ29 VEXD KD5V 8K5G UYFL ESM9 B6ME YUVM DW5N BW9V AH9V 7PST FBX6 M55S C3MY ASWD NSPG 5ULE BJ79 9SJY TMXX WEJ2',
  };
  SZ.good = Object.fromEntries(Object.entries(good).map(([s, l]) => [s, l.split(' ')]));

  /* ---------- which designs a message sees first ---------- */
  /* the first match names the occasion; the lists run from the style that suits it best to the one that suits it least */
  const OCCASIONS = [
    ['notice', /^\W*(?:wet paint|out of order|closed\b|no parking|please\b|keep\b|do not\b)/i],
    ['jobs', /\b(?:hiring|help wanted|job fair|volunteers? (?:needed|wanted))\b/i],
    [
      'outdoors',
      /\bclean[- ]?up|\b(?:hik(?:e|ing)|camp(?:ing|out|fire)?|trail|garden\w*|plant (?:swap|sale)|canoe\w*|farm\w*|harvest)\b/i,
    ],
    [
      'games',
      /\b(?:trivia|quiz|bingo|games? night|chess|poker|darts|bowling|tournament|5k|10k|fun run|league)\b/i,
    ],
    [
      'craft',
      /\b(?:class|classes|workshop|lessons?|course|potter\w*|knit\w*|sew\w*|art show|exhibition|drawing)\b/i,
    ],
    ['opening', /\b(?:grand (?:re-?)?opening|now open|opening (?:day|soon|party))\b/i],
    ['sale', /\b(?:yard|garage|rummage|jumble|moving) sale|flea market|clothing swap\b/i],
    [
      'food',
      /\b(?:bake|cook[- ]?off|bake[- ]?off|potluck|bbq|barbecue|pancakes?|supper|dinner|brunch|tasting|tacos?|chili)\b/i,
    ],
    [
      'meeting',
      /\b(?:meeting|town hall|council|hearing|vote|voting|elections?|agm|association|union|petition)\b/i,
    ],
    ['party', /\b(?:party|birthday|cookout|picnic|reunion|celebrat\w+)\b/i],
  ];
  const ORDER = {
    quiet: 'glow plain archway overprint folk block sunrise cutout headliner incline mono',
    notice: 'block incline plain headliner slap overprint mono cutout sticker glow sunrise archway folk',
    jobs: 'block sticker incline plain overprint archway slap headliner cutout mono folk glow sunrise',
    outdoors: 'archway folk sticker cutout block overprint slap plain incline glow headliner sunrise mono',
    games:
      'incline slap block sticker headliner thread overprint cutout folk mono archway sunrise plain glow',
    craft: 'cutout overprint sticker folk block glow archway slap headliner plain incline sunrise mono',
    opening: 'overprint glow folk sticker archway cutout sunrise block slap plain headliner incline mono',
    sale: 'slap block cutout sticker incline folk thread headliner overprint archway mono plain sunrise glow',
    food: 'overprint slap folk block cutout archway sticker incline headliner plain glow sunrise mono',
    meeting: 'plain block archway overprint folk glow cutout incline sticker mono headliner slap sunrise',
    party:
      'slap thread incline cutout headliner sunrise sticker overprint block folk archway glow mono plain',
    music:
      'headliner overprint incline sunrise cutout mono block glow archway thread slap folk plain sticker',
    any: 'cutout block overprint archway folk incline headliner glow sticker slap plain sunrise mono',
  };
  SZ.occasion = (text, topics) => {
    if (topics.includes('quiet')) return 'quiet';
    const hit = OCCASIONS.find(([, re]) => re.test(text));
    return hit ? hit[0] : topics.includes('music') || topics.includes('jazz') ? 'music' : 'any';
  };
  /* n more designs for a message. Every style that suits it comes up once before any comes up twice, the best suited
     tend to come first, and no two runs are quite the same. rnd gives numbers from 0 to 1 */
  SZ.offer = (text, topics, had, n, rnd = Math.random) => {
    const fits = ORDER[SZ.occasion(text, topics)].split(' '),
      out = [];
    const seen = (s) => [...had, ...out].filter((q) => q.s === s);
    while (out.length < n) {
      const least = Math.min(...fits.map((s) => seen(s).length)),
        last = out[out.length - 1] || had[had.length - 1],
        pool = fits
          .filter((s) => seen(s).length === least && !(last && last.s === s))
          .map((s) => [s, fits.indexOf(s) + rnd() * 6])
          .sort((a, b) => a[1] - b[1]),
        s = (pool[0] || fits)[0],
        fresh = SZ.good[s].filter((c) => !seen(s).some((q) => q.c === c)),
        l = fresh.length ? fresh : SZ.good[s];
      out.push({ s, c: l[Math.floor(rnd() * l.length)] });
    }
    return out;
  };

  /* shown in the empty message box, one at a time */
  SZ.says = [
    'Neon Harbour at the Starlight Ballroom, Friday March 12, doors at 7. Paper Tigers open. $25, all ages.',
    'Dance party in Sam’s backyard, Saturday June 19 from 8 till late. Bring a friend and something to drink.',
    'Open mic every Thursday at the Rusty Nail, 8 pm. Sign up at 7:30, no cover.',
    'Block party on Alder Lane, Sunday August 15, noon to 6. Live music, tacos and a dunk tank.',
  ];

  SZ.tries = {
    Concert: [
      'Neon Harbour are headlining the Starlight Ballroom on March 13, with Paper Tigers and June Moon opening. Doors at 7, show at 8. Tickets are $25 at the door, all ages.',
      'Open mic every Thursday at the Rusty Nail, 8 pm. Sign up at 7:30, no cover.',
    ],
    Fundraiser: [
      'We’re hosting a chili cook-off to raise money for the Eastside Food Bank. It’s on February 20 from noon to 4pm at Grant Park Pavilion. $10 a bowl, kids eat free. Live music by The Porch Lights.',
      'Bake sale this Saturday, 10 to 2, in the school gym. All money goes to the band trip.',
    ],
    Class: [
      'Learn to throw a pot! Beginner pottery class every Tuesday, 6 to 8pm at Mudlark Studio, 88 King Street. $40 per class, clay and tools included. Sign up at mudlarkstudio.com',
    ],
    Opening: [
      'Grand opening! Fern & Fig opens on April 10 at 8am, 55 Water Street. Free coffee and cinnamon buns all morning. Dogs welcome.',
    ],
  };

  const words = (title, support, when, where, fine, topic) => ({
    say: `${title}, ${support}. ${when.join(', ')}, ${where}. ${fine}.`,
    title,
    kicker: '',
    support: support ? [support] : [],
    when,
    where: [where],
    fine: fine ? [fine] : [],
    topics: topic ? [topic] : [],
  });
  /* style, code, words, and colours of its own if it has any */
  const wall = {
    swap: [
      'cutout',
      '3QTV',
      words(
        'Plant Swap',
        'My fern deserves better',
        ['Sunday, May 16', 'Noon to 3'],
        'Alder Lane',
        'Free',
        'garden',
      ),
    ],
    stomp: [
      'folk',
      'ZMDH-CS5F',
      words(
        'Stomp, Clap, Hey!',
        'A sad hayride with hipsters',
        ['Saturday, October 16', 'Dusk'],
        'Alder Farm',
        'Suspenders encouraged',
        'music',
      ),
    ],
    keytar: [
      'incline',
      'FASV-CCYH',
      words(
        'Keytar Solo',
        'Nobody asked for this',
        ['Friday, June 18', '7 pm sharp'],
        'The Rusty Nail',
        'No refunds',
        'music',
      ),
    ],
    book: [
      'glow',
      '285B-CRQC',
      words(
        'Book Club',
        'Nobody finished it',
        ['Tuesday, April 6', '7 pm'],
        'Sam’s place',
        'Wine provided',
        'library',
      ),
    ],
    yacht: [
      'archway',
      'TYDL-CUD3',
      words(
        'Yacht Rock',
        'aboard the Sloop John B',
        ['Sunday, August 15', 'Noon to 6'],
        'Pier 9',
        'Grandpa sails free',
        'music',
      ),
    ],
    shoe: [
      'cutout',
      'LQXM',
      words(
        'Shoegaze',
        'Eye contact is optional',
        ['Thursday, May 6', '9 pm'],
        'The Basement',
        '$12',
        'music',
      ),
    ],
    techno: [
      'block',
      '73W5-GTBG',
      words(
        'Minimal Techno',
        'One note, eight hours',
        ['Friday, September 10', '10 pm'],
        'The Print Shop',
        '$10',
        'music',
      ),
    ],
    nap: [
      'sunrise',
      'BK8C-CR5B',
      words(
        'Disco Nap',
        'Lie down at 8, dance at 11',
        ['Friday, April 9', '8 pm'],
        'The Starlight Ballroom',
        '$10',
        'music',
      ),
      ['#16122b', '#f2b14b', '#ee6950', '#32285c', '#fbf0dc'],
    ],
    yard: ['slap', 'RY7L', null],
    jungle: [
      'overprint',
      'Q4EK-CM8A',
      words(
        'Junglist Massive',
        'West Staines chapter',
        ['Friday, March 5', '11 pm'],
        'The Warehouse',
        'Respek the neighbours',
        'music',
      ),
    ],
    emo: [
      'headliner',
      'QSJ9',
      words(
        'Emo Night',
        'It was never a phase',
        ['Friday, April 16', '9 pm'],
        'The Basement',
        '$10',
        'music',
      ),
    ],
  };
  wall.yard[2] = {
    ...words(
      'Dance party in Sam’s backyard',
      '',
      ['Saturday, June 19', '8 pm to late'],
      'Sam’s backyard',
      'Bring a friend and something to drink',
      'party',
    ),
    say: SZ.says[1],
    where: [],
  };
  SZ.wall = {
    columns: [
      ['swap', 'stomp', 'keytar', 'book'],
      ['yacht', 'shoe', 'techno'],
      ['nap', 'yard', 'jungle', 'emo'],
    ],
    phone: ['stomp', 'keytar', 'jungle'],
    posters: wall,
  };
})();
