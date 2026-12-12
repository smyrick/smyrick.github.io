// Hand-pixeled visitors for the point below the light. Each row is one pixel tall.
// The same tiny canvases are used on the rocks and enlarged in the crossing log.
const Shore = (() => {
    const colors = {
        k: '#16182d',
        v: '#303249',
        s: '#44435a',
        g: '#6c748a',
        u: '#98abb6',
        p: '#c5d1cd',
        w: '#fff9dc',
        c: '#f6d69b',
        l: '#ffb75f',
        j: '#f78c3c',
        t: '#e56237',
        r: '#b64334',
        h: '#623641',
        m: '#955642',
        a: '#cc854b',
        b: '#41273c',
        n: '#213555',
        B: '#265691',
        U: '#347fb7',
        L: '#6cc8d7',
        T: '#2c7377',
        G: '#59a792',
        E: '#0e1121',
        I: '#fffef5',
        y: '#ffe897',
        f: '#ffc196',
        d: '#dc826b',
        P: '#b657bf',
        F: '#ffcea1',
        R: '#e59977',
        D: '#bb6959',
        C: '#eaf1e7',
        W: '#f9f8ea',
        V: '#c3ddec',
        N: '#332837',
        H: '#5b3940',
        M: '#906044',
        A: '#b97d4b',
        X: '#e6ac67',
        O: '#f7d1a1',
        o: '#ae5c47',
        q: '#123c38',
        z: '#125846',
        e: '#217656',
        i: '#369762',
        J: '#6fc27a',
        Y: '#c6de88',
        S: '#355d7a',
        1: '#507c98',
        Z: '#7aa2b5',
        K: '#21324b',
        Q: '#3d5269',
        x: '#8e3e91',
        2: '#3c4c77',
        3: '#7290ae',
        4: '#142037',
    };
    const wildlife = [
        {
            id: 'fox',
            name: 'Red fox',
            height: 39,
            rows: `
...............kk.........kk
...............ktk.......ktk
...............ktjk.....kttk
...............kwtjjjjjjttck
...............kwctjjjjttcck
...............ktjjjjljjjttk
...............tjjjjlljjtttr
..............tjjIcjjjjjIcjtr
..............tjjEEjjcjjEEjtr
..............ccccccwwwccccc
...............wwwwkkkwwww
..cc............rcwwkwwwc
.ccw...........ttjcccccw
.wwwc.........ttjjwwwwcw
.cwwcc.......ttjjjcwwwwc
..cccjt.....tttjttcwwwc
..cjjjjj...ttttrjtccwwc
...tjjjjj.tttrrtjtccwc
...ttjjjjjjjtrrtttccc
....ttttjjjjrrrtttcjt
.....rrtttjjjjttvkrrk
.......rrrtttttvkv.vk
.........rrrrrkkkv.kkk`,
        },
        {
            id: 'heron',
            name: 'Great blue heron',
            height: 47,
            rows: `
.................www
...............wwwwww
..............kkkkyEwwljj
..........vvvvvukwwwccllllllll
........vv.....gupwwcjjjjjj
......vs.......upwc
..............gpwc
.............guwwc
.............upwc
.............upwcc
..............upwwc
...............upwwc
................upww
...........uuuppuupwc
.........ugggguuucpwc
........uggssggguupwc
.......uggsgguugggupc
......uggsgggggsgguup
.....ugggggsssggsgup
....gggsggsssvssggu
...vssggssvvvssggu
..svvvsvvvsghhh
.vvvv...ss.hhh
..........h..h
.........m...m
.........m...m
.........h...h
.........h...h
.........m...m
.........m...m
.........m...m
.........m...m
.........h...h
........hmmmhmmm`,
        },
        {
            id: 'bear',
            name: 'American black bear',
            height: 39,
            rows: `
...................sss....ss
..................sggss..sggs
..................svvsssssvvs
..................ssgggggsss
...........gggggsssggsssssssv
.........gggsssssssgssssscsvv
....gggggsssssssssvsssssIEsvv
..gggssssssssssssvvvssssEEchhh
.ssssssssssssssssvvvvssvvacckkk
.gsssssssssvsssssvvvvvvvvccckk
.ssssssssssvvsssvvvvvvvvhaaaah
ssssssssssssvvssvvvvvvvvvhhh
ssssssssssssvvvsvvvvvvvvv
svsssssssssvvvvvvvvvvvvvv
svvssssssssvvvvvvvvvvvvv
vvvvsssssvvvvvvvvvvvvsvv
vvvvsassvvvvvvvvvvvsssv
vsssvvvvkkkkkkkkvvvssvv
vsssv.vvv.......vvvssvv
vvsv...vvv......k.vssvv
.vvv....vv......k.vssvv
.vvv....vvv.....k.vvvv
.vvvvv..vvvv....kkvvvvv`,
        },
        {
            id: 'puffin',
            name: 'Tufted puffin',
            height: 34,
            rows: `
..............vvvvv
............vggssvvv
...........vswwwwwcvv
.........vvlwwwwwwcvr
.........vlwwtEIwwccjtt
........vlcwctEEwwccljtt
.......vlcwcccwwwcccljttt
......vlcwvvcwwwwcccljtttj
.....vcwvsvvvccccvvvtrrrrt
.....cwvvsvvvvvvvvvvrrrtt
....cwvssvvvvvvvvvvvv
.....vssvvssssvvvvvvv
....vssvssggsssvvvvvv
...vssvsggsssssvvsvvv
...vsvsgssssssvvvssvv
..vsvsgssvvssvvvsssv
.vvvvssvsssvvvvsssvv
vvvvsvvssvvvvvvvvvv
vvv..vvvvvvvvvvvvv
.....vvvvrvvvrr
.........t...t
........jt..jt
.......jjjjtjjjj`,
        },
        {
            id: 'otter',
            name: 'North American river otter',
            height: 31,
            rows: `
......................aaaaaa
....................maacccaaa
...................haaaaaammmh
..................hhmmaaaaammmh
..................mhhammmIEmmmm
..................mmmaammEEcckkk
..................hmmmaacccwwckk
..................hmmmawwwwckccc
.................hhmmmacccwwcc
...............aammmmmmaacc
.............aaammmmmmmmac
..........aaaammmmmmmmmmac
.........aaammmmmmmmmmhmac
.......maammmmmmmmmmmhhmaa
......mmmmmmmmaammmhhhmma
.....mmmmmmmmmmaamhhhhmma
...mmmmhhhmmmmmaamhh.hmmh
.ammhh...hmmmmmamhhh.hmmh
amhh......hhmmmh.hhh.hhmm
hh..........hhmmh.hhh.hhmmh`,
        },
        {
            id: 'owl',
            name: 'Snowy owl',
            height: 35,
            rows: `
.........wwwwww
......wwwwwwwwwwww
.....wwwwwwpwwwwwww
....wwwwwppwppwwwwww
....wwppwwwwwwwppwwp
...pwwkkkwpppwwkkkwwp
...wwkyIykwpwkyIykwwp
...wwkyEykwpwkyEykwpp
...wwpkkkwkkkwwkkkwpp
...pwwwwwpkkkpwwwwwp
....pwwwwwwkwwwwwwp
....wwpwwwwwwwwwpww
...wpwwwppwwwppwwwpp
...pwwpwwwwwwwwpwppp
..pwwugwpwwwpwwpwpgup
..pwpwwwwppwwppwwwwup
..pugupwwwwwwwwwwugup
..puwpwwwwppwwwwwpwup
..pugupwwwwwwwwwpugup
..pupupwwwwwwwwwppup
..puuuppwwwwwwwppuuu
...uuppppppppppppuu
.....uppppppppppu
.......kkk..kkk
......mamm..maam`,
        },
        {
            id: 'raccoon',
            name: 'Raccoon',
            height: 35,
            rows: `
.............vv.........vv
............vpgv.......vgpv
............pvvggguuugggvvp
............pgggguuuuuggggp
............ggguuugguguuggg
...........gguuuppgggppuugg
...........gppppggvvvggpppg
..........ppvvvvvgggggvvvvvpp
..........vkkkIEvguuugvIEkkkv
..........vkkkEEkupppukEEkkkv
..........upvvvppwwwwwppvvvu
...........ppuppwwkkkwwppupp
...ggggg....pppppwkkkwpppp
..ggvvggg..gvvvuupppppuuvv
.vvvvggvvgggggvvvpppppvvvvg
.vvgggvvvgguuugvvvvvvvvvgggg
.vggggvvvvguuuggvvvvgvvvgggg
..ggvvvggguuugggvvvvgggggvvg
...vvvvggggggggvvvgggggvvvg
......gggggggggsvvvvvvvvvvv
........ssssssvvvvv..vvvvvv
..........sssssvvv....vvvv
...........vvvvvvv....vvvvv`,
        },
        {
            id: 'jay',
            name: 'Steller’s jay',
            height: 32,
            rows: `
............v
............vgv
...........vggvv
...........vsssvvv
...........vsvvvvvv
...........vsvvvBBvv
............vvvvLLvvv
............vvvIEvvvkkkkk
............vvvEEvvvkkk
............vvvvvvvvv
...........Bnnvvvvvvv
..........BUUBnnvvvvv
.........BUULLUBnnvvv
........BUUUBBBUBnnnv
.......BUUUBBUUBBnnB
......BUBBBUUBnBBBUU
.....BBBBUUBBnBBBUU
....BBBUBBBnnBBBUU
...BUBBBnnnBBBBUU
..BUUBBnnnBBBB
.BUBBnnB...v.v
BUUBBB....v...v
BBB......vvv..vvv`,
        },
        {
            id: 'deer',
            name: 'Black-tailed deer',
            height: 45,
            rows: `
..................m........m
..................m..m....m...m
..................h..m..m.m..m
...................mam..mam.mm
.....................m....mm
...............am....m...m....am
...............acam..aaaaa..mcca
................accmaalaaaamcca
.................hhaallaaaamhh
...................maaalaaaa
...................maaalaaam
...................hmmIElmIE
...................hmmEEmmEEc
..................hmmaamammack
.................hmmaacccckkk
.......aaa......hmmaaccwwcc
.kk...aaalaaaaaamaaaccwww
.kpw.aalllaaaaaaaaaacwwc
..pwaaaaaaaaaaaaamaaccwc
..cmaaaaaaammmmmmmaaccc
...aaaaammmmmmmmmmmacc
...maaaammmmmmmmmaamm
...mammmahhccccchmaam
...mmmmhhhhhhhhhhmam
..hmm..hhh.....hhmam
..hm....hh.....hham
..hh....hh.....hhah
...h....h......hhah
...m....m......hhm
...m....m......h.m
...m....m......h.m
...k....k......k.k
...kk...kk.....kk.kk`,
        },
        {
            id: 'marmot',
            name: 'Olympic marmot',
            height: 34,
            rows: `
.............cccccc
..........aacaacccaaa
..........amhaaaaaaam
..........mhmaaaaIEmmm
..........mmaammaEEmmma
.........ammmaammmccckkk
........aammmaaccwwwwck
........ammmmaaccwwccc
.......ammmmaaaacccw
......aamaaaaaaaccwc
......ammmmaaammccwc
.....aammmmmmhmmaaac
....acaaammmhhhmhhmm
...aacaaaammhhacccch
...aaammmmmmmacccc
..maammmmmmmaacccc
..maammmammmaaccc
..mmmmaaammmmaac
.hmmmmaaammmmaa
hmmhhmmmhmmmmaa
hhh..hhhmmmmmhhh
.......hhmmmmhhhhh`,
        },
    ];
    // All three stand on a shared baseline. At native scale each symbol is one pixel.
    const cameo = {
        id: 'friends',
        name: 'Shane, Breann and Diva',
        height: 56,
        rows: `
..............NNNNNNNN
............NHHHHHHHHHNN
..........NHHMMMAAMMHHHHN
.........NHMMHHMMHHHHNNHHN
.........NMHHHHHHNNNNNNNNN
........NHHNNNNNNNHHFFdNNNk...................HHHHHHH
........NNNNNHHFFFFFFFfdNNk.................HMMMMMMAMMH
.........NNNHFfffffffffdfNk................MMAAAMAAMMAMH
.........kNHfFFffffFfffffNk...............MAAXXAAAMAAXAMH
.........kNffHHHHfffHHHHfk...............MAMXAAMAMAMAMXAMH
.........kNffffffffffffffk..............HMAAXAMMAMMAMAAMAMH
........fkkkkkkkkkfkkkkkkkf.............MAAXAMMAFMAMAMMAMAH
........fkNCFFFFFkkkFFFFNkf.............MAXAMAFAFFFAFFMAMAMH
........fkNkFIEffkfkfIEfkkf............HMXAMFMMFFFFFMMFFMAMH
........dfkkfEEffkfkfEEfkkd............HMAMfFFFFffffFFFFfMAA
.........dfkffffkdfdkfffkf.............AAMffooooooffooooofMAH
..........RfkkkkffFffkkkfd.............AMMfoOFFFFoooFFFFOoMAH
..........dffRffffffffffd..............MAMfoFIEFFofoFIEFFoMMH
...........dfFhwwwwwwhff...............HAMfofEEffofofEEffoMAM
............dfFhhhhhhff................HMAffofffofdfofffofAMH
.............dfffffffd.................MAMHffooofffffooofHMAM
...........11WdddddddRKK...............MAMydfRRffFFFFRRfdyHMA
.......111111WWRRRRRRRWZZKK............MHAHdfFhWWWWWWhffdMHMA
.......K11111WKWRRRRRWWZKZZZK..........MAHMHdfFhrrrrhffdHMAMH
........KK1111WVWRRRWVWZKKKK..........HAAHMMHdfFffffFfdHMHAMA
......SZZKK111WWWWRWVWZKKKKSS.........HMAHMHAHddffffddHHAMHMA
....SZZZSKKK111WWWRVWWZKKK1SSS........MAMHMAAMHCCCCCCHMMAAMHA
....ZS1S11KKKK1WWWWCVKKKK11SSSS.......MAHMMAHMiCCCCCCJHMAHMAM
....Z11S111KKKKKWWWCVKKK111SSZS.......AMHMAHMiiiCCCCJiHMAHMAMq
...SZ11S11111KKKWWWCVKK1111SSZS........HAMAMiiiiCCCqiiHMAHAMeee
...SZ11S11111jZKWWWCVKS1111SSSZ........iHAMiqciiiCqqiicHMAHzeei
...Z11kS1ZZZZZZKWWWZVKSjjj1SKSZ.......iJzHJiicqiiqqiiqcqHMzzeeie
...Z11k11KKKKKZKWWWCVKS1111SKSZ......zJizeJiiciiqqqqqqcieezzeeie
...Z11k1SKKKKKZKWWWCVKS1111SKSZ......iJiieJiiciiqyqqiiciiezzezie
..SZ111kS11111ZKWWWCVKSS111SKSSZ.....JiiieJiiqiiqqqziiqiiezzeziee
..SZ1KKkS11111ZKWWWCVKSS111SKSSZ.....JiiizJiiqiieqJziJqJJezzeezee
..SZ111kS11111ZKWWWZVSKS111SKKKZ....iJiiizJiiiiieqJziqqqqqzzeezie
..Z1111kS11K11ZKWWWCVVKS111SSSSZS...iJiizzeiiiiieqJziiiiiezzeqzie....m
..Z111KkS1KK11ZKWWWCVVKS1K1SSKSSS...JqqqqzJiiiiieqJziiiieezzeeqqe....aM
..Z111SkSK1K11ZKWWWCVVKS11KSSKSSS...JiqqzzJiiiiieqJziiieeezzezeie....maM
.SZ1111kK1K111ZKWWWCVVKSSSKSSSKSSS.ziqizzzJiyiiieqJziiyeeezzezeiee...hmaM
.S11111SS1K111ZKWWWZVVKSSSSKSSKSSS.iiizzzJizqiiieqJzieqzeezzzeeiee...HRham............MMm.......................mh
.S1111SS1K1111ZKWWWCVVKSSSSSSSKSSS.iizzzzJiqJiiieqJzeeJqzeezzzeiee...HRdHamAAmFFaaAMaAMMMm......................Xmh
.S111KKS111111ZKWWWVVVKSSSSSSSSKKKziizzzzJzJiiiieqJzeeeJqeezzzeeee....hRmaMaAFFFaMmAAmmmh........................X.h
.KKKKKKSKKKKKKZKWVVVVVKKKKKKKSKKKqqizzzzzzqJiiiieqJzeeeeJzezzqqqqq....mmAmHaFwFFammamaMH.........................Xmh
.KKKKKKSKKKKKKZKVVVVVVKKKKKKKSKKKqqqqzzzJqJiiiiieqJzeeeeJqezzqqqqq....AMMHmaFwwFaMhHaMH..........................Xmh
..KKKKKSSSSSSSSKVVVVVVKSSSSSSSKKffqqffq.JJiiiiiieqJzeeeeeJezzqqqqq....mHIEHmwwwFaHIEHMa..........................Xmh
..KFFFFSSSSSQQQvQKKK4QSSSSQKK.KFFffRFffzeiiiiiiieqJzeeeeeeeezzffff....hHEEmcwwwwahEEhma..........................Xmh
...FfffdQQQQQQQvKKKK4QQQQQKKK.KfffffffRzeiiiiiiieqJzeeeeeeeezzfffd.....mhmcwwwwwwcmmma...........................Xmh
...FdfddQQQQQQQvvKK4QQQQQQKKK...dfdffd.zqqqiieeeeqJeeeeeeeqqqzfdfd.....mMcwwvvvvwwcamM..........................X.mh
....dddKgQQQQQQvvK4KQQQQQQKKK....dddd..zzzzqqqqqqqqqqqqqqqzzzz.dd.......dcwwkkkkwwcaMMMMMM.......MMMMM..........Xmh
.......KgQQQQQvvvvKKQQQQQQKKK...........zzzzzzzzzzzzzzzzzzz..............pwwkkkkwwmMMXXXXMMMMMMMMXXXXaM........Xmh
.......KgQQQQQvvvvKKQQQQQKKKK.............3SSSSS22KSSSSS222...............ppwkkwpcMMMMHMMXXXhXXXXaaHaXXMM....XXm.h
.......KgQQQQQvvvvKKKQQQQKKKK.............3SSSSS22KSSSSS222...............hwwRRwwhMaaaaHaHaaaaaahaaaHaaXXMXXXmm.h
.......KgQQQQQvvvvKKKQQQQKKKK.............3SSSSS22KSSSSS222...............hcppppcmMaaaaaHaHaahaahhaaaHaaMmmm.hhh
.......KgQQQQQvvvvKKKQQQQQKKK.............3SSSS222KSSSSS222..............xPPPPPPPPPxaaaaHaaHaaaahhaaaaHaahhhh
.......KgQQQQQvvv.KKKQQQQQKKK.............3SSSS222KSSSSS222..............xxPPyYPPPxHaaaaaHaHaahhaahaaaaHaaM
.......KQgQQQQvvv.KK44QQQQKKK.............3SSSS22.KSSSSS2K2..............MhwcyywwamAmaaaaaHaHaahaahaaaMHaMM
.......KKQgQQQvvv.KKKQg4QQKKK............23SSKSS2.KSSSSKK22..............MahwwwwwamhMMaaaaHaaHaaaahMMMMHMMMM
.......KKKKQQvvvv..KKQ4ggQQKK............2S3SSKS2.K2SKKS222..............ahawwwwpamaMaaaaaHaHaaaaMhMMMMHMMMM
.......KKQQQQ44vv..KK4QQQQQKK............2SSKKKK2.2K3SSS222..............mahwwwwpmhaaMaaaaHXaahhaMaMhMMHMMMM
.......KKQQ44vvvv..KKQQQQQQKK............2SSSSS22..KS33S222..............hacwwwwcaaMamaaaaHaXXhhhMaMMhhHMMMM
.......KK44444vvv..KKQQQQQKKK............22SSS222..KSSS2222..............mamcwwpMammhhMaaaaaahXXhMMaMMMhMMMM
.......KKQQQQvvvv..KKQQQQQKKK............22SS2222..KSSS222...............MamhccpaMhmaaMMMMMahhhhhMMaMMMhMMMM
.......KKQQQQvvv...KKQQQQKKKK............22S22222..KSSSS22...............mamhHHmAM.hmaMMMMMhhhhhhMMaMMMhMMM
.......KKQQQQvvv...KKKQQsssK.............wwwwwww...wwwwwww...............Mahm..mah..hMMMMMMMhhhhhMMMaMMhMMM
.......KQQQQvvvv...KKKssQKKK.............cccccpc...cccccpp...............hmm...mah.....MMM...hhhhhMMMaMhMMM
......KKQQQQvvvv...KKKQQKKKK............HHHHHHHH...HHHHHHHH..............hmm...mah.............hhhhMMaMMMMM
......KsssQKvvvv...KKKQQKKKK............aXXXXXXm...aXXXXXXm..............hmm...mah..............hhhhMMaMMMMM
......KKQQsssvvv....KKQKKKKK............mAAAAAAm...mAAAAAAm..............mhm...mam..............hhhhhMMaMMMM
......KKQKKKvvvv....KKQKKKKK............mXAAAMMm...mXAAAMMm..............mah...mhm.............hhhhhhMMaMMMM
......KKKKKKvvv.....KKKKKKKK............mXAAAMMh...mXAAAMMh..............Mah...mah.............hhhhhMMMaMMMM
......444444444.....44444444............mXAAAMMh...mXAAAMMh..............pwp...mmp.............hhhhhMMMMaMMMM
......4HHHHHHHH.....44444444............mXAAAMMh...mXAAAMMh..............pwp...pwp............hhhhh..MMMaMMMM
......MMaaaaaHv.....KHHHHHHH............aAAMMMMh...mXAAMMMma.............pwp...pwp............hhhhh..MMMaMMMM
.....AXXaaMMMHH.....HMaaaaaMH..........aXAAMMMMh...mMMMAAAXaa............pwp...pwp............hhhh...MMMMMMMM
....aMaMMMHHHHH.....HMMaaAaMMH........aalAAMMMMH...mMMMMMAAAA...........pwwp...pwp...........hppph....ppppMM
...aMMMMHHHHHHH.....HMMMMHHMMMM.......aMMMMHHHHH...hHHHMMMMMmm.........pwwwp..pwwp...........pwwp....pwwwpMM
..HHHHHHHHHHHHH.....HHHHHHHHHHHH......HHHHHHHHHH...HHHHHHHHHHH.........wwwwp..wwwp..........wwwpp....wwwpp
..kkkkkkkkkkkkk.....kkkkkkkkkkkk......kkkkkkkkkk...kkkkkkkkkkk.........pupup..pupu..........uuupp....uuupp`,
    };
    function sprite(visitor) {
        const lines = visitor.rows.trim().split('\n');
        const width = Math.max(...lines.map((line) => line.length)) + 2,
            height = lines.length + 2;
        const frames = new Map();
        function raster(blink, wag) {
            const frame = Number(blink) + wag * 2;
            if (frames.has(frame)) return frames.get(frame);
            const tile = document.createElement('canvas');
            tile.width = width;
            tile.height = height;
            const context = tile.getContext('2d');
            for (let pass = 0; pass < 2; pass++) {
                lines.forEach((row, rowIndex) =>
                    [...row].forEach((key, x) => {
                        if (key === '.' || key === ' ') return;
                        if (!colors[key]) throw new Error('Unknown palette key ' + key);
                        // Bend the tail from its base, keeping all four paws on the rocks.
                        const y = rowIndex;
                        if (wag && x >= 108 && y < 55) x -= Math.round((wag * (55 - y)) / 6);
                        if (!pass) {
                            context.fillStyle = colors.k;
                            context.fillRect(x, y + 1, 3, 1);
                            context.fillRect(x + 1, y, 1, 3);
                        } else {
                            const lid = blink && (key === 'E' || key === 'I') && lines[y + 1]?.[x] === 'E';
                            const surround = lid
                                ? row
                                      .slice(0, x)
                                      .replace(/[EI]+$/, '')
                                      .at(-1)
                                : key;
                            context.fillStyle = lid
                                ? colors[surround] || colors.m
                                : blink && key === 'I'
                                  ? colors.k
                                  : colors[key];
                            context.fillRect(x + 1, y + 1, 1, 1);
                        }
                    })
                );
            }
            frames.set(frame, tile);
            return tile;
        }
        function draw(ctx, x, y, h, time) {
            const blink = time % 5.2 > 5.05;
            const wag =
                visitor === cameo && time % 4.5 < 2.2 ? [0, 1, 2, 3, 2, 1][Math.floor(time * 11) % 6] : 0;
            const w = (h * width) / height;
            ctx.save();
            // Smooth only when several sprite pixels must fit in a single screen pixel.
            ctx.imageSmoothingEnabled = visitor === cameo && Math.abs(ctx.getTransform().d) * h < height;
            ctx.drawImage(raster(blink, wag), x - w / 2, y - h, w, h);
            ctx.restore();
        }
        return { draw, width, height };
    }
    return { wildlife, cameo, sprite };
})();
