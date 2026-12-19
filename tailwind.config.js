/** @type {import('tailwindcss').Config} */
export default {
  content: [
    './index.html',
    './src/**/*.{js,jsx}',
  ],
  theme: {
    // Breakpoints (Perkiraan — standar responsif + frame desktop Figma 1440px)
    screens: {
      sm: '640px',
      md: '768px',
      lg: '1024px',
      xl: '1280px',
      '2xl': '1440px',
    },
    extend: {
      colors: {
        // === CUSTOMER WEB: BRAND (Terukur dari screenshot /design) ===
        brand: {
          pink: '#D85F84',          // Terukur: 113842.png (btn default left)
          'pink-welcome': '#DC5F80', // Terukur: 112650.png (welcome btn left)
          'pink-hover': '#CE4778',  // Terukur: 113842.png (btn hover left)
          'pink-active': '#9A316B', // Terukur: 113842.png (btn active left)
          purple: '#9E59B3',        // Terukur: 113842.png (btn default right)
          'purple-welcome': '#9D59B4', // Terukur: 112650.png (welcome/focus right)
          'purple-hover': '#A157AF', // Terukur: 113842.png (btn hover right)
          'purple-active': '#773483', // Terukur: 113842.png (btn active right)
          'focus-ring': '#CF86AD',  // Terukur: 113842.png (focused card border)
          plum: '#612B51',          // Terukur: 112650.png (hero heading)
          rose: '#AB517B',          // Terukur: 112715.png (harga Rp 1.250.000)
          'rose-outline': '#A85A78', // Terukur: 113842.png (outline btn text)
          muted: '#815C6F',         // Terukur: 112650.png (subtitle text)
          'toggle-on': '#BE4D87',   // Terukur: 113842.png (switch active)
          'toggle-off': '#C6B7C0',  // Terukur: 113842.png (switch inactive)
          // Acuan PRD awal (disimpan untuk referensi)
          'prd-pink': '#E06C88',
          'prd-purple': '#9B6B9E',
          ink: '#1A1A1A',           // Acuan PRD
        },

        // === SURFACES & BORDERS (Terukur dari screenshot /design) ===
        surface: {
          white: '#FFFFFF',
          soft: '#FFF4F8',          // Terukur: 113842.png (component sheet / footer)
          'prd-bg': '#FFF5F8',      // Acuan PRD
          'canvas-left': '#F7D6E5', // Terukur: 112715.png (Home bg kiri)
          'canvas-right': '#FCE5EC', // Terukur: 112715.png (Home bg kanan)
          blush: '#FBDFE8',         // Terukur: 112659.png (Auth promo panel)
          footer: '#FBE5ED',        // Terukur: 112650.png (Customer footer)
          'footer-soft': '#FDEEF4', // Terukur: 112715.png (Home footer)
          pill: '#FCE4EC',          // Terukur: 113842.png (All Items pill bg)
          border: '#ECCBD7',        // Terukur: 113842.png (outline btn border)
          'border-soft': '#F9EFF3', // Terukur: 112715.png (card subtle border)
          'hero-left': '#F5D3E5',   // Terukur: 112715.png (Hero banner kiri)
          'hero-right': '#EDBFDB',  // Terukur: 112715.png (Hero banner kanan)
          'cat-left': '#F8D2DD',    // Terukur: 112715.png (Category circle kiri)
          'cat-right': '#FDF4F8',   // Terukur: 112715.png (Category circle kanan)
          'placeholder-top': '#FADFE8', // Terukur: 112715.png (product placeholder)
          'placeholder-bot': '#F1C0D2', // Terukur: 112715.png (product placeholder)
        },

        // === ADMIN PANEL (Terukur dari screenshot /design) ===
        admin: {
          active: '#E0257D',        // Terukur: 111746.png / 111800.png (PRD: #E11D74)
          'active-prd': '#E11D74',  // Acuan PRD
          'sidebar-top': '#FAC1D6', // Terukur: 111746.png
          'sidebar-mid': '#FACFDF', // Terukur: 111746.png
          'sidebar-bot': '#F9DEE9', // Terukur: 111746.png
          'bg-top': '#F1EFF0',      // Terukur: 111746.png
          'bg-bot': '#F9E1EB',      // Terukur: 111746.png
          'card-border': '#F4B7CA', // Terukur: 111746.png
          pill: '#F9D8E5',          // Terukur: 111800.png (Highest/Lowest/In Stock)
          'pill-dark': '#7A7A7A',   // Terukur: 111800.png (Out of Stock)
          stripe: '#F6F6F6',        // Terukur: 111800.png (table row zebra)
          coral: '#E5848B',         // Terukur: 111820.png (Settings Save btn)
          'input-border': '#EEB1B7', // Terukur: 111820.png (Settings input border)
          avatar: '#7F7F7F',        // Terukur: 111820.png (Settings avatar placeholder)
          forgot: '#E9848F',        // Terukur: 111659.png (Admin login Forgot link)
          'login-btn-left': '#DE8293',  // Terukur: 111659.png
          'login-btn-mid': '#CB82A4',   // Terukur: 111659.png
          'login-btn-right': '#AB81B9', // Terukur: 111659.png
          'login-bg-1': '#FEF5FD',  // Terukur: 111659.png
          'login-bg-2': '#F8E1EA',  // Terukur: 111659.png
          'login-bg-3': '#F1CDD6',  // Terukur: 111659.png
          'login-bg-4': '#EBB8C2',  // Terukur: 111659.png
          'login-shadow': '#E6CBD3', // Terukur: 111659.png (input bottom shadow)
          'chart-pink': '#F42073',  // Terukur: 111746.png (pie chart)
          'chart-cyan': '#6ED6EB',  // Terukur: 111746.png (pie chart)
        },

        // === NEUTRAL & TEXT ===
        ink: {
          pure: '#000000',          // Terukur: 111659.png (Admin heading)
          base: '#1A1A1A',          // Acuan PRD (Perkiraan untuk body teks)
          plum: '#612B51',          // Terukur: 112650.png
          muted: '#815C6F',         // Terukur: 112650.png
          placeholder: '#ADADAD',   // Terukur: 111659.png
        },

        // === STATUS BADGES ===
        status: {
          'delivered-bg': '#E4F5E8',      // Terukur: 114455.png
          'delivered-text': '#235D37',    // Terukur: 114455.png
          'delivered-soft-bg': '#E1F3EA', // Terukur: 113842.png (component sheet)
          'delivered-soft-text': '#528472', // Terukur: 113842.png
          'shipped-bg': '#F1E6FA',        // Terukur: 114449.png
          'shipped-text': '#943459',      // Terukur: 114449.png
          'pending-bg': '#FFF0C9',        // Terukur: 114319.png
          'pending-text': '#7F5F21',      // Terukur: 114319.png
          'warning-text': '#9B612F',      // Terukur: 114310.png (Max stock reached!)
          'processing-bg': '#E0F2FE',     // Perkiraan (badge terisi tidak terlihat)
          'processing-text': '#075985',   // Perkiraan
          'cancelled-bg': '#FEE2E2',      // Perkiraan (114501.png hanya empty state)
          'cancelled-text': '#991B1B',    // Perkiraan
        },
      },

      backgroundImage: {
        // Gradients (warna endpoint Terukur dari PNG; sudut/stop Perkiraan visual)
        'brand-gradient': 'linear-gradient(90deg, #D85F84 0%, #9E59B3 100%)',
        'brand-gradient-hover': 'linear-gradient(90deg, #CE4778 0%, #A157AF 100%)',
        'brand-gradient-active': 'linear-gradient(90deg, #9A316B 0%, #773483 100%)',
        'brand-gradient-prd': 'linear-gradient(135deg, #E06C88 0%, #9B6B9E 100%)',
        'admin-login-btn': 'linear-gradient(90deg, #DE8293 0%, #CB82A4 50%, #AB81B9 100%)',
        'admin-login-bg': 'linear-gradient(180deg, #FEF5FD 0%, #F8E1EA 35%, #F1CDD6 70%, #EBB8C2 100%)',
        'admin-sidebar-bg': 'linear-gradient(180deg, #FAC1D6 0%, #FACFDF 55%, #F9DEE9 100%)',
        'admin-canvas-bg': 'linear-gradient(155deg, #F1EFF0 0%, #F1EFF0 45%, #F9E1EB 100%)',
        'customer-canvas-bg': 'linear-gradient(120deg, #FFF5F8 0%, #FCE5EC 60%, #F7D6E5 100%)',
        'hero-banner-bg': 'linear-gradient(120deg, #F5D3E5 0%, #EDBFDB 100%)',
        'category-circle-bg': 'linear-gradient(135deg, #F8D2DD 0%, #FDF4F8 100%)',
        'product-placeholder-bg': 'linear-gradient(180deg, #FADFE8 0%, #F1C0D2 100%)',
        'admin-pie-bg': 'linear-gradient(135deg, #F42073 0%, #9E59B3 52%, #6ED6EB 100%)',
      },

      // Tipografi (Perkiraan visual — font family & metrik tidak terbaca via MCP)
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'Segoe UI', 'sans-serif'],
      },
      fontSize: {
        display: ['3rem', { lineHeight: '1.15', letterSpacing: '-0.02em', fontWeight: '700' }],      // 48px
        hero: ['2.5rem', { lineHeight: '1.15', letterSpacing: '-0.02em', fontWeight: '700' }],       // 40px
        h1: ['2rem', { lineHeight: '1.2', letterSpacing: '-0.015em', fontWeight: '700' }],           // 32px
        h2: ['1.5rem', { lineHeight: '1.25', letterSpacing: '-0.01em', fontWeight: '700' }],         // 24px
        h3: ['1.125rem', { lineHeight: '1.35', letterSpacing: '0em', fontWeight: '600' }],           // 18px
        body: ['0.9375rem', { lineHeight: '1.5', letterSpacing: '0em', fontWeight: '400' }],         // 15px
        'body-sm': ['0.875rem', { lineHeight: '1.5', letterSpacing: '0em', fontWeight: '400' }],     // 14px
        caption: ['0.75rem', { lineHeight: '1.4', letterSpacing: '0em', fontWeight: '400' }],        // 12px
        micro: ['0.6875rem', { lineHeight: '1.3', letterSpacing: '0.02em', fontWeight: '600' }],     // 11px
      },

      // Spacing layout tambahan (Perkiraan visual dari rasio screenshot)
      spacing: {
        'sidebar-admin': '13.75rem',   // 220px
        'sidebar-profile': '15rem',    // 240px
        'navbar-h': '4.5rem',          // 72px
        'footer-h': '5.5rem',          // 88px
        'section-y': '2.5rem',         // 40px
        'card-p': '1.5rem',            // 24px
        'container-max': '80rem',      // 1280px
      },

      // Border radius (Perkiraan visual)
      borderRadius: {
        'av-xs': '0.375rem',   // 6px
        'av-sm': '0.625rem',   // 10px — input, button, badge pill kecil
        'av-md': '0.75rem',    // 12px — thumbnail, nav active, filter pill
        'av-lg': '1rem',       // 16px — card, modal
        'av-xl': '1.5rem',     // 24px — hero banner, auth promo panel
        'av-pill': '9999px',   // pill penuh, lingkaran kategori, toggle
      },

      // Box shadow (Perkiraan visual; tint #E6CBD3 & #F4B7CA terukur dari PNG)
      boxShadow: {
        'av-card': '0 4px 16px -2px rgba(158, 89, 179, 0.08), 0 1px 3px rgba(26, 26, 26, 0.04)',
        'av-card-hover': '0 8px 24px -4px rgba(216, 95, 132, 0.16), 0 2px 6px rgba(26, 26, 26, 0.05)',
        'av-button': '0 4px 12px -2px rgba(158, 89, 179, 0.28)',
        'av-input-login': '0 3px 6px rgba(230, 203, 211, 0.85)',
        'av-admin-card': '0 2px 8px rgba(244, 183, 202, 0.35)',
        'av-focus': '0 0 0 3px rgba(207, 134, 173, 0.35)',
      },
    },
  },
  plugins: [],
}
