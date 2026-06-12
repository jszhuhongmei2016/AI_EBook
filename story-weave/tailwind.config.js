/** @type {import('tailwindcss').Config} */
export default {
  content: [
    './app/**/*.{vue,js,ts}',
    './components/**/*.{vue,js,ts}',
  ],
  darkMode: 'class',
  theme: {
    extend: {
      // ===== 品牌色系 =====
      colors: {
        brand: {
          50:  '#fef9ec',
          100: '#fdf0c8',
          200: '#fbe08d',
          300: '#f9ca4a',
          400: '#f7b320',  // 主色（暖金）
          500: '#e89a0a',
          600: '#c47808',
          700: '#9a580b',
          800: '#7d450f',
          900: '#693812',
        },
        story: {
          bg:    '#fdf6e3',  // 书页米黄
          text:  '#3d2b1f',  // 深棕文字
          border:'#d4b896',  // 书页边框
          cover: '#c0513c',  // 封面暖红（儿童友好，比深酒红更活泼）
        },
        // ===== 儿童调色盘（明亮童趣，用于故事插图标签/选项高亮）=====
        accent: {
          sky:   '#5bb8f5',  // 天蓝 - 探险天空
          grass: '#52c87a',  // 草绿 - 自然生长
          magic: '#c084fc',  // 薰衣草紫 - 魔法奇幻
          coral: '#fb7c5a',  // 珊瑚橙 - 温暖活泼
          rose:  '#f9709a',  // 玫瑰粉 - 甜蜜可爱
        },
      },
      // ===== 字体 =====
      fontFamily: {
        title: ['"ZCOOL KuaiLe"', '"Ma Shan Zheng"', 'cursive'],  // 标题手写风（SIL OFL）
        body:  ['"LXGW WenKai"', '"Noto Serif SC"', 'serif'],     // 故事正文楷书（SIL OFL）
        ui:    ['"Noto Sans SC"', 'sans-serif'],                    // UI 界面（SIL OFL）
      },
      // ===== 断点（覆盖默认）=====
      screens: {
        xs:  '480px',
        sm:  '640px',
        md:  '768px',
        lg:  '1024px',
        xl:  '1280px',
        '2xl': '1536px',
      },
      // ===== 字体比例（Typography Scale）=====
      fontSize: {
        'xs':   ['0.75rem',  { lineHeight: '1.5' }],   // 12px 辅助说明
        'sm':   ['0.875rem', { lineHeight: '1.6' }],   // 14px 小标签
        'base': ['1rem',     { lineHeight: '1.75' }],  // 16px 正文
        'lg':   ['1.125rem', { lineHeight: '1.75' }],  // 18px 正文大
        'xl':   ['1.25rem',  { lineHeight: '1.6' }],   // 20px 小标题
        '2xl':  ['1.5rem',   { lineHeight: '1.4' }],   // 24px 卡片标题
        '3xl':  ['1.875rem', { lineHeight: '1.3' }],   // 30px 节标题
        '4xl':  ['2.25rem',  { lineHeight: '1.2' }],   // 36px 页面标题
        '5xl':  ['3rem',     { lineHeight: '1.1' }],   // 48px Hero 标题
        '6xl':  ['3.75rem',  { lineHeight: '1.05' }],  // 60px 超大展示
        '7xl':  ['4.5rem',   { lineHeight: '1' }],     // 72px 首屏大字
      },

      width: {
        'book-page': '550px',
        'book-page-sm': '320px',
      },
      height: {
        'book-page': '733px',
        'book-page-sm': '426px',
      },
      // ===== 动画 =====
      animation: {
        'fade-in':       'fadeIn 0.4s ease-in-out',
        'slide-up':      'slideUp 0.4s ease-out',
        'float':         'float 3s ease-in-out infinite',
        'twinkle':       'twinkle 2s ease-in-out infinite',
        'bounce-gentle': 'bounceGentle 0.5s ease-in-out',  // 按钮/图标点击反馈
        'wiggle':        'wiggle 0.6s ease-in-out',          // 儿童趣味晃动
      },
      keyframes: {
        fadeIn:       { from: { opacity: '0' }, to: { opacity: '1' } },
        slideUp:      { from: { opacity: '0', transform: 'translateY(20px)' }, to: { opacity: '1', transform: 'translateY(0)' } },
        float:        { '0%,100%': { transform: 'translateY(0)' }, '50%': { transform: 'translateY(-8px)' } },
        twinkle:      { '0%,100%': { opacity: '1' }, '50%': { opacity: '0.4' } },
        bounceGentle: { '0%,100%': { transform: 'scale(1)' }, '40%': { transform: 'scale(1.12)' }, '70%': { transform: 'scale(0.96)' } },
        wiggle:       { '0%,100%': { transform: 'rotate(0deg)' }, '25%': { transform: 'rotate(-6deg)' }, '75%': { transform: 'rotate(6deg)' } },
      },
    },
  },
  plugins: [],
}
