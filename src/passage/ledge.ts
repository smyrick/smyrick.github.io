import { context } from './elements.ts';

export function cutOutLedge(painting: HTMLImageElement) {
    // The log keeps the full painting. In the scene, follow the palm, boots
    // and paws so the existing basalt, grass and highlights show through.
    const sunlit = document.createElement('canvas');
    sunlit.width = painting.naturalWidth;
    sunlit.height = painting.naturalHeight;
    const day = context(sunlit);
    day.scale(sunlit.width / 1536, sunlit.height / 1024);
    day.clip(
        new Path2D(
            'M0 0H1536V580L1412 593L1397 708Q1464 736 1495 715L1485 683L1519 691V730' +
                'L1491 751L1437 757L1364 752L1173 755L1165 743L1188 721L1245 719L1167 680' +
                'L1155 740L1148 769L1099 770L1091 749L1115 728L1122 680L1086 679L1090 753' +
                'L1063 762L1027 757L1027 740L1049 721L1054 680' +
                'L967 670L994 830L984 843L1011 884L1062 902L1076 942L1058 962L942 965L908 949' +
                'L908 885L884 787L848 658L818 681L836 865L818 874L846 915L883 926L898 966L890 996' +
                'L825 999L719 982L715 894L706 866L680 725L589 706L607 831L601 840L637 899L678 912' +
                'L696 943L693 972L615 976L503 957L498 835L513 793L476 705L405 710L372 846L362 871' +
                'L399 915L439 937L455 987L446 1000L346 1005L250 984L262 833L277 727L230 702L140 678' +
                'L158 693L147 698L107 694L82 710L53 710L29 702Q39 682 64 674L83 649L58 584L0 570Z'
        )
    );
    day.drawImage(painting, 0, 0, 1536, 1024);
    return sunlit;
}
