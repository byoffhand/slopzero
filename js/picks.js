/* Hand-picked things: codes known to look good, sample messages, and the posters on the start page. */
(function () {
  const SZ = window.SZ;
  const good = {
    engraved: 'L33L HH58 BMQK AG3X',
    sunrise: '5WDN DZ66 HL9N XTFA ZA68 DWMR UVRL T7F2 RR88 BN4V 87AZ J777 MFNU',
    incline: 'KQPK VLT9 4DHW W4KU L2DW 7RWZ W6E3 QZNP TYAL K69T 3LNB WAPH 3W8C TFLD',
    headliner: 'LQ59 BPYC R3XY VKF7 CUSD V3QY EP54 CM6K KEXL ESAT 4JWU S7EU A6VU',
    cutout: '6AJG 8HCF EQMP PE84 K23S LDV9 4RGP MRPA 9RYL 23E3 NBRK EJL7 XB5U 7XY5 FCCV KWVJ K73Q',
    archway: 'JXTK BCEB HXXS TCV2 FF87 DHKK GDUM FAQL TR97 X2W3 UXEE',
    folk: 'UKNF X7WA P76G DT47 5VGD 33SC',
    overprint:
      'X739 GDJM REWR TBD3 J264 42DD DJ2B AW9L 7TLU 6WT8 M8YK FA2L 2NBY 7246 48HP D4TD R23T 9ZUG 8ALT QHKA HLPX VVLP 72L9 GL5T 6BT3',
    glow: 'UTE4 4V6P 6G7X AF62 VJ3C YZDX GZKZ QSSD 32EQ SCFM QEDQ BRHA VLWC',
    sticker: 'QC2G 9BNA C9GG 5TGQ G6C3 XS57 544Z VMYU WXHG 7HRN VB6X NK3L XBMP 5RRK B5UX',
    slap: 'CX73 9BNA G6C3 VMYU XS57 USQK VAK2 D5VV N7G6 LVJB',
    block:
      'WTBN 76GH QFDJ 5U6B 555L XC3N D45K XRKA KP4E EEP2 7P4S 7KFT HRQN U5AU THC4 ZPC8 LFGU R7Q9 GFAB GWKN D2PX 7A37 QSPV 2V9F',
    plain: 'THGY ATZ6 GRKD CCTK 3SHX 2QWU 8HJP MLR7 PBE6 YKA7 L96U WBSC KZQ8 HYK7 VG8T 7CG2 PDLX WFSL BVHZ',
    mono: 'CMJF 3RXN NDAR SVCD DWUR 577R KZQX 4CVT XQXZ YMMU 6P2E G8AK HF5V DH37 9634 3RJA QRWC HG3D',
    shade: 'CD2S 4HGW DG8F 3XXM V35U BPJJ C8XG 2B4S W4JT 4HB4 UC97 D8YR N83W ATZN RJVK 39RL J4AC',
    thread: 'KQQT 62DP 8KCF Z3FV 7Y4T RM8C WVSM G4HJ A83H 53RH XUZU 7N2X E4D7 TAD2 XGRZ',
  };
  SZ.good = Object.fromEntries(Object.entries(good).map(([s, l]) => [s, l.split(' ')]));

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
  const wall = {
    swap: [
      'cutout',
      'W4XH',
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
      'W4XH',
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
      'W4XH',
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
      'P9RT',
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
      'R5YB',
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
      'headliner',
      'K7M3',
      words(
        'Shoegaze',
        'Eye contact is optional',
        ['Thursday, May 6', '9 pm'],
        'The Basement',
        '$12',
        'music',
      ),
    ],
    jam: [
      'sunrise',
      'K7M3',
      words(
        'One Long Jam',
        'Two sets, three songs',
        ['Saturday, June 19', '8 pm to late'],
        'Miller’s Field',
        'Bring a blanket',
        'music',
      ),
    ],
    nap: [
      'sunrise',
      'D6FJ',
      words(
        'Disco Nap',
        'Lie down at 8, dance at 11',
        ['Friday, April 9', '8 pm'],
        'The Starlight Ballroom',
        '$10',
        'music',
      ),
    ],
    yard: ['slap', 'D6FJ', null],
    jungle: [
      'overprint',
      'D6FJ',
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
      'cutout',
      'K7M3',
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
      ['yacht', 'shoe', 'jam'],
      ['nap', 'yard', 'jungle', 'emo'],
    ],
    phone: ['stomp', 'keytar', 'jungle'],
    posters: wall,
  };
})();
