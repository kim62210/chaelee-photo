export interface FontMetadata {
  family: string;
  weights: number[];
  url: string;
  source: 'self-hosted' | 'google-fonts';
  sample: string;
}

const fontNames = [
  'Pretendard',
  '나눔손글씨 따뜻한작별',
  '나눔손글씨 가람연꽃',
  '나눔손글씨 강부장님체',
  '나눔손글씨 고딕 아니고 고딩',
  '나눔손글씨 고려글꼴',
  '나눔손글씨 규리의 일기',
  '나눔손글씨 금은보화',
  '나눔손글씨 기쁨밝음',
  '나눔손글씨 꽃내음',
  '나눔손글씨 꽃보다 곰',
  '나눔손글씨 나는 이겨낸다',
  '나눔손글씨 나무정원',
  '나눔손글씨 노력하는 동희',
  '나눔손글씨 다채사랑',
  '나눔손글씨 다행체',
  '나눔손글씨 달의궤도',
  '나눔손글씨 대광유리',
  '나눔손글씨 대한민국 열사체',
  '나눔손글씨 동화또박',
  '나눔손글씨 둥근인연',
  '나눔손글씨 따악단단',
  '나눔손글씨 딸에게 엄마가',
  '나눔손글씨 맛있는체',
  '나눔손글씨 몽돌',
  '나눔손글씨 무궁화',
  '나눔손글씨 미니 손글씨',
  '나눔손글씨 바른정신',
  '나눔손글씨 반짝반짝 별',
  '나눔손글씨 배은혜체',
  '나눔손글씨 버드나무',
  '나눔손글씨 부장님 눈치체',
  '나눔손글씨 북극성',
  '나눔손글씨 비상체',
  '나눔손글씨 사랑해 아들',
  '나눔손글씨 상해찬미체',
  '나눔손글씨 성실체',
  '나눔손글씨 세아체',
  '나눔손글씨 세화체',
  '나눔손글씨 소방관의 기도',
  '나눔손글씨 손편지체',
  '나눔손글씨 수줍은 대학생',
  '나눔손글씨 시우 귀여워',
  '나눔손글씨 신혼부부',
  '나눔손글씨 아빠글씨',
  '나눔손글씨 아인맘 손글씨',
  '나눔손글씨 야채장수 백금례',
  '나눔손글씨 엄마사랑',
  '나눔손글씨 열아홉의 반짝임',
  '나눔손글씨 예당체',
  '나눔손글씨 옥비체',
  '나눔손글씨 와일드',
  '나눔손글씨 유니 띵땅띵땅',
  '나눔손글씨 의미있는 한글',
  '나눔손글씨 자부심지우',
];

export const fontRegistry: FontMetadata[] = fontNames.map((family, index) => ({
  family,
  weights: family === 'Pretendard' ? [400, 700] : [400],
  url:
    family === 'Pretendard'
      ? '/fonts/pretendard.woff2'
      : `/fonts/korean-${index}.woff2`,
  source: family === 'Pretendard' ? 'self-hosted' : 'google-fonts',
  sample: '채리 포토에디터',
}));

export function rememberRecentFont(recentFonts: string[], family: string) {
  return [family, ...recentFonts.filter((item) => item !== family)].slice(0, 5);
}

export interface FontLoaderAdapter {
  load: (font: FontMetadata) => Promise<void>;
}

export function createFontLoader(adapter?: FontLoaderAdapter) {
  const loadedFonts = new Set<string>();

  return {
    loadedFonts,
    async loadFont(family: string) {
      if (loadedFonts.has(family)) {
        return;
      }

      const font = fontRegistry.find((item) => item.family === family);
      if (!font) {
        return;
      }

      await adapter?.load(font);
      loadedFonts.add(family);
    },
  };
}
