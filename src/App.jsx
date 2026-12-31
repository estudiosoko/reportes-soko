import React, { useState, useMemo, useEffect, useRef } from 'react';
import {
  Eye,
  Heart,
  MessageCircle,
  Share2,
  Bookmark,
  Repeat2,
  TrendingUp,
  TrendingDown,
  Download,
  Upload,
  Check,
  ExternalLink,
  Instagram,
  Video,
  FileSpreadsheet,
  SlidersHorizontal,
  Smartphone,
  Plus,
  Trash2,
  Sparkles,
  Calendar,
  Users,
  MousePointerClick,
  Layers,
  X,
  Image as ImageIcon,
  Award,
  Clock,
  CheckCircle2,
  PauseCircle,
  FlaskConical,
  BookOpen,
  PlayCircle,
  ChevronDown,
  Building2,
  MapPin,
  Link2,
  Target,
  PieChart,
  BarChart3,
  Loader2,
  Cloud,
  CloudUpload,
  CloudDownload,
  Copy,
  RefreshCw,
  History,
  FastForward,
  Lock,
  Unlock,
} from 'lucide-react';

// --- Utilidades de formato y cálculo ---
const formatNumber = (num) => {
  const n = Number(num) || 0;
  return new Intl.NumberFormat('es-ES').format(n);
};

const formatCompact = (num) => {
  const n = Number(num) || 0;
  if (n >= 1000000) return `${(n / 1000000).toFixed(1)}M`;
  if (n >= 1000) return `${(n / 1000).toFixed(1)}k`;
  return String(n);
};

const calcDelta = (current, previous) => {
  const curr = Number(current) || 0;
  const prev = Number(previous) || 0;
  if (prev === 0) return { pct: curr > 0 ? 100 : 0, isPositive: curr >= 0 };
  const pct = ((curr - prev) / prev) * 100;
  return { pct: Number(pct.toFixed(1)), isPositive: pct >= 0 };
};

const advanceSpanishMonth = (label) => {
  const months = [
    'Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio',
    'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre',
  ];
  const parts = String(label || '').trim().split(/\s+/);
  const idx = months.findIndex((m) => m.toLowerCase() === (parts[0] || '').toLowerCase());
  const year = parseInt(parts[1], 10) || new Date().getFullYear();
  if (idx === -1) return label;
  const nextIdx = (idx + 1) % 12;
  const nextYear = nextIdx === 0 ? year + 1 : year;
  return `${months[nextIdx]} ${nextYear}`;
};

// Cargador dinámico de scripts para html2canvas y jsPDF
const loadScript = (src) =>
  new Promise((resolve, reject) => {
    if (document.querySelector(`script[src="${src}"]`)) {
      resolve();
      return;
    }
    const script = document.createElement('script');
    script.src = src;
    script.async = true;
    script.onload = resolve;
    script.onerror = reject;
    document.body.appendChild(script);
  });

// --- Definición exacta de métricas por plataforma ---
const PLATFORM_CONFIG = {
  instagram: {
    id: 'instagram',
    label: 'Instagram',
    metrics: [
      { key: 'views', label: 'Views', icon: 'layers' },
      { key: 'reachedAccounts', label: 'Reached Accounts', icon: 'eye' },
      { key: 'likes', label: 'Likes', icon: 'heart' },
      { key: 'comments', label: 'Comments', icon: 'comment' },
      { key: 'saves', label: 'Saves', icon: 'bookmark' },
      { key: 'shares', label: 'Shares', icon: 'share' },
      { key: 'reposts', label: 'Reposts', icon: 'repeat' },
      { key: 'followers', label: 'Followers', icon: 'users' },
      { key: 'profileVisits', label: 'Visitas al perfil', icon: 'click' },
      { key: 'bioClicks', label: 'Clics en la bio', icon: 'link' },
      { key: 'addressTaps', label: 'Clics en la dirección', icon: 'pin' },
      { key: 'engagement', label: 'Engagement', icon: 'trend', isPercent: true, isAuto: true },
    ],
  },
  tiktok: {
    id: 'tiktok',
    label: 'TikTok',
    metrics: [
      { key: 'postViews', label: 'Post Views', icon: 'eye' },
      { key: 'profileViews', label: 'Profile Views', icon: 'click' },
      { key: 'likes', label: 'Likes', icon: 'heart' },
      { key: 'comments', label: 'Comments', icon: 'comment' },
      { key: 'shares', label: 'Shares', icon: 'share' },
      { key: 'totalFollowers', label: 'Total Followers', icon: 'users' },
      { key: 'netFollowers', label: 'Net Followers', icon: 'trend' },
      { key: 'engagement', label: 'Engagement', icon: 'trend', isPercent: true, isAuto: true },
    ],
  },
  youtube: {
    id: 'youtube',
    label: 'YouTube',
    metrics: [
      { key: 'views', label: 'Views', icon: 'play' },
      { key: 'watchTimeHours', label: 'Watch Time (Hours)', icon: 'clock' },
      { key: 'totalSubscribers', label: 'Total Subscribers', icon: 'users' },
      { key: 'impressions', label: 'Impressions', icon: 'eye' },
      { key: 'likes', label: 'Likes', icon: 'heart' },
      { key: 'shares', label: 'Shares', icon: 'share' },
      { key: 'commentsAdded', label: 'Comments Added', icon: 'comment' },
      { key: 'newViewers', label: 'New Viewers', icon: 'trend' },
    ],
  },
};

const createEmptyPlatformData = (platform, defaultUsername = '@usuario') => {
  const metrics = {};
  PLATFORM_CONFIG[platform].metrics.forEach((m) => {
    metrics[m.key] = { current: 0, previous: 0 };
  });
  return {
    username: defaultUsername,
    periodCurrent: 'Diciembre 2026',
    periodPrevious: 'Noviembre 2026',
    metrics,
    contentOverview: {
      singles: 0,
      reels: 0,
      carousels: 0,
      stories: 0,
    },
    audienceBreakdown: {
      followersPct: 40,
      nonFollowersPct: 60,
    },
    goals: [],
    weeklyEvolution: [
      { week: 'Sem 1', current: 0, previous: 0 },
      { week: 'Sem 2', current: 0, previous: 0 },
      { week: 'Sem 3', current: 0, previous: 0 },
      { week: 'Sem 4', current: 0, previous: 0 },
    ],
    postsCurrent: [],
    strategistAnalysis:
      'Escribe aquí el análisis mensual, aprendizajes clave y conclusiones para el cliente.',
    nextSteps: {
      repeat: '',
      pause: '',
      test: '',
    },
    winningFormat: platform === 'youtube' ? 'Videos largos' : 'Reels',
    winningFormatNote: '',
    bestTimesNote: '',
  };
};

// --- Lista inicial vacía (los clientes se agregan manualmente o desde Google Sheets) ---
const INITIAL_CLIENTS = [];

// --- Iconos auxiliares ---
const MetricIcon = ({ name, className }) => {
  switch (name) {
    case 'users': return <Users className={className} />;
    case 'eye': return <Eye className={className} />;
    case 'layers': return <Layers className={className} />;
    case 'heart': return <Heart className={className} />;
    case 'click': return <MousePointerClick className={className} />;
    case 'link': return <Link2 className={className} />;
    case 'pin': return <MapPin className={className} />;
    case 'comment': return <MessageCircle className={className} />;
    case 'bookmark': return <Bookmark className={className} />;
    case 'share': return <Share2 className={className} />;
    case 'repeat': return <Repeat2 className={className} />;
    case 'play': return <PlayCircle className={className} />;
    case 'clock': return <Clock className={className} />;
    default: return <TrendingUp className={className} />;
  }
};

const PlatformIcon = ({ platform, className }) => {
  if (platform === 'youtube') return <Video className={className} />;
  if (platform === 'tiktok') {
    return (
      <svg viewBox="0 0 24 24" fill="currentColor" className={className}>
        <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-5.2 1.74 2.89 2.89 0 0 1 2.31-4.64 2.93 2.93 0 0 1 .88.13V9.4a6.84 6.84 0 0 0-1-.05A6.33 6.33 0 0 0 5 20.1a6.34 6.34 0 0 0 10.86-4.43v-7a8.16 8.16 0 0 0 4.77 1.52v-3.4a4.85 4.85 0 0 1-1-.1z" />
      </svg>
    );
  }
  return <Instagram className={className} />;
};

// --- Logotipo vectorial oficial de Soko (geometría exacta del SVG original) ---
const SOKO_LOGO_PATH_D =
  'M0,-33.154L19.108,-33.154C20.778,-33.154 22.126,-34.505 22.126,-36.171L22.126,-42.205C22.126,-43.871 20.778,-45.222 19.108,-45.222L-6.035,-45.222C-13.531,-45.222 -19.833,-40.094 -21.618,-33.154C-21.95,-31.865 -22.126,-30.518 -22.126,-29.13C-22.126,-26.2 -21.342,-23.453 -19.974,-21.086C-17.476,-16.769 -13.034,-13.721 -7.843,-13.142C-7.249,-13.074 -6.645,-13.039 -6.035,-13.039L0,-13.039C3.332,-13.039 6.035,-10.337 6.035,-7.006C6.035,-3.674 3.332,-0.972 0,-0.972L-19.108,-0.972C-20.775,-0.972 -22.126,0.38 -22.126,2.046L-22.126,8.08C-22.126,9.745 -20.775,11.096 -19.108,11.096L6.035,11.096C13.534,11.096 19.833,5.967 21.618,-0.972C21.95,-2.258 22.126,-3.605 22.126,-4.994C22.126,-7.922 21.342,-10.673 19.972,-13.039C17.476,-17.357 13.034,-20.405 7.845,-20.984C7.252,-21.052 6.647,-21.086 6.035,-21.086L0,-21.086C-3.332,-21.086 -6.035,-23.788 -6.035,-27.12C-6.035,-30.452 -3.332,-33.154 0,-33.154M132.215,-0.039C136.065,2.183 140.987,0.865 143.209,-2.984C145.428,-6.831 144.112,-11.751 140.263,-13.973C136.414,-16.195 131.494,-14.878 129.271,-11.03C127.05,-7.18 128.37,-2.26 132.215,-0.039M115.426,1.195L115.265,0.918C111.865,-5.08 111.641,-12.672 115.336,-19.073C117.135,-22.189 119.647,-24.645 122.542,-26.346L122.823,-26.508C128.823,-29.909 136.41,-30.131 142.813,-26.437C145.882,-24.666 148.306,-22.209 150.006,-19.368L150.327,-18.81C153.653,-12.835 153.842,-5.314 150.176,1.04C148.404,4.108 145.947,6.532 143.106,8.232L142.546,8.555C136.572,11.88 129.048,12.068 122.698,8.402C119.579,6.601 117.128,4.093 115.426,1.195M51.221,-16.524C48.998,-20.372 44.076,-21.691 40.227,-19.47C36.382,-17.247 35.061,-12.328 37.284,-8.48C39.506,-4.631 44.425,-3.311 48.275,-5.534C52.123,-7.756 53.441,-12.677 51.221,-16.524M66.377,-9.197L66.377,-8.877C66.324,-1.983 62.722,4.705 56.321,8.4C53.204,10.2 49.801,11.07 46.443,11.096L46.12,11.096C39.223,11.042 32.541,7.441 28.843,1.04C27.072,-2.029 26.2,-5.369 26.148,-8.678L26.148,-9.323C26.257,-16.16 29.853,-22.768 36.206,-26.437C39.273,-28.209 42.614,-29.08 45.924,-29.131L46.571,-29.131C53.406,-29.023 60.017,-25.424 63.684,-19.075C65.484,-15.956 66.352,-12.558 66.377,-9.197M103.693,-9.418C103.631,-9.385 103.568,-9.35 103.503,-9.316C103.738,-9.196 103.968,-9.066 104.192,-8.93C105.013,-8.439 105.773,-7.86 106.463,-7.208C107.17,-6.544 107.803,-5.8 108.348,-4.994C109.787,-2.87 110.63,-0.307 110.63,2.448L110.63,8.08C110.63,9.745 109.279,11.096 107.613,11.096L99.97,11.096C98.304,11.096 96.953,9.745 96.953,8.08L96.953,1.441C96.953,-2.112 94.069,-4.994 90.515,-4.994C87.745,-4.994 85.383,-3.242 84.475,-0.79C84.217,-0.095 84.078,0.657 84.078,1.441L84.078,8.08C84.078,9.745 82.727,11.096 81.061,11.096L73.418,11.096C71.752,11.096 70.401,9.745 70.401,8.08L70.401,-42.205C70.401,-43.871 71.752,-45.222 73.418,-45.222L81.061,-45.222C82.727,-45.222 84.078,-43.871 84.078,-42.205L84.078,-12.69C84.614,-13.313 85.378,-13.735 86.241,-13.823C86.357,-13.837 86.474,-13.843 86.593,-13.843L93.936,-13.843C95.602,-13.843 96.953,-15.194 96.953,-16.86L96.953,-26.117C96.953,-27.783 98.304,-29.134 99.97,-29.134L107.613,-29.134C107.718,-29.134 107.823,-29.128 107.925,-29.119C109.443,-28.961 110.63,-27.678 110.63,-26.117L110.63,-21.086C110.63,-18.415 109.838,-15.926 108.481,-13.843C107.74,-12.705 106.826,-11.688 105.782,-10.826C105.283,-10.414 104.751,-10.04 104.192,-9.705C104.028,-9.606 103.863,-9.509 103.693,-9.418';

const SokoLogoWhite = ({ className = 'h-6 w-auto' }) => (
  <svg
    viewBox="0 0 730 235"
    version="1.1"
    xmlns="http://www.w3.org/2000/svg"
    style={{ fillRule: 'evenodd', clipRule: 'evenodd', strokeLinejoin: 'round', strokeMiterlimit: 2 }}
    className={className}
    aria-label="Soko"
  >
    <g transform="matrix(1,0,0,1,-3291.667083,-24037.563542)">
      <g transform="matrix(4.166667,0,0,4.166667,2531.25,23725.734375)">
        <g transform="matrix(1,0,0,1,204.6261,120.061)">
          <path d={SOKO_LOGO_PATH_D} style={{ fill: 'white', fillRule: 'nonzero' }} />
        </g>
      </g>
    </g>
  </svg>
);

const SokoLogoDark = ({ className = 'h-6 w-auto' }) => (
  <svg
    viewBox="0 0 730 235"
    version="1.1"
    xmlns="http://www.w3.org/2000/svg"
    style={{ fillRule: 'evenodd', clipRule: 'evenodd', strokeLinejoin: 'round', strokeMiterlimit: 2 }}
    className={className}
    aria-label="Soko"
  >
    <g transform="matrix(1,0,0,1,-3291.667083,-24037.563542)">
      <g transform="matrix(4.166667,0,0,4.166667,2531.25,23725.734375)">
        <g transform="matrix(1,0,0,1,204.6261,120.061)">
          <path d={SOKO_LOGO_PATH_D} style={{ fill: '#3B3E42', fillRule: 'nonzero' }} />
        </g>
      </g>
    </g>
  </svg>
);

// --- Helper para obtener URL embebida (YouTube, Instagram, TikTok) ---
const getEmbedInfo = (rawUrl, platform) => {
  if (!rawUrl || typeof rawUrl !== 'string') return null;
  const url = rawUrl.trim();

  // YouTube (watch, youtu.be, shorts)
  const ytMatch = url.match(
    /(?:youtube\.com\/(?:watch\?v=|shorts\/|embed\/)|youtu\.be\/)([A-Za-z0-9_-]{6,})/
  );
  if (ytMatch && ytMatch[1]) {
    const isShort = url.includes('/shorts/');
    return {
      type: 'youtube',
      src: `https://www.youtube.com/embed/${ytMatch[1]}`,
      thumbnail: `https://img.youtube.com/vi/${ytMatch[1]}/hqdefault.jpg`,
      aspectClass: isShort ? 'aspect-[9/16] max-h-[420px]' : 'aspect-video',
    };
  }

  // Instagram (p, reel, reels)
  const igMatch = url.match(/instagram\.com\/(?:p|reel|reels)\/([A-Za-z0-9_-]+)/);
  if (igMatch && igMatch[1]) {
    const cleanBase = url.split('?')[0].replace(/\/$/, '');
    return {
      type: 'instagram',
      src: `${cleanBase}/embed`,
      thumbnail: null,
      aspectClass: 'h-[430px]',
    };
  }

  // TikTok (video/ID)
  const ttMatch = url.match(/tiktok\.com\/@[^/]+\/video\/(\d+)/);
  if (ttMatch && ttMatch[1]) {
    return {
      type: 'tiktok',
      src: `https://www.tiktok.com/embed/v2/${ttMatch[1]}`,
      thumbnail: null,
      aspectClass: 'h-[460px]',
    };
  }

  return null;
};

// --- Tarjeta de Post Destacado (Vista Cliente) ---
function FeaturedPostCard({ post, index, theme, platform }) {
  const embedInfo = useMemo(() => getEmbedInfo(post.url, platform), [post.url, platform]);
  const coverSrc = post.coverImageUrl || embedInfo?.thumbnail || '';
  const [imgError, setImgError] = useState(false);

  useEffect(() => {
    setImgError(false);
  }, [coverSrc]);

  const metricsList = [
    { label: 'Vistas', value: post.views, icon: Eye },
    { label: 'Likes', value: post.likes, icon: Heart },
    { label: 'Comentarios', value: post.comments, icon: MessageCircle },
    { label: 'Compartidos', value: post.shares, icon: Share2 },
    { label: 'Guardados', value: post.saves, icon: Bookmark },
    { label: 'Reposteos', value: post.reposts, icon: Repeat2 },
  ];

  return (
    <div className="bg-white border border-neutral-200/80 rounded-2xl overflow-hidden shadow-sm break-inside-avoid">
      <div className="px-4 py-3 flex items-start justify-between gap-2 border-b border-neutral-100 bg-neutral-50/70">
        <div className="flex items-start gap-2.5 min-w-0">
          <span
            className="w-6 h-6 rounded-full text-[11px] font-bold flex items-center justify-center shrink-0 text-white mt-0.5"
            style={{ backgroundColor: theme.primary }}
          >
            {index + 1}
          </span>
          <span className="text-xs font-bold text-neutral-900 leading-snug break-words">
            {post.title || `Publicación #${index + 1}`}
          </span>
        </div>
        {post.tag && (
          <span
            className="text-[11px] font-semibold px-2.5 py-1 rounded-full shrink-0 border leading-none whitespace-nowrap"
            style={{
              backgroundColor: `${theme.secondary}18`,
              color: theme.secondary,
              borderColor: `${theme.secondary}40`,
            }}
          >
            {post.tag}
          </span>
        )}
      </div>

      {/* Portada limpia de la publicación (ideal para PDF sin interfaz de la red social) */}
      {coverSrc && !imgError ? (
        <div className="bg-neutral-100 border-b border-neutral-100 flex flex-col">
          <div className="w-full overflow-hidden bg-neutral-200/50">
            <img
              src={coverSrc}
              alt={post.title || `Publicación #${index + 1}`}
              className="w-full h-auto max-h-[420px] object-cover block"
              onError={() => setImgError(true)}
            />
          </div>
          {post.url && (
            <div className="px-4 py-2.5 flex items-center justify-end bg-neutral-50 border-t border-neutral-100">
              <a
                href={post.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-[11px] font-semibold hover:underline"
                style={{ color: theme.primary }}
              >
                Abrir en {PLATFORM_CONFIG[platform].label}
                <ExternalLink className="w-3 h-3" />
              </a>
            </div>
          )}
        </div>
      ) : (
        <div className="p-5 flex flex-col items-center justify-center text-center bg-gradient-to-br from-neutral-50 via-neutral-100 to-neutral-200/50">
          <div className="w-11 h-11 rounded-2xl bg-white shadow-sm border border-neutral-200 flex items-center justify-center mb-2.5">
            <PlatformIcon platform={platform} className="w-5 h-5 text-neutral-800" />
          </div>
          <p className="text-xs font-semibold text-neutral-800 max-w-[260px] mb-2 leading-snug">
            {post.title || 'Publicación destacada'}
          </p>
          {post.url && (
            <a
              href={post.url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-[11px] font-semibold px-3.5 py-1.5 rounded-full text-white hover:opacity-90 transition-opacity"
              style={{ backgroundColor: theme.primary }}
            >
              Ver en {PLATFORM_CONFIG[platform].label}
              <ExternalLink className="w-3 h-3" />
            </a>
          )}
        </div>
      )}

      <div className="p-4 border-t border-neutral-100">
        <div className="grid grid-cols-3 gap-2">
          {metricsList.map((m) => {
            const Icon = m.icon;
            return (
              <div
                key={m.label}
                className="bg-neutral-50 border border-neutral-100 rounded-xl p-2 flex flex-col items-center text-center"
              >
                <Icon className="w-3.5 h-3.5 text-neutral-500 mb-1" />
                <span className="text-xs font-bold text-neutral-900 leading-tight">
                  {formatCompact(m.value)}
                </span>
                <span className="text-[10px] text-neutral-500 font-medium mt-0.5">
                  {m.label}
                </span>
              </div>
            );
          })}
        </div>

        {post.reason && (
          <div
            className="mt-3 text-neutral-100 rounded-xl p-3.5"
            style={{ backgroundColor: theme.primary }}
          >
            <div className="flex items-center gap-1.5 mb-1">
              <Sparkles className="w-3.5 h-3.5" style={{ color: theme.secondary }} />
              <span className="text-[10px] uppercase tracking-wider font-bold text-white/80">
                Por qué lo destacamos
              </span>
            </div>
            <p className="text-xs leading-relaxed text-white/95">{post.reason}</p>
          </div>
        )}
      </div>
    </div>
  );
}

// --- Gráfico de Barras Comparativo SVG ---
function ComparativeBarChart({ items, currentLabel, previousLabel, theme }) {
  return (
    <div className="bg-white border border-neutral-200/80 rounded-2xl p-4 shadow-sm break-inside-avoid">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h4 className="text-xs font-bold text-neutral-900">Comparativa Mensual</h4>
          <p className="text-[10px] text-neutral-500">Métricas principales del período</p>
        </div>
        <div className="flex items-center gap-3 text-[10px] font-medium">
          <span className="flex items-center gap-1 text-neutral-500">
            <span className="w-2 h-2 rounded-full bg-neutral-300" /> {previousLabel.split(' ')[0]}
          </span>
          <span className="flex items-center gap-1 text-neutral-900">
            <span
              className="w-2 h-2 rounded-full"
              style={{ backgroundColor: theme.primary }}
            />{' '}
            {currentLabel.split(' ')[0]}
          </span>
        </div>
      </div>

      <div className="space-y-4">
        {items.map((item) => {
          const max = Math.max(item.curr, item.prev, 1);
          const prevPct = Math.max((item.prev / max) * 100, 4);
          const currPct = Math.max((item.curr / max) * 100, 4);
          const delta = calcDelta(item.curr, item.prev);

          return (
            <div key={item.label} className="space-y-1.5">
              <div className="flex items-center justify-between text-[11px]">
                <span className="font-semibold text-neutral-800">{item.label}</span>
                <div className="flex items-center gap-2">
                  <span className="text-neutral-400">{formatCompact(item.prev)}</span>
                  <span className="font-bold text-neutral-900">{formatCompact(item.curr)}</span>
                  <span
                    className={`text-[10px] font-bold px-1.5 py-0.5 rounded-md ${
                      delta.isPositive
                        ? 'bg-emerald-50 text-emerald-700'
                        : 'bg-rose-50 text-rose-700'
                    }`}
                  >
                    {delta.isPositive ? '+' : ''}
                    {delta.pct}%
                  </span>
                </div>
              </div>
              <svg viewBox="0 0 100 7" className="w-full h-auto overflow-visible" preserveAspectRatio="none">
                <rect x="0" y="0" width="100" height="2.6" rx="1.3" fill="#f5f5f5" />
                <rect x="0" y="0" width={prevPct} height="2.6" rx="1.3" fill="#d4d4d4" />
                <rect x="0" y="4" width="100" height="3" rx="1.5" fill="#f5f5f5" />
                <rect x="0" y="4" width={currPct} height="3" rx="1.5" fill={theme.primary} />
              </svg>
            </div>
          );
        })}
      </div>
    </div>
  );
}

// --- Gráfico de Evolución Semanal SVG ---
function WeeklyEvolutionChart({ data, currentLabel, previousLabel, theme }) {
  const maxVal = Math.max(
    ...data.flatMap((d) => [Number(d.current) || 0, Number(d.previous) || 0]),
    100
  );
  const width = 360;
  const height = 135;
  const padX = 24;
  const padY = 18;

  const getX = (i) => padX + (i * (width - padX * 2)) / Math.max(data.length - 1, 1);
  const getY = (val) => height - padY - (val / maxVal) * (height - padY * 2);

  const currPoints = data.map((d, i) => `${getX(i)},${getY(d.current)}`).join(' ');
  const prevPoints = data.map((d, i) => `${getX(i)},${getY(d.previous)}`).join(' ');
  const areaPath = `M ${getX(0)},${height - padY} L ${data
    .map((d, i) => `${getX(i)},${getY(d.current)}`)
    .join(' L ')} L ${getX(data.length - 1)},${height - padY} Z`;

  return (
    <div className="bg-white border border-neutral-200/80 rounded-2xl p-4 shadow-sm break-inside-avoid">
      <div className="flex items-center justify-between mb-3">
        <div>
          <h4 className="text-xs font-bold text-neutral-900">Evolución Semanal</h4>
          <p className="text-[10px] text-neutral-500">Rendimiento acumulado por semana</p>
        </div>
        <div className="flex items-center gap-3 text-[10px] font-medium">
          <span className="flex items-center gap-1 text-neutral-400">
            <span className="w-3 h-0.5 bg-neutral-300 border-b border-dashed border-neutral-400" />{' '}
            {previousLabel.split(' ')[0]}
          </span>
          <span className="flex items-center gap-1 text-neutral-900">
            <span className="w-3 h-0.5 rounded" style={{ backgroundColor: theme.primary }} />{' '}
            {currentLabel.split(' ')[0]}
          </span>
        </div>
      </div>

      <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-auto overflow-visible">
        <defs>
          <linearGradient id="sokoAreaGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={theme.primary} stopOpacity="0.18" />
            <stop offset="100%" stopColor={theme.primary} stopOpacity="0.0" />
          </linearGradient>
        </defs>
        {[0, 0.5, 1].map((t) => {
          const y = padY + t * (height - padY * 2);
          return (
            <line
              key={t}
              x1={padX}
              x2={width - padX}
              y1={y}
              y2={y}
              stroke="#e5e5e5"
              strokeWidth="1"
              strokeDasharray={t === 1 ? '0' : '3 3'}
            />
          );
        })}
        <path d={areaPath} fill="url(#sokoAreaGrad)" />
        <polyline
          fill="none"
          stroke="#a3a3a3"
          strokeWidth="2"
          strokeDasharray="4 4"
          points={prevPoints}
        />
        <polyline
          fill="none"
          stroke={theme.primary}
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          points={currPoints}
        />
        {data.map((d, i) => (
          <g key={d.week}>
            <circle
              cx={getX(i)}
              cy={getY(d.current)}
              r="3.5"
              fill={theme.primary}
              stroke="#fff"
              strokeWidth="1.5"
            />
            <text
              x={getX(i)}
              y={getY(d.current) - 8}
              textAnchor="middle"
              fontSize="9"
              fontWeight="700"
              fill={theme.primary}
            >
              {formatCompact(d.current)}
            </text>
            <text
              x={getX(i)}
              y={height - 2}
              textAnchor="middle"
              fontSize="10"
              fontWeight="500"
              fill="#737373"
            >
              {d.week}
            </text>
          </g>
        ))}
      </svg>
    </div>
  );
}

// --- Componente Principal ---
export default function App() {
  const STORAGE_KEY_CLIENTS = 'soko_reports_clients_v4';
  const STORAGE_KEY_LOGO_LIGHT = 'soko_logo_white_v4';
  const STORAGE_KEY_LOGO_DARK = 'soko_logo_dark_v4';
  const STORAGE_KEY_SHEETS_URL = 'soko_sheets_webhook_url_v1';
  const STORAGE_KEY_PUBLIC_URL = 'soko_public_site_url_v1';
  const DEFAULT_SHEETS_WEBHOOK_URL =
    'https://script.google.com/macros/s/AKfycbyOgGj7PtN7aj4SAU_HLp8IgUSojEP1o07fNGlNLhyKeSe4bBSoTuTlEptLcFwW66E/exec';

  const reportRef = useRef(null);
  const autoSaveTimerRef = useRef(null);
  const isFirstRenderRef = useRef(true);
  const hasLoadedInitialRef = useRef(false);

  const [clients, setClients] = useState([]);
  const [isInitialLoading, setIsInitialLoading] = useState(true);
  const [toast, setToast] = useState(null);
  const [isExportingPdf, setIsExportingPdf] = useState(false);
  const [showNewClientModal, setShowNewClientModal] = useState(false);
  const [showDeleteClientModal, setShowDeleteClientModal] = useState(false);
  const [showImportModal, setShowImportModal] = useState(false);
  const [csvPasteText, setCsvPasteText] = useState('');
  const [newClientForm, setNewClientForm] = useState({
    name: '',
    username: '',
    platform: 'instagram',
    primary: '#171717',
    secondary: '#10b981',
    background: '#F8F9FA',
  });

  const [sokoLogoWhite, setSokoLogoWhite] = useState(() => {
    try {
      return localStorage.getItem(STORAGE_KEY_LOGO_LIGHT) || '';
    } catch {
      return '';
    }
  });

  const [sokoLogoDark, setSokoLogoDark] = useState(() => {
    try {
      return localStorage.getItem(STORAGE_KEY_LOGO_DARK) || '';
    } catch {
      return '';
    }
  });

  const [invertWhiteLogo, setInvertWhiteLogo] = useState(true);
  const [sheetsWebhookUrl, setSheetsWebhookUrl] = useState(() => {
    try {
      return localStorage.getItem(STORAGE_KEY_SHEETS_URL) || DEFAULT_SHEETS_WEBHOOK_URL;
    } catch {
      return DEFAULT_SHEETS_WEBHOOK_URL;
    }
  });
  const [publicSiteUrl, setPublicSiteUrl] = useState(() => {
    try {
      return localStorage.getItem(STORAGE_KEY_PUBLIC_URL) || '';
    } catch {
      return '';
    }
  });
  const [isSyncingSheets, setIsSyncingSheets] = useState(false);
  const [syncStatus, setSyncStatus] = useState('idle'); // 'idle' | 'saving' | 'saved' | 'error'
  const [lastSavedTime, setLastSavedTime] = useState('');
  const [selectedClientId, setSelectedClientId] = useState(
    () => clients[0]?.id || ''
  );
  const [mode, setMode] = useState('presentation'); // 'editor' | 'presentation'

  // Detectar si se abrió con enlace único de solo lectura para el cliente (?cliente=...&vista=solo)
  const urlParams = useMemo(() => {
    try {
      const params = new URLSearchParams(window.location.search);
      return {
        isReadOnly: params.get('vista') === 'solo',
        clientParam: (params.get('cliente') || '').trim().toLowerCase().replace(/^@/, ''),
      };
    } catch {
      return { isReadOnly: false, clientParam: '' };
    }
  }, []);

  const isReadOnlyMode = urlParams.isReadOnly;

  useEffect(() => {
    try {
      localStorage.removeItem(STORAGE_KEY_CLIENTS);
    } catch {}
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY_LOGO_LIGHT, sokoLogoWhite);
    } catch {}
  }, [sokoLogoWhite]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY_LOGO_DARK, sokoLogoDark);
    } catch {}
  }, [sokoLogoDark]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY_SHEETS_URL, sheetsWebhookUrl);
    } catch {}
  }, [sheetsWebhookUrl]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY_PUBLIC_URL, publicSiteUrl);
    } catch {}
  }, [publicSiteUrl]);

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(null), 2800);
  };

  const activeClient = useMemo(
    () => clients.find((c) => c.id === selectedClientId) || clients[0] || null,
    [clients, selectedClientId]
  );

  // Lista de plataformas activas para el cliente seleccionado
  const enabledPlatformsList = useMemo(() => {
    if (!activeClient) return ['instagram'];
    const ep = activeClient.enabledPlatforms || {
      instagram: Boolean(activeClient.platforms?.instagram),
      tiktok: Boolean(activeClient.platforms?.tiktok),
      youtube: Boolean(activeClient.platforms?.youtube),
    };
    return ['instagram', 'tiktok', 'youtube'].filter((p) => ep[p]);
  }, [activeClient]);

  const activePlatform = useMemo(() => {
    if (!activeClient) return 'instagram';
    if (enabledPlatformsList.includes(activeClient.activePlatform)) {
      return activeClient.activePlatform;
    }
    return enabledPlatformsList[0] || 'instagram';
  }, [activeClient, enabledPlatformsList]);

  const platformData = activeClient
    ? activeClient.platforms?.[activePlatform] || createEmptyPlatformData(activePlatform)
    : createEmptyPlatformData('instagram');
  const platformCfg = PLATFORM_CONFIG[activePlatform];

  const contentOverview = platformData.contentOverview || {
    singles: 0,
    reels: 0,
    carousels: 0,
    stories: 0,
  };
  const totalPublications =
    (Number(contentOverview.singles) || 0) +
    (Number(contentOverview.reels) || 0) +
    (Number(contentOverview.carousels) || 0) +
    (Number(contentOverview.stories) || 0);

  const audienceBreakdown = platformData.audienceBreakdown || {
    followersPct: 40,
    nonFollowersPct: 60,
  };
  const goals = platformData.goals || [];

  // Cálculo automático de Engagement (Instagram y TikTok)
  const computedEngagement = useMemo(() => {
    const m = platformData.metrics;
    if (activePlatform === 'instagram') {
      const currInteractions =
        (Number(m.likes?.current) || 0) +
        (Number(m.comments?.current) || 0) +
        (Number(m.saves?.current) || 0) +
        (Number(m.shares?.current) || 0) +
        (Number(m.reposts?.current) || 0);
      const prevInteractions =
        (Number(m.likes?.previous) || 0) +
        (Number(m.comments?.previous) || 0) +
        (Number(m.saves?.previous) || 0) +
        (Number(m.shares?.previous) || 0) +
        (Number(m.reposts?.previous) || 0);
      const currReach = Number(m.reachedAccounts?.current) || 0;
      const prevReach = Number(m.reachedAccounts?.previous) || 0;
      return {
        current:
          currReach > 0
            ? Number(((currInteractions / currReach) * 100).toFixed(2))
            : Number(m.engagement?.current || 0),
        previous:
          prevReach > 0
            ? Number(((prevInteractions / prevReach) * 100).toFixed(2))
            : Number(m.engagement?.previous || 0),
      };
    }
    if (activePlatform === 'tiktok') {
      const currInteractions =
        (Number(m.likes?.current) || 0) +
        (Number(m.comments?.current) || 0) +
        (Number(m.shares?.current) || 0);
      const prevInteractions =
        (Number(m.likes?.previous) || 0) +
        (Number(m.comments?.previous) || 0) +
        (Number(m.shares?.previous) || 0);
      const currViews = Number(m.postViews?.current) || 0;
      const prevViews = Number(m.postViews?.previous) || 0;
      return {
        current:
          currViews > 0
            ? Number(((currInteractions / currViews) * 100).toFixed(2))
            : Number(m.engagement?.current || 0),
        previous:
          prevViews > 0
            ? Number(((prevInteractions / prevViews) * 100).toFixed(2))
            : Number(m.engagement?.previous || 0),
      };
    }
    return null;
  }, [platformData.metrics, activePlatform]);

  // --- Helpers de estado aislado ---
  const updateActiveClient = (updater) => {
    setClients((prev) =>
      prev.map((c) => (c.id === activeClient.id ? updater(c) : c))
    );
  };

  const updatePlatformData = (updater) => {
    updateActiveClient((c) => ({
      ...c,
      platforms: {
        ...c.platforms,
        [activePlatform]: updater(
          c.platforms[activePlatform] || createEmptyPlatformData(activePlatform)
        ),
      },
    }));
  };

  const togglePlatformEnabled = (plat) => {
    updateActiveClient((c) => {
      const currentEnabled = c.enabledPlatforms || {
        instagram: true,
        tiktok: false,
        youtube: false,
      };
      const isTurningOff = currentEnabled[plat];
      const activeCount = Object.values(currentEnabled).filter(Boolean).length;

      if (isTurningOff && activeCount <= 1) {
        showToast('Debe haber al menos 1 plataforma activa por cliente');
        return c;
      }

      const nextEnabled = { ...currentEnabled, [plat]: !currentEnabled[plat] };
      const nextPlatforms = { ...c.platforms };
      if (!isTurningOff && !nextPlatforms[plat]) {
        nextPlatforms[plat] = createEmptyPlatformData(
          plat,
          c.platforms[c.activePlatform]?.username || '@usuario'
        );
      }

      const nextActive = nextEnabled[c.activePlatform]
        ? c.activePlatform
        : ['instagram', 'tiktok', 'youtube'].find((p) => nextEnabled[p]);

      return {
        ...c,
        enabledPlatforms: nextEnabled,
        activePlatform: nextActive,
        platforms: nextPlatforms,
      };
    });
  };

  const handleSelectPlatform = (plat) => {
    if (!enabledPlatformsList.includes(plat)) return;
    updateActiveClient((c) => ({ ...c, activePlatform: plat }));
  };

  const handleCreateClient = (e) => {
    e.preventDefault();
    if (!newClientForm.name.trim()) {
      showToast('Escribe el nombre del cliente');
      return;
    }
    const id = `cli-${Date.now()}`;
    const plat = newClientForm.platform;
    const uname = newClientForm.username.trim() || '@usuario';

    const newClient = {
      id,
      name: newClientForm.name.trim(),
      enabledPlatforms: {
        instagram: plat === 'instagram',
        tiktok: plat === 'tiktok',
        youtube: plat === 'youtube',
      },
      activePlatform: plat,
      profileImageUrl: '',
      theme: {
        primary: newClientForm.primary,
        secondary: newClientForm.secondary,
        background: newClientForm.background,
      },
      showGlossary: true,
      platforms: {
        [plat]: createEmptyPlatformData(plat, uname),
      },
    };
    setClients((prev) => [...prev, newClient]);
    setSelectedClientId(id);
    setShowNewClientModal(false);
    setNewClientForm({
      name: '',
      username: '',
      platform: 'instagram',
      primary: '#171717',
      secondary: '#10b981',
      background: '#F8F9FA',
    });
    setMode('editor');
    showToast(`Cliente "${newClient.name}" creado`);
  };

  const handleDeleteClient = () => {
    const deletedName = activeClient.name;
    const remaining = clients.filter((c) => c.id !== activeClient.id);
    setClients(remaining);
    setSelectedClientId(remaining[0]?.id || '');
    setShowDeleteClientModal(false);
    showToast(`Cliente "${deletedName}" eliminado`);
  };

  const handleImageUpload = (e, onSuccess) => {
    const file = e.target.files?.[0];
    if (!file || !file.type.startsWith('image/')) {
      showToast('Selecciona un archivo de imagen válido');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const maxWidth = 480;
        const scale = img.width > maxWidth ? maxWidth / img.width : 1;
        const canvas = document.createElement('canvas');
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        const compressedDataUrl = canvas.toDataURL('image/jpeg', 0.65);
        onSuccess(compressedDataUrl);
      };
      img.onerror = () => {
        showToast('No se pudo procesar la imagen');
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  };

  const updateMetricValue = (key, field, value) => {
    updatePlatformData((p) => ({
      ...p,
      metrics: {
        ...p.metrics,
        [key]: { ...p.metrics[key], [field]: Number(value) || 0 },
      },
    }));
  };

  const updateContentOverview = (field, value) => {
    updatePlatformData((p) => ({
      ...p,
      contentOverview: {
        ...(p.contentOverview || { singles: 0, reels: 0, carousels: 0, stories: 0 }),
        [field]: Math.max(0, Number(value) || 0),
      },
    }));
  };

  const updateAudiencePct = (field, value) => {
    const num = Math.max(0, Math.min(100, Number(value) || 0));
    const other = 100 - num;
    updatePlatformData((p) => ({
      ...p,
      audienceBreakdown:
        field === 'followersPct'
          ? { followersPct: num, nonFollowersPct: other }
          : { followersPct: other, nonFollowersPct: num },
    }));
  };

  const addGoal = () => {
    updatePlatformData((p) => ({
      ...p,
      goals: [
        ...(p.goals || []),
        {
          id: `goal-${Date.now()}`,
          title: 'Nuevo objetivo mensual',
          target: 1000,
          achieved: 0,
          analysis: '',
        },
      ],
    }));
  };

  const updateGoal = (id, field, value) => {
    updatePlatformData((p) => ({
      ...p,
      goals: (p.goals || []).map((g) => (g.id === id ? { ...g, [field]: value } : g)),
    }));
  };

  const removeGoal = (id) => {
    updatePlatformData((p) => ({
      ...p,
      goals: (p.goals || []).filter((g) => g.id !== id),
    }));
  };

  const addPost = () => {
    if (platformData.postsCurrent.length >= 4) {
      showToast('Máximo 4 publicaciones destacadas por mes');
      return;
    }
    updatePlatformData((p) => ({
      ...p,
      postsCurrent: [
        ...p.postsCurrent,
        {
          id: `post-${Date.now()}`,
          url: '',
          coverImageUrl: '',
          title: 'Nueva publicación destacada',
          tag: 'Destacado',
          views: 0,
          likes: 0,
          comments: 0,
          shares: 0,
          saves: 0,
          reposts: 0,
          reason: '',
        },
      ],
    }));
  };

  const updatePost = (id, field, value) => {
    updatePlatformData((p) => ({
      ...p,
      postsCurrent: p.postsCurrent.map((post) =>
        post.id === id ? { ...post, [field]: value } : post
      ),
    }));
  };

  const removePost = (id) => {
    updatePlatformData((p) => ({
      ...p,
      postsCurrent: p.postsCurrent.filter((post) => post.id !== id),
    }));
  };

  // --- Exportar CSV Maestro (1 fila por cliente + plataforma) ---
  const handleExportMasterCsv = () => {
    const headers = [
      'client_id',
      'client_name',
      'platform',
      'enabled',
      'username',
      'period_current',
      'period_previous',
      'primary_color',
      'secondary_color',
      'background_color',
      'profile_image_url',
      'metrics_json',
      'content_overview_json',
      'audience_breakdown_json',
      'goals_json',
      'posts_json',
      'strategist_analysis',
      'next_steps_json',
      'winning_format',
      'winning_format_note',
      'best_times_note',
    ];
    const rows = [];
    clients.forEach((c) => {
      Object.entries(c.platforms).forEach(([plat, pData]) => {
        rows.push([
          c.id,
          c.name,
          plat,
          Boolean(c.enabledPlatforms?.[plat]),
          pData.username,
          pData.periodCurrent,
          pData.periodPrevious,
          c.theme.primary,
          c.theme.secondary,
          c.theme.background,
          c.profileImageUrl || '',
          JSON.stringify(pData.metrics || {}),
          JSON.stringify(pData.contentOverview || {}),
          JSON.stringify(pData.audienceBreakdown || {}),
          JSON.stringify(pData.goals || []),
          JSON.stringify(pData.postsCurrent || []),
          pData.strategistAnalysis || '',
          JSON.stringify(pData.nextSteps || {}),
          pData.winningFormat || '',
          pData.winningFormatNote || '',
          pData.bestTimesNote || '',
        ]);
      });
    });

    const escapeCsv = (val) => `"${String(val ?? '').replace(/"/g, '""')}"`;
    const csvContent = [headers, ...rows]
      .map((row) => row.map(escapeCsv).join(','))
      .join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', 'soko-clientes-maestro.csv');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    showToast('CSV Maestro descargado');
  };

  // --- Copiar enlace único de solo lectura para el cliente ---
  const handleCopyClientLink = async () => {
    if (!activeClient) {
      showToast('Selecciona o crea un cliente primero');
      return;
    }
    const baseUrl = window.location.origin + window.location.pathname;
    const slug = (
      platformData.username || activeClient.name || activeClient.id
    )
      .trim()
      .toLowerCase()
      .replace(/^@/, '')
      .replace(/[^a-z0-9._-]+/g, '-');
    const shareUrl = `${baseUrl}?cliente=${encodeURIComponent(slug)}&vista=solo`;

    try {
      await navigator.clipboard.writeText(shareUrl);
      showToast('Enlace único del cliente copiado');
    } catch {
      try {
        const ta = document.createElement('textarea');
        ta.value = shareUrl;
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        document.execCommand('copy');
        document.body.removeChild(ta);
        showToast('Enlace único del cliente copiado');
      } catch {
        showToast('No se pudo copiar automáticamente');
      }
    }
  };

  // --- Copiar resumen ejecutivo para WhatsApp ---
  const handleCopySummary = async () => {
    if (!activeClient) {
      showToast('Selecciona o crea un cliente primero');
      return;
    }
    const text = `Resumen ${activeClient.name} (${platformCfg.label}) — ${platformData.periodCurrent}\nActual vs. ${platformData.periodPrevious}\n\n${platformData.strategistAnalysis || ''}`.trim();
    try {
      await navigator.clipboard.writeText(text);
      showToast('Resumen ejecutivo copiado para WhatsApp');
    } catch {
      try {
        const ta = document.createElement('textarea');
        ta.value = text;
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        document.execCommand('copy');
        document.body.removeChild(ta);
        showToast('Resumen ejecutivo copiado para WhatsApp');
      } catch {
        showToast('No se pudo copiar automáticamente');
      }
    }
  };

  // --- Importar CSV Maestro ---
  const handleImportMasterCsv = () => {
    if (!csvPasteText.trim()) {
      showToast('Pega el contenido CSV antes de importar');
      return;
    }
    showToast('Usa el botón Cargar desde Sheets para sincronizar tus datos');
    setShowImportModal(false);
    setCsvPasteText('');
  };

  // --- Sincronización directa con Google Sheets (Apps Script Webhook) ---
  const handleSaveToSheets = async (silent = false) => {
    const url = sheetsWebhookUrl.trim() || DEFAULT_SHEETS_WEBHOOK_URL;
    if (!url || !url.startsWith('https://')) {
      if (!silent) {
        setMode('editor');
        showToast('Pega primero tu URL de Apps Script (/exec) en Editor / Sheets');
      }
      return;
    }
    setIsSyncingSheets(true);
    setSyncStatus('saving');
    try {
      const payload = JSON.stringify({
        updatedAt: new Date().toISOString(),
        clients,
      });
      await fetch(url, {
        method: 'POST',
        mode: 'no-cors',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: payload,
      });
      const now = new Date();
      setLastSavedTime(
        now.toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' })
      );
      setSyncStatus('saved');
      if (!silent) {
        showToast('Cambios guardados en tu Google Sheets');
      }
    } catch {
      setSyncStatus('error');
      if (!silent) {
        showToast('Error al guardar en Google Sheets. Revisa tu conexión.');
      }
    } finally {
      setIsSyncingSheets(false);
    }
  };

  // Carga automática desde Google Sheets al iniciar la app (siempre prioriza la última versión de la nube)
  useEffect(() => {
    const autoLoad = async () => {
      const url = sheetsWebhookUrl.trim() || DEFAULT_SHEETS_WEBHOOK_URL;
      if (!url || !url.startsWith('https://')) {
        hasLoadedInitialRef.current = true;
        setIsInitialLoading(false);
        return;
      }
      try {
        setSyncStatus('saving');
        const res = await fetch(url, { method: 'GET' });
        const data = await res.json();
        if (data && Array.isArray(data.clients)) {
          setClients(data.clients);
          if (data.clients.length > 0) {
            const targetNorm = urlParams.clientParam;
            const matchedByUser = targetNorm
              ? data.clients.find((c) => {
                  const idMatch = (c.id || '').toLowerCase() === targetNorm;
                  const nameMatch = (c.name || '').toLowerCase().replace(/[^a-z0-9._-]+/g, '-') === targetNorm;
                  const platMatch = Object.values(c.platforms || {}).some(
                    (p) => (p?.username || '').toLowerCase().replace(/^@/, '') === targetNorm
                  );
                  return idMatch || nameMatch || platMatch;
                })
              : null;
            if (matchedByUser) {
              setSelectedClientId(matchedByUser.id);
            } else {
              setSelectedClientId((prev) =>
                data.clients.some((c) => c.id === prev) ? prev : data.clients[0].id
              );
            }
          } else {
            setSelectedClientId('');
          }
          setSyncStatus('saved');
          const now = new Date();
          setLastSavedTime(
            now.toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' })
          );
        } else {
          setSyncStatus('idle');
        }
      } catch {
        setSyncStatus('error');
      } finally {
        hasLoadedInitialRef.current = true;
        setIsInitialLoading(false);
      }
    };
    autoLoad();
  }, []);

  // Atajo de teclado Cmd + S (Mac) / Ctrl + S (Windows) para guardar en Sheets
  useEffect(() => {
    const onKeyDown = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 's') {
        e.preventDefault();
        handleSaveToSheets(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  });
  // Auto-guardado silencioso 4 segundos después de cualquier edición (solo tras completar la carga inicial)
  useEffect(() => {
    if (!hasLoadedInitialRef.current) return;
    if (isFirstRenderRef.current) {
      isFirstRenderRef.current = false;
      return;
    }
    if (autoSaveTimerRef.current) {
      clearTimeout(autoSaveTimerRef.current);
    }
    autoSaveTimerRef.current = setTimeout(() => {
      handleSaveToSheets(true);
    }, 4000);
    return () => {
      if (autoSaveTimerRef.current) {
        clearTimeout(autoSaveTimerRef.current);
      }
    };
  }, [clients]);

  const handleLoadFromSheets = async () => {
    const url = sheetsWebhookUrl.trim() || DEFAULT_SHEETS_WEBHOOK_URL;
    if (!url || !url.startsWith('https://')) {
      setMode('editor');
      showToast('Pega primero tu URL de Apps Script (/exec) en Editor / Sheets');
      return;
    }
    setIsSyncingSheets(true);
    try {
      const res = await fetch(url, { method: 'GET' });
      const data = await res.json();
      if (data && Array.isArray(data.clients) && data.clients.length > 0) {
        setClients(data.clients);
        if (!data.clients.some((c) => c.id === selectedClientId)) {
          setSelectedClientId(data.clients[0].id);
        }
        showToast('Datos cargados desde tu Google Sheets');
      } else {
        showToast('Tu Google Sheet aún está vacío o no tiene clientes');
      }
    } catch {
      showToast('No se pudo leer Google Sheets. Revisa los permisos de la Web App.');
    } finally {
      setIsSyncingSheets(false);
    }
  };

  // --- Cerrar mes / Iniciar nuevo mes ---
  const handleCloseMonth = () => {
    updatePlatformData((p) => {
      const prevMetrics = p.metrics || {};
      const nextMetrics = {};
      Object.keys(prevMetrics).forEach((k) => {
        nextMetrics[k] = {
          previous: Number(prevMetrics[k]?.current) || 0,
          current: 0,
        };
      });
      const historyItem = {
        id: `hist-${Date.now()}`,
        period: p.periodCurrent,
        savedAt: new Date().toLocaleDateString('es-ES'),
        metrics: prevMetrics,
        strategistAnalysis: p.strategistAnalysis || '',
      };
      const nextHistory = [historyItem, ...(p.history || [])].slice(0, 12);
      return {
        ...p,
        periodPrevious: p.periodCurrent,
        periodCurrent: advanceSpanishMonth(p.periodCurrent),
        metrics: nextMetrics,
        history: nextHistory,
      };
    });
    showToast('Mes cerrado: datos anteriores movidos a "Anterior" e histórico guardado');
  };

  // --- Exportar PDF Vertical en Alta Resolución (html2canvas scale 3x + jsPDF) ---
  const handleExportVerticalPdf = async () => {
    if (isExportingPdf) return;
    setIsExportingPdf(true);
    try {
      if (mode !== 'presentation') {
        setMode('presentation');
        await new Promise((r) => setTimeout(r, 350));
      }

      if (!window.html2canvas) {
        await loadScript(
          'https://cdnjs.cloudflare.com/ajax/libs/html2canvas/1.4.1/html2canvas.min.js'
        );
      }
      if (!window.jspdf) {
        await loadScript(
          'https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js'
        );
      }

      const el = reportRef.current;
      if (!el) throw new Error('No se encontró el contenedor del reporte');

      showToast('Generando PDF en alta calidad...');

      const canvas = await window.html2canvas(el, {
        scale: 3, // Alta resolución (3x) para textos y gráficos súper nítidos
        useCORS: true,
        allowTaint: true,
        backgroundColor: activeClient.theme.background || '#ffffff',
        logging: false,
        windowWidth: el.scrollWidth,
        windowHeight: el.scrollHeight,
        ignoreElements: (node) =>
          node.classList && node.classList.contains('no-print'),
      });

      const imgData = canvas.toDataURL('image/png', 1.0);
      const { jsPDF } = window.jspdf;

      // Tamaño exacto del reporte vertical continuo (en puntos)
      const pdfWidth = 440;
      const pdfHeight = Math.round((canvas.height * pdfWidth) / canvas.width);

      const pdf = new jsPDF({
        orientation: 'portrait',
        unit: 'pt',
        format: [pdfWidth, pdfHeight],
        compress: true,
      });

      pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, pdfHeight, undefined, 'FAST');

      const safeName = (activeClient.name || 'cliente')
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-|-$/g, '');
      const safePeriod = (platformData.periodCurrent || 'reporte')
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-|-$/g, '');

      pdf.save(`reporte-${safeName}-${activePlatform}-${safePeriod}.pdf`);
      showToast('PDF de alta calidad descargado');
    } catch (err) {
      console.error(err);
      showToast('No se pudo generar el PDF. Revisa tu conexión e intenta de nuevo.');
    } finally {
      setIsExportingPdf(false);
    }
  };

  const barChartItems = useMemo(() => {
    const m = platformData.metrics;
    if (activePlatform === 'instagram') {
      return [
        { label: 'Views', curr: m.views?.current || 0, prev: m.views?.previous || 0 },
        {
          label: 'Reached Accounts',
          curr: m.reachedAccounts?.current || 0,
          prev: m.reachedAccounts?.previous || 0,
        },
        {
          label: 'Visitas al perfil',
          curr: m.profileVisits?.current || 0,
          prev: m.profileVisits?.previous || 0,
        },
      ];
    }
    if (activePlatform === 'tiktok') {
      return [
        {
          label: 'Post Views',
          curr: m.postViews?.current || 0,
          prev: m.postViews?.previous || 0,
        },
        { label: 'Likes', curr: m.likes?.current || 0, prev: m.likes?.previous || 0 },
        { label: 'Shares', curr: m.shares?.current || 0, prev: m.shares?.previous || 0 },
      ];
    }
    return [
      { label: 'Views', curr: m.views?.current || 0, prev: m.views?.previous || 0 },
      {
        label: 'Watch Time (hrs)',
        curr: m.watchTimeHours?.current || 0,
        prev: m.watchTimeHours?.previous || 0,
      },
      {
        label: 'New Viewers',
        curr: m.newViewers?.current || 0,
        prev: m.newViewers?.previous || 0,
      },
    ];
  }, [platformData.metrics, activePlatform]);

  return (
    <div className="min-h-screen bg-[#F3F4F6] text-neutral-900 font-sans antialiased">
      {/* Estilos de impresión de respaldo */}
      <style>{`
        @media print {
          @page {
            size: 460px auto;
            margin: 0;
          }
          body {
            background: white !important;
            -webkit-print-color-adjust: exact !important;
            print-color-adjust: exact !important;
          }
          .no-print {
            display: none !important;
          }
          .print-report {
            max-width: 100% !important;
            width: 100% !important;
            border: none !important;
            border-radius: 0 !important;
            box-shadow: none !important;
            margin: 0 !important;
          }
        }
      `}</style>

      {/* Barra superior (oculta al imprimir) */}
      {/* Barra superior (oculta al imprimir o en modo solo lectura del cliente) */}
      {!isReadOnlyMode ? (
      <header className="no-print sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-neutral-200/80">
        <div className="max-w-6xl mx-auto px-4 py-3 flex flex-wrap items-center justify-between gap-3">
          {/* Selector de Cliente + Nuevo Cliente */}
          <div className="flex items-center gap-2">
            {clients.length > 0 && (
              <div className="relative">
                <Building2 className="w-3.5 h-3.5 text-neutral-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <select
                  value={activeClient?.id || ''}
                  onChange={(e) => setSelectedClientId(e.target.value)}
                  className="appearance-none bg-neutral-100 border border-neutral-200 rounded-xl pl-8 pr-8 py-1.5 text-xs font-bold text-neutral-900 focus:outline-none focus:ring-2 focus:ring-neutral-900 cursor-pointer"
                >
                  {clients.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
                <ChevronDown className="w-3.5 h-3.5 text-neutral-500 absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              </div>
            )}

            <button
              onClick={() => setShowNewClientModal(true)}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-neutral-900 text-white text-xs font-semibold hover:bg-neutral-800 transition-colors"
            >
              <Plus className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Nuevo Cliente</span>
            </button>

            {activeClient && (
              <button
                onClick={() => setShowDeleteClientModal(true)}
                title={`Eliminar a ${activeClient.name}`}
                className="inline-flex items-center justify-center p-1.5 rounded-xl border border-neutral-200 bg-white text-neutral-500 hover:text-rose-600 hover:border-rose-200 hover:bg-rose-50 transition-colors"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {/* Toggle Editor / Vista Cliente */}
          <div className="flex items-center bg-neutral-100 p-1 rounded-xl border border-neutral-200/70">
            <button
              onClick={() => setMode('editor')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                mode === 'editor'
                  ? 'bg-white text-neutral-900 shadow-sm'
                  : 'text-neutral-500 hover:text-neutral-800'
              }`}
            >
              <SlidersHorizontal className="w-3.5 h-3.5" />
              <span>Editor / Sheets</span>
            </button>
            <button
              onClick={() => setMode('presentation')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                mode === 'presentation'
                  ? 'bg-neutral-900 text-white shadow-sm'
                  : 'text-neutral-500 hover:text-neutral-800'
              }`}
            >
              <Smartphone className="w-3.5 h-3.5" />
              <span>Vista Cliente</span>
            </button>
          </div>

          {/* Acciones de exportación */}
          <div className="flex items-center gap-2">
            {/* Indicador visual de estado de guardado */}
            <div
              className={`hidden xl:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-semibold border ${
                syncStatus === 'saved'
                  ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                  : syncStatus === 'saving'
                  ? 'bg-sky-50 text-sky-700 border-sky-200'
                  : syncStatus === 'error'
                  ? 'bg-rose-50 text-rose-700 border-rose-200'
                  : 'bg-neutral-100 text-neutral-500 border-neutral-200'
              }`}
            >
              <span
                className={`w-1.5 h-1.5 rounded-full ${
                  syncStatus === 'saved'
                    ? 'bg-emerald-500'
                    : syncStatus === 'saving'
                    ? 'bg-sky-500 animate-pulse'
                    : syncStatus === 'error'
                    ? 'bg-rose-500'
                    : 'bg-neutral-400'
                }`}
              />
              {syncStatus === 'saved'
                ? `Sincronizado${lastSavedTime ? ` · ${lastSavedTime}` : ''}`
                : syncStatus === 'saving'
                ? 'Sincronizando...'
                : syncStatus === 'error'
                ? 'Error al guardar'
                : 'Listo'}
            </div>

            <button
              onClick={handleCopyClientLink}
              title="Copiar enlace único de solo lectura para este cliente"
              className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl border border-neutral-200 bg-white text-xs font-semibold text-neutral-700 hover:bg-neutral-50"
            >
              <Link2 className="w-3.5 h-3.5 text-neutral-600" />
              <span className="hidden lg:inline">Enlace Cliente</span>
            </button>
            <button
              onClick={handleCopySummary}
              title="Copiar resumen ejecutivo para WhatsApp"
              className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl border border-neutral-200 bg-white text-xs font-semibold text-neutral-700 hover:bg-neutral-50"
            >
              <Copy className="w-3.5 h-3.5 text-neutral-600" />
              <span className="hidden lg:inline">Resumen</span>
            </button>
            {activeClient && (
              <a
                href={`https://wa.me/?text=${encodeURIComponent(
                  `¡Un gusto saludarte! Aquí están las métricas de ${platformData.periodCurrent} (vs. ${platformData.periodPrevious}) para ${activeClient.name} en ${platformCfg.label}.\n\nPuedes ver el reporte aquí: ${
                    window.location.origin + window.location.pathname
                  }?cliente=${encodeURIComponent(
                    (platformData.username || activeClient.name || activeClient.id)
                      .trim()
                      .toLowerCase()
                      .replace(/^@/, '')
                      .replace(/[^a-z0-9._-]+/g, '-')
                  )}&vista=solo`
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                title="Abrir WhatsApp para elegir contacto y enviar el enlace del reporte"
                className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl border border-emerald-200 bg-emerald-50 text-xs font-semibold text-emerald-800 hover:bg-emerald-100"
              >
                <MessageCircle className="w-3.5 h-3.5 text-emerald-700" />
                <span className="hidden lg:inline">WhatsApp</span>
              </a>
            )}
            <button
              onClick={handleLoadFromSheets}
              disabled={isSyncingSheets}
              title="Cargar datos desde Google Sheets"
              className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl border border-neutral-200 bg-white text-xs font-semibold text-neutral-700 hover:bg-neutral-50 disabled:opacity-60"
            >
              <CloudDownload className="w-3.5 h-3.5 text-sky-600" />
              <span className="hidden lg:inline">Cargar</span>
            </button>
            <button
              onClick={() => handleSaveToSheets(false)}
              disabled={isSyncingSheets}
              title="Guardar cambios en Google Sheets (Cmd+S / Ctrl+S)"
              className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl border border-emerald-200 bg-emerald-50 text-xs font-semibold text-emerald-800 hover:bg-emerald-100 disabled:opacity-60"
            >
              {isSyncingSheets ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin text-emerald-700" />
              ) : (
                <CloudUpload className="w-3.5 h-3.5 text-emerald-700" />
              )}
              <span className="hidden lg:inline">Guardar</span>
            </button>
            <button
              onClick={handleExportMasterCsv}
              className="hidden md:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-neutral-200 bg-white text-xs font-semibold text-neutral-700 hover:bg-neutral-50"
            >
              <FileSpreadsheet className="w-3.5 h-3.5 text-emerald-600" />
              <span>CSV Maestro</span>
            </button>
            <button
              onClick={handleExportVerticalPdf}
              disabled={isExportingPdf}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-neutral-900 text-white text-xs font-semibold hover:bg-neutral-800 disabled:opacity-60"
            >
              {isExportingPdf ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <Download className="w-3.5 h-3.5" />
              )}
              <span>{isExportingPdf ? 'Generando...' : 'Exportar PDF Vertical'}</span>
            </button>
          </div>
        </div>

        {/* Pestañas de plataforma: solo se muestran si hay más de 1 activa */}
        {enabledPlatformsList.length > 1 && (
          <div className="max-w-6xl mx-auto px-4 pb-2.5 flex items-center gap-2 overflow-x-auto">
            {enabledPlatformsList.map((plat) => {
              const isSelected = activePlatform === plat;
              return (
                <button
                  key={plat}
                  onClick={() => handleSelectPlatform(plat)}
                  className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-semibold border transition-all whitespace-nowrap ${
                    isSelected
                      ? 'text-white border-transparent shadow-sm'
                      : 'bg-white text-neutral-700 border-neutral-200 hover:bg-neutral-50'
                  }`}
                  style={
                    isSelected ? { backgroundColor: activeClient.theme.primary } : undefined
                  }
                >
                  <PlatformIcon platform={plat} className="w-3.5 h-3.5" />
                  <span>{PLATFORM_CONFIG[plat].label}</span>
                </button>
              );
            })}
          </div>
        )}
      </header>
      ) : (
        /* Barra minimalista solo para el cliente (?vista=solo) */
        <header className="no-print sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-neutral-200/80">
          <div className="max-w-[440px] mx-auto px-4 py-2.5 flex items-center justify-between gap-2">
            {enabledPlatformsList.length > 1 ? (
              <div className="flex items-center gap-1.5 overflow-x-auto">
                {enabledPlatformsList.map((plat) => {
                  const isSelected = activePlatform === plat;
                  return (
                    <button
                      key={plat}
                      onClick={() => handleSelectPlatform(plat)}
                      className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-semibold border transition-all whitespace-nowrap ${
                        isSelected
                          ? 'text-white border-transparent shadow-sm'
                          : 'bg-white text-neutral-700 border-neutral-200 hover:bg-neutral-50'
                      }`}
                      style={
                        isSelected ? { backgroundColor: activeClient.theme.primary } : undefined
                      }
                    >
                      <PlatformIcon platform={plat} className="w-3 h-3" />
                      <span>{PLATFORM_CONFIG[plat].label}</span>
                    </button>
                  );
                })}
              </div>
            ) : (
              <span className="text-xs font-bold text-neutral-800 truncate">
                {activeClient?.name || 'Reporte'}
              </span>
            )}
            <button
              onClick={handleExportVerticalPdf}
              disabled={isExportingPdf}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-neutral-900 text-white text-[11px] font-semibold hover:bg-neutral-800 disabled:opacity-60 shrink-0"
            >
              {isExportingPdf ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <Download className="w-3.5 h-3.5" />
              )}
              <span>{isExportingPdf ? 'Generando...' : 'PDF'}</span>
            </button>
          </div>
        </header>
      )}

      {/* Toast */}
      {toast && (
        <div className="no-print fixed bottom-5 left-1/2 -translate-x-1/2 z-50 bg-neutral-900 text-white px-4 py-2.5 rounded-full shadow-lg flex items-center gap-2 text-xs font-medium">
          <Check className="w-3.5 h-3.5 text-emerald-400" />
          <span>{toast}</span>
        </div>
      )}

      {/* Modal Nuevo Cliente */}
      {showNewClientModal && (
        <div className="no-print fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4">
          <form
            onSubmit={handleCreateClient}
            className="bg-white rounded-2xl max-w-md w-full p-5 shadow-xl border border-neutral-200 space-y-4"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-neutral-900">Agregar Nuevo Cliente</h3>
              <button
                type="button"
                onClick={() => setShowNewClientModal(false)}
                className="text-neutral-400 hover:text-neutral-700"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="space-y-3">
              <div>
                <label className="block text-[11px] font-semibold text-neutral-600 mb-1">
                  Nombre del Cliente
                </label>
                <input
                  type="text"
                  required
                  placeholder="Ej. Café del Bosque"
                  value={newClientForm.name}
                  onChange={(e) => setNewClientForm((p) => ({ ...p, name: e.target.value }))}
                  className="w-full px-3 py-2 border border-neutral-200 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-neutral-900"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-semibold text-neutral-600 mb-1">
                    @usuario
                  </label>
                  <input
                    type="text"
                    placeholder="@cafedelbosque"
                    value={newClientForm.username}
                    onChange={(e) =>
                      setNewClientForm((p) => ({ ...p, username: e.target.value }))
                    }
                    className="w-full px-3 py-2 border border-neutral-200 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-neutral-900"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-neutral-600 mb-1">
                    Plataforma inicial
                  </label>
                  <select
                    value={newClientForm.platform}
                    onChange={(e) =>
                      setNewClientForm((p) => ({ ...p, platform: e.target.value }))
                    }
                    className="w-full px-3 py-2 border border-neutral-200 rounded-xl text-xs bg-white focus:outline-none focus:ring-2 focus:ring-neutral-900"
                  >
                    <option value="instagram">Instagram</option>
                    <option value="tiktok">TikTok</option>
                    <option value="youtube">YouTube</option>
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-3 gap-2">
                {[
                  { key: 'primary', label: 'Primario' },
                  { key: 'secondary', label: 'Secundario' },
                  { key: 'background', label: 'Fondo' },
                ].map((col) => (
                  <div
                    key={col.key}
                    className="flex items-center gap-2 border border-neutral-200 rounded-xl p-2 bg-neutral-50/70"
                  >
                    <input
                      type="color"
                      value={newClientForm[col.key]}
                      onChange={(e) =>
                        setNewClientForm((p) => ({ ...p, [col.key]: e.target.value }))
                      }
                      className="w-6 h-6 rounded border-0 cursor-pointer bg-transparent shrink-0"
                    />
                    <span className="text-[10px] font-semibold text-neutral-700">
                      {col.label}
                    </span>
                  </div>
                ))}
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setShowNewClientModal(false)}
                className="px-3.5 py-2 rounded-xl text-xs font-semibold text-neutral-600 hover:bg-neutral-100"
              >
                Cancelar
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded-xl bg-neutral-900 text-white text-xs font-semibold hover:bg-neutral-800"
              >
                Crear Cliente
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Modal Confirmar Eliminar Cliente */}
      {showDeleteClientModal && activeClient && (
        <div className="no-print fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-sm w-full p-5 shadow-xl border border-neutral-200 space-y-4">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-rose-50 border border-rose-200 flex items-center justify-center shrink-0">
                  <Trash2 className="w-4 h-4 text-rose-600" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-neutral-900">
                    Eliminar cliente
                  </h3>
                  <p className="text-[11px] text-neutral-500">
                    Esta acción quitará el cliente de tu lista
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowDeleteClientModal(false)}
                className="text-neutral-400 hover:text-neutral-700"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <p className="text-xs text-neutral-600 leading-relaxed">
              ¿Estás seguro de que deseas eliminar a{' '}
              <strong className="text-neutral-900">{activeClient.name}</strong>? Se
              guardará el cambio automáticamente en tu Google Sheets.
            </p>
            <div className="flex justify-end gap-2 pt-1">
              <button
                type="button"
                onClick={() => setShowDeleteClientModal(false)}
                className="px-3.5 py-2 rounded-xl text-xs font-semibold text-neutral-600 hover:bg-neutral-100"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={handleDeleteClient}
                className="px-4 py-2 rounded-xl bg-rose-600 text-white text-xs font-semibold hover:bg-rose-700 transition-colors"
              >
                Sí, eliminar
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal Importar CSV Maestro */}
      {showImportModal && (
        <div className="no-print fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-5 shadow-xl border border-neutral-200">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-sm font-bold text-neutral-900 flex items-center gap-2">
                <FileSpreadsheet className="w-4 h-4 text-emerald-600" /> Importar CSV Maestro
              </h3>
              <button
                onClick={() => setShowImportModal(false)}
                className="text-neutral-400 hover:text-neutral-700"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <p className="text-xs text-neutral-500 mb-3">
              Pega el contenido CSV exportado desde Google Sheets (1 fila por cliente + plataforma).
            </p>
            <textarea
              rows={7}
              value={csvPasteText}
              onChange={(e) => setCsvPasteText(e.target.value)}
              placeholder="client_id,client_name,platform,enabled,username,..."
              className="w-full text-xs font-mono border border-neutral-200 rounded-xl p-3 focus:outline-none focus:ring-2 focus:ring-neutral-900"
            />
            <div className="flex justify-end gap-2 mt-4">
              <button
                onClick={() => setShowImportModal(false)}
                className="px-3.5 py-2 rounded-xl text-xs font-semibold text-neutral-600 hover:bg-neutral-100"
              >
                Cancelar
              </button>
              <button
                onClick={handleImportMasterCsv}
                className="px-4 py-2 rounded-xl bg-neutral-900 text-white text-xs font-semibold hover:bg-neutral-800"
              >
                Importar
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Contenido Principal */}
      <main className="max-w-6xl mx-auto px-4 py-6 print:p-0 print:max-w-none">
        {isInitialLoading ? (
          <div className="bg-white border border-neutral-200 rounded-3xl p-10 text-center max-w-md mx-auto mt-12 shadow-sm space-y-3">
            <Loader2 className="w-7 h-7 animate-spin text-neutral-700 mx-auto" />
            <h2 className="text-sm font-bold text-neutral-900">
              Cargando última versión desde Google Sheets...
            </h2>
            <p className="text-xs text-neutral-500">
              Sincronizando tus clientes y métricas actualizadas.
            </p>
          </div>
        ) : !activeClient ? (
          <div className="bg-white border border-neutral-200 rounded-3xl p-10 text-center max-w-md mx-auto mt-12 shadow-sm space-y-4">
            <div className="w-12 h-12 rounded-2xl bg-neutral-100 border border-neutral-200 flex items-center justify-center mx-auto">
              <Building2 className="w-6 h-6 text-neutral-600" />
            </div>
            <div>
              <h2 className="text-base font-bold text-neutral-900">
                Aún no tienes clientes agregados
              </h2>
              <p className="text-xs text-neutral-500 mt-1">
                Agrega tu primer cliente manualmente o carga tus datos guardados desde Google Sheets.
              </p>
            </div>
            <div className="flex flex-wrap items-center justify-center gap-2 pt-1">
              <button
                onClick={() => setShowNewClientModal(true)}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-neutral-900 text-white text-xs font-semibold hover:bg-neutral-800 transition-colors"
              >
                <Plus className="w-3.5 h-3.5" />
                Crear primer cliente
              </button>
              <button
                onClick={handleLoadFromSheets}
                disabled={isSyncingSheets}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-neutral-200 bg-white text-xs font-semibold text-neutral-700 hover:bg-neutral-50 disabled:opacity-60"
              >
                <CloudDownload className="w-3.5 h-3.5 text-sky-600" />
                Cargar desde Sheets
              </button>
            </div>
          </div>
        ) : mode === 'editor' ? (
          /* ================= MODO EDITOR / SHEETS ================= */
          <div className="no-print space-y-5">
            {/* Sincronización en la nube con Google Sheets */}
            <section className="bg-white border border-neutral-200 rounded-2xl p-5 shadow-sm space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-xl bg-emerald-50 border border-emerald-200/70 flex items-center justify-center shrink-0">
                    <Cloud className="w-4 h-4 text-emerald-700" />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-neutral-900">
                      Sincronización con Google Sheets (Drive)
                    </h3>
                    <p className="text-xs text-neutral-500">
                      Pega la URL de tu Web App de Apps Script (termina en <code className="text-[11px] bg-neutral-100 px-1 rounded">/exec</code>) para guardar y cargar todos tus clientes en 1 clic.
                    </p>
                  </div>
                </div>
              </div>
              <div className="flex flex-col sm:flex-row gap-2.5">
                <input
                  type="url"
                  value={sheetsWebhookUrl}
                  onChange={(e) => setSheetsWebhookUrl(e.target.value)}
                  placeholder="https://script.google.com/macros/s/AKfycb.../exec"
                  className="flex-1 px-3 py-2 border border-neutral-200 rounded-xl text-xs font-mono focus:outline-none focus:ring-2 focus:ring-neutral-900"
                />
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={handleLoadFromSheets}
                    disabled={isSyncingSheets}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-neutral-200 bg-white text-xs font-semibold text-neutral-700 hover:bg-neutral-50 disabled:opacity-60"
                  >
                    <CloudDownload className="w-3.5 h-3.5 text-sky-600" />
                    Cargar desde Sheets
                  </button>
                  <button
                    type="button"
                    onClick={() => handleSaveToSheets(false)}
                    disabled={isSyncingSheets}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-600 text-white text-xs font-semibold hover:bg-emerald-700 disabled:opacity-60"
                  >
                    {isSyncingSheets ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <CloudUpload className="w-3.5 h-3.5" />
                    )}
                    Guardar en Sheets
                  </button>
                </div>
              </div>
            </section>

            {/* Control de plataformas activas/visibles por cliente */}
            <section className="bg-white border border-neutral-200 rounded-2xl p-5 shadow-sm">
              <h3 className="text-sm font-bold text-neutral-900 mb-1">
                Plataformas activas para {activeClient.name}
              </h3>
              <p className="text-xs text-neutral-500 mb-3">
                Solo las plataformas encendidas aparecerán en la Vista Cliente y en el PDF vertical.
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {['instagram', 'tiktok', 'youtube'].map((plat) => {
                  const isOn = Boolean(activeClient.enabledPlatforms?.[plat]);
                  return (
                    <div
                      key={plat}
                      className={`flex items-center justify-between p-3 rounded-xl border transition-colors ${
                        isOn
                          ? 'bg-neutral-50 border-neutral-300'
                          : 'bg-white border-neutral-200 opacity-70'
                      }`}
                    >
                      <div className="flex items-center gap-2">
                        <PlatformIcon platform={plat} className="w-4 h-4 text-neutral-800" />
                        <span className="text-xs font-bold text-neutral-900">
                          {PLATFORM_CONFIG[plat].label}
                        </span>
                      </div>
                      <button
                        type="button"
                        role="switch"
                        aria-checked={isOn}
                        onClick={() => togglePlatformEnabled(plat)}
                        className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full p-0.5 transition-colors duration-200 ease-in-out focus:outline-none ${
                          isOn ? '' : 'bg-gray-300'
                        }`}
                        style={
                          isOn ? { backgroundColor: activeClient.theme.primary } : undefined
                        }
                      >
                        <span
                          className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow-sm ring-0 transition-transform duration-200 ease-in-out ${
                            isOn ? 'translate-x-5' : 'translate-x-0'
                          }`}
                        />
                      </button>
                    </div>
                  );
                })}
              </div>
            </section>

            {/* Datos generales + Foto + Colores del cliente */}
            <section className="bg-white border border-neutral-200 rounded-2xl p-5 shadow-sm space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-neutral-100">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold text-neutral-800">
                    Período y configuración de {activeClient.name}
                  </span>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  {Array.isArray(platformData.history) && platformData.history.length > 0 && (
                    <div className="relative inline-flex items-center">
                      <History className="w-3.5 h-3.5 text-neutral-400 absolute left-2.5 pointer-events-none" />
                      <select
                        defaultValue=""
                        onChange={(e) => {
                          const found = platformData.history.find((h) => h.id === e.target.value);
                          if (found) handleRestoreHistoryItem(found);
                          e.target.value = '';
                        }}
                        className="appearance-none bg-neutral-50 border border-neutral-200 rounded-xl pl-7 pr-6 py-1.5 text-[11px] font-semibold text-neutral-700 cursor-pointer"
                      >
                        <option value="" disabled>
                          Histórico ({platformData.history.length})
                        </option>
                        {platformData.history.map((h) => (
                          <option key={h.id} value={h.id}>
                            {h.period}
                          </option>
                        ))}
                      </select>
                    </div>
                  )}
                  <button
                    type="button"
                    onClick={handleCloseMonth}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-neutral-900 text-white text-[11px] font-semibold hover:bg-neutral-800 transition-colors"
                  >
                    <FastForward className="w-3.5 h-3.5" />
                    Cerrar mes / Nuevo mes
                  </button>
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                <div>
                  <label className="block text-[11px] font-semibold text-neutral-500 mb-1">
                    Nombre del Cliente
                  </label>
                  <input
                    type="text"
                    value={activeClient.name}
                    onChange={(e) =>
                      updateActiveClient((c) => ({ ...c, name: e.target.value }))
                    }
                    className="w-full px-3 py-2 rounded-xl border border-neutral-200 text-xs font-semibold"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-neutral-500 mb-1">
                    Usuario ({platformCfg.label})
                  </label>
                  <input
                    type="text"
                    value={platformData.username}
                    onChange={(e) =>
                      updatePlatformData((p) => ({ ...p, username: e.target.value }))
                    }
                    className="w-full px-3 py-2 rounded-xl border border-neutral-200 text-xs"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-neutral-500 mb-1">
                    Mes Actual
                  </label>
                  <input
                    type="text"
                    value={platformData.periodCurrent}
                    onChange={(e) =>
                      updatePlatformData((p) => ({ ...p, periodCurrent: e.target.value }))
                    }
                    className="w-full px-3 py-2 rounded-xl border border-neutral-200 text-xs"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-neutral-500 mb-1">
                    Mes Anterior
                  </label>
                  <input
                    type="text"
                    value={platformData.periodPrevious}
                    onChange={(e) =>
                      updatePlatformData((p) => ({ ...p, periodPrevious: e.target.value }))
                    }
                    className="w-full px-3 py-2 rounded-xl border border-neutral-200 text-xs"
                  />
                </div>
              </div>

              <div className="pt-4 border-t border-neutral-100 grid grid-cols-1 lg:grid-cols-2 gap-5">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-full border border-neutral-200 bg-neutral-100 overflow-hidden flex items-center justify-center shrink-0">
                    {activeClient.profileImageUrl ? (
                      <img
                        src={activeClient.profileImageUrl}
                        alt={activeClient.name}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <span className="text-xs font-bold text-neutral-500">
                        {activeClient.name.slice(0, 2).toUpperCase()}
                      </span>
                    )}
                  </div>
                  <div className="flex-1 space-y-2">
                    <input
                      type="url"
                      placeholder="URL de foto de perfil o sube un archivo..."
                      value={
                        activeClient.profileImageUrl.startsWith('data:')
                          ? ''
                          : activeClient.profileImageUrl
                      }
                      onChange={(e) =>
                        updateActiveClient((c) => ({ ...c, profileImageUrl: e.target.value }))
                      }
                      className="w-full px-3 py-1.5 rounded-xl border border-neutral-200 text-xs"
                    />
                    <div className="flex items-center gap-2">
                      <label className="cursor-pointer inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-neutral-900 text-white text-[11px] font-semibold">
                        <ImageIcon className="w-3 h-3" /> Subir foto
                        <input
                          type="file"
                          accept="image/*"
                          onChange={(e) =>
                            handleImageUpload(e, (res) => {
                              updateActiveClient((c) => ({ ...c, profileImageUrl: res }));
                              showToast('Foto de perfil cargada');
                            })
                          }
                          className="hidden"
                        />
                      </label>
                      {activeClient.profileImageUrl && (
                        <button
                          onClick={() =>
                            updateActiveClient((c) => ({ ...c, profileImageUrl: '' }))
                          }
                          className="text-[11px] text-neutral-500 hover:text-rose-600"
                        >
                          Quitar
                        </button>
                      )}
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-2.5">
                  {[
                    { key: 'primary', label: 'Primario' },
                    { key: 'secondary', label: 'Secundario' },
                    { key: 'background', label: 'Fondo' },
                  ].map((col) => (
                    <div
                      key={col.key}
                      className="flex items-center gap-2 border border-neutral-200 rounded-xl p-2 bg-neutral-50/70"
                    >
                      <input
                        type="color"
                        value={activeClient.theme[col.key]}
                        onChange={(e) =>
                          updateActiveClient((c) => ({
                            ...c,
                            theme: { ...c.theme, [col.key]: e.target.value },
                          }))
                        }
                        className="w-7 h-7 rounded border-0 cursor-pointer bg-transparent shrink-0"
                      />
                      <div className="min-w-0">
                        <p className="text-[10px] font-semibold text-neutral-700 leading-tight">
                          {col.label}
                        </p>
                        <p className="text-[9px] text-neutral-400 font-mono uppercase truncate">
                          {activeClient.theme[col.key]}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </section>

            {/* Métricas de la plataforma */}
            <section className="bg-white border border-neutral-200 rounded-2xl p-5 shadow-sm">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-sm font-bold text-neutral-900 flex items-center gap-2">
                  <PlatformIcon platform={activePlatform} className="w-4 h-4" />
                  Métricas de {platformCfg.label} (Mes Actual vs. Mes Anterior)
                </h3>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {platformCfg.metrics.map((m) => {
                  const raw = platformData.metrics[m.key] || { current: 0, previous: 0 };
                  const valCurrent =
                    m.isAuto && computedEngagement ? computedEngagement.current : raw.current;
                  const valPrevious =
                    m.isAuto && computedEngagement ? computedEngagement.previous : raw.previous;
                  const delta = calcDelta(valCurrent, valPrevious);

                  return (
                    <div
                      key={m.key}
                      className="border border-neutral-200 rounded-xl p-3 bg-neutral-50/50 space-y-2"
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-neutral-800">
                          {m.label}{' '}
                          {m.isAuto && (
                            <span className="text-[10px] font-normal text-neutral-400">
                              (auto %)
                            </span>
                          )}
                        </span>
                        <span
                          className={`text-[10px] font-bold px-1.5 py-0.5 rounded-md ${
                            delta.isPositive
                              ? 'bg-emerald-50 text-emerald-700'
                              : 'bg-rose-50 text-rose-700'
                          }`}
                        >
                          {delta.isPositive ? '+' : ''}
                          {delta.pct}%
                        </span>
                      </div>
                      <div className="grid grid-cols-2 gap-2">
                        <div>
                          <label className="block text-[10px] text-neutral-500 mb-0.5">
                            Actual
                          </label>
                          <input
                            type="number"
                            step={m.isPercent ? '0.01' : '1'}
                            value={valCurrent}
                            onChange={(e) =>
                              updateMetricValue(m.key, 'current', e.target.value)
                            }
                            className="w-full px-2 py-1 bg-white border border-neutral-200 rounded-lg text-xs font-semibold"
                          />
                        </div>
                        <div>
                          <label className="block text-[10px] text-neutral-500 mb-0.5">
                            Anterior
                          </label>
                          <input
                            type="number"
                            step={m.isPercent ? '0.01' : '1'}
                            value={valPrevious}
                            onChange={(e) =>
                              updateMetricValue(m.key, 'previous', e.target.value)
                            }
                            className="w-full px-2 py-1 bg-white border border-neutral-200 rounded-lg text-xs"
                          />
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Formato ganador y Top horarios */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mt-4 pt-4 border-t border-neutral-100">
                <div>
                  <label className="block text-[11px] font-semibold text-neutral-600 mb-1">
                    Formato ganador
                  </label>
                  <input
                    type="text"
                    value={platformData.winningFormat}
                    onChange={(e) =>
                      updatePlatformData((p) => ({ ...p, winningFormat: e.target.value }))
                    }
                    className="w-full px-3 py-1.5 rounded-xl border border-neutral-200 text-xs font-semibold mb-1.5"
                  />
                  <input
                    type="text"
                    placeholder="Nota breve (ej. 3.1x más alcance...)"
                    value={platformData.winningFormatNote}
                    onChange={(e) =>
                      updatePlatformData((p) => ({ ...p, winningFormatNote: e.target.value }))
                    }
                    className="w-full px-3 py-1.5 rounded-xl border border-neutral-200 text-xs"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-neutral-600 mb-1">
                    Top horarios
                  </label>
                  <input
                    type="text"
                    placeholder="Ej. Mar y Jue · 6:00 PM – 8:30 PM"
                    value={platformData.bestTimesNote}
                    onChange={(e) =>
                      updatePlatformData((p) => ({ ...p, bestTimesNote: e.target.value }))
                    }
                    className="w-full px-3 py-1.5 rounded-xl border border-neutral-200 text-xs"
                  />
                </div>
              </div>
            </section>

            {/* Bloques exclusivos de Instagram: Visión General del Contenido + Origen de las Vistas */}
            {activePlatform === 'instagram' && (
              <section className="grid grid-cols-1 lg:grid-cols-2 gap-5">
                {/* Visión general del contenido */}
                <div className="bg-white border border-neutral-200 rounded-2xl p-5 shadow-sm space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="text-sm font-bold text-neutral-900 flex items-center gap-2">
                        <BarChart3 className="w-4 h-4" /> Visión general del contenido
                      </h3>
                      <p className="text-xs text-neutral-500">
                        Total calculado automáticamente según el desglose mensual.
                      </p>
                    </div>
                    <span
                      className="text-xs font-extrabold px-3 py-1 rounded-full text-white"
                      style={{ backgroundColor: activeClient.theme.primary }}
                    >
                      Total: {totalPublications}
                    </span>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    {[
                      ['singles', 'Singles'],
                      ['reels', 'Reels'],
                      ['carousels', 'Carruseles'],
                      ['stories', 'Historias'],
                    ].map(([field, label]) => (
                      <div key={field} className="bg-neutral-50 border border-neutral-200 rounded-xl p-2.5">
                        <label className="block text-[10px] font-semibold text-neutral-500 mb-1">
                          {label}
                        </label>
                        <input
                          type="number"
                          min="0"
                          value={contentOverview[field]}
                          onChange={(e) => updateContentOverview(field, e.target.value)}
                          className="w-full px-2 py-1 bg-white border border-neutral-200 rounded-lg text-xs font-bold"
                        />
                      </div>
                    ))}
                  </div>
                </div>

                {/* Origen de las vistas */}
                <div className="bg-white border border-neutral-200 rounded-2xl p-5 shadow-sm space-y-4">
                  <div>
                    <h3 className="text-sm font-bold text-neutral-900 flex items-center gap-2">
                      <PieChart className="w-4 h-4" /> Origen de las vistas
                    </h3>
                    <p className="text-xs text-neutral-500">
                      Al editar un porcentaje, el otro se ajusta automáticamente para sumar 100%.
                    </p>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div className="bg-neutral-50 border border-neutral-200 rounded-xl p-3">
                      <label className="block text-[11px] font-semibold text-neutral-600 mb-1">
                        % Seguidores
                      </label>
                      <input
                        type="number"
                        min="0"
                        max="100"
                        value={audienceBreakdown.followersPct}
                        onChange={(e) => updateAudiencePct('followersPct', e.target.value)}
                        className="w-full px-2.5 py-1.5 bg-white border border-neutral-200 rounded-lg text-xs font-bold"
                      />
                    </div>
                    <div className="bg-neutral-50 border border-neutral-200 rounded-xl p-3">
                      <label className="block text-[11px] font-semibold text-neutral-600 mb-1">
                        % No seguidores
                      </label>
                      <input
                        type="number"
                        min="0"
                        max="100"
                        value={audienceBreakdown.nonFollowersPct}
                        onChange={(e) => updateAudiencePct('nonFollowersPct', e.target.value)}
                        className="w-full px-2.5 py-1.5 bg-white border border-neutral-200 rounded-lg text-xs font-bold"
                      />
                    </div>
                  </div>

                  {/* Vista rápida de la barra dividida */}
                  <div className="w-full h-3.5 rounded-full overflow-hidden flex bg-neutral-100">
                    <div
                      className="h-full transition-all"
                      style={{
                        width: `${audienceBreakdown.followersPct}%`,
                        backgroundColor: activeClient.theme.primary,
                      }}
                    />
                    <div
                      className="h-full transition-all"
                      style={{
                        width: `${audienceBreakdown.nonFollowersPct}%`,
                        backgroundColor: activeClient.theme.secondary,
                      }}
                    />
                  </div>
                </div>
              </section>
            )}

            {/* Objetivos Planteados (para cualquier cliente / plataforma) */}
            <section className="bg-white border border-neutral-200 rounded-2xl p-5 shadow-sm">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h3 className="text-sm font-bold text-neutral-900 flex items-center gap-2">
                    <Target className="w-4 h-4" /> Objetivos planteados
                  </h3>
                  <p className="text-xs text-neutral-500">
                    Define la meta, lo alcanzado y tu análisis breve. La barra de porcentaje se calcula sola.
                  </p>
                </div>
                <button
                  onClick={addGoal}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-neutral-900 text-white text-xs font-semibold"
                >
                  <Plus className="w-3.5 h-3.5" /> Agregar objetivo
                </button>
              </div>

              {goals.length === 0 ? (
                <p className="text-xs text-neutral-400 italic py-4 text-center border border-dashed border-neutral-200 rounded-xl">
                  Aún no hay objetivos para esta plataforma. Haz clic en &quot;Agregar objetivo&quot;.
                </p>
              ) : (
                <div className="space-y-4">
                  {goals.map((g, idx) => {
                    const target = Number(g.target) || 0;
                    const achieved = Number(g.achieved) || 0;
                    const pct = target > 0 ? Number(((achieved / target) * 100).toFixed(1)) : 0;
                    const barWidth = Math.min(Math.max(pct, 0), 100);

                    return (
                      <div
                        key={g.id}
                        className="border border-neutral-200 rounded-2xl p-4 bg-neutral-50/40 space-y-3"
                      >
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-bold text-neutral-900">
                            Objetivo #{idx + 1} ·{' '}
                            <span style={{ color: activeClient.theme.primary }}>{pct}%</span>
                          </span>
                          <button
                            onClick={() => removeGoal(g.id)}
                            className="text-neutral-400 hover:text-rose-600"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                          <div className="sm:col-span-2">
                            <label className="block text-[10px] text-neutral-500 mb-0.5">
                              Título del objetivo
                            </label>
                            <input
                              type="text"
                              value={g.title}
                              onChange={(e) => updateGoal(g.id, 'title', e.target.value)}
                              className="w-full px-3 py-1.5 bg-white border border-neutral-200 rounded-lg text-xs font-semibold"
                            />
                          </div>
                          <div>
                            <label className="block text-[10px] text-neutral-500 mb-0.5">
                              Meta
                            </label>
                            <input
                              type="number"
                              value={g.target}
                              onChange={(e) =>
                                updateGoal(g.id, 'target', Number(e.target.value) || 0)
                              }
                              className="w-full px-3 py-1.5 bg-white border border-neutral-200 rounded-lg text-xs"
                            />
                          </div>
                          <div>
                            <label className="block text-[10px] text-neutral-500 mb-0.5">
                              Alcanzado
                            </label>
                            <input
                              type="number"
                              value={g.achieved}
                              onChange={(e) =>
                                updateGoal(g.id, 'achieved', Number(e.target.value) || 0)
                              }
                              className="w-full px-3 py-1.5 bg-white border border-neutral-200 rounded-lg text-xs font-bold"
                            />
                          </div>
                        </div>

                        <div className="w-full h-2.5 bg-neutral-200 rounded-full overflow-hidden">
                          <div
                            className="h-full rounded-full transition-all"
                            style={{
                              width: `${barWidth}%`,
                              backgroundColor:
                                pct >= 100
                                  ? '#10b981'
                                  : activeClient.theme.primary,
                            }}
                          />
                        </div>

                        <textarea
                          rows={2}
                          placeholder="Análisis breve de lo obtenido..."
                          value={g.analysis}
                          onChange={(e) => updateGoal(g.id, 'analysis', e.target.value)}
                          className="w-full px-3 py-2 bg-white border border-neutral-200 rounded-lg text-xs"
                        />
                      </div>
                    );
                  })}
                </div>
              )}
            </section>

            {/* Posts Destacados */}
            <section className="bg-white border border-neutral-200 rounded-2xl p-5 shadow-sm">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h3 className="text-sm font-bold text-neutral-900">
                    Publicaciones Destacadas (máx. 4)
                  </h3>
                  <p className="text-xs text-neutral-500">
                    Pega el enlace, sus métricas y el motivo por el que destacas el post.
                  </p>
                </div>
                <button
                  onClick={addPost}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-neutral-900 text-white text-xs font-semibold"
                >
                  <Plus className="w-3.5 h-3.5" /> Agregar post
                </button>
              </div>
              <div className="space-y-4">
                {platformData.postsCurrent.map((post, idx) => (
                  <div
                    key={post.id}
                    className="border border-neutral-200 rounded-2xl p-4 bg-neutral-50/40 space-y-3"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-neutral-900">
                        Post #{idx + 1}
                      </span>
                      <button
                        onClick={() => removePost(post.id)}
                        className="text-neutral-400 hover:text-rose-600"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <input
                        type="url"
                        placeholder="URL de la publicación..."
                        value={post.url}
                        onChange={(e) => updatePost(post.id, 'url', e.target.value)}
                        className="sm:col-span-2 px-3 py-1.5 bg-white border border-neutral-200 rounded-lg text-xs"
                      />
                      <input
                        type="text"
                        placeholder="Etiqueta (ej. Top Alcance)"
                        value={post.tag}
                        onChange={(e) => updatePost(post.id, 'tag', e.target.value)}
                        className="px-3 py-1.5 bg-white border border-neutral-200 rounded-lg text-xs"
                      />
                    </div>
                    <input
                      type="text"
                      placeholder="Título corto de la publicación"
                      value={post.title}
                      onChange={(e) => updatePost(post.id, 'title', e.target.value)}
                      className="w-full px-3 py-1.5 bg-white border border-neutral-200 rounded-lg text-xs"
                    />
                    {/* Portada de la publicación (para que se vea en el PDF sin iframe) */}
                    <div className="flex flex-col sm:flex-row sm:items-center gap-2 pt-1">
                      <input
                        type="url"
                        placeholder="URL de imagen de portada (opcional)..."
                        value={
                          post.coverImageUrl && !post.coverImageUrl.startsWith('data:')
                            ? post.coverImageUrl
                            : ''
                        }
                        onChange={(e) => updatePost(post.id, 'coverImageUrl', e.target.value)}
                        className="flex-1 px-3 py-1.5 bg-white border border-neutral-200 rounded-lg text-xs"
                      />
                      <div className="flex items-center gap-2 shrink-0">
                        <label className="cursor-pointer inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-neutral-900 text-white text-[11px] font-semibold hover:bg-neutral-800">
                          <ImageIcon className="w-3.5 h-3.5" />
                          {post.coverImageUrl ? 'Cambiar portada' : 'Subir portada'}
                          <input
                            type="file"
                            accept="image/*"
                            onChange={(e) =>
                              handleImageUpload(e, (res) => {
                                updatePost(post.id, 'coverImageUrl', res);
                                showToast('Portada cargada');
                              })
                            }
                            className="hidden"
                          />
                        </label>
                        {post.coverImageUrl && (
                          <button
                            type="button"
                            onClick={() => updatePost(post.id, 'coverImageUrl', '')}
                            className="text-[11px] text-neutral-500 hover:text-rose-600"
                          >
                            Quitar
                          </button>
                        )}
                      </div>
                    </div>
                    <div className="grid grid-cols-2 sm:grid-cols-6 gap-2">
                      {[
                        ['views', 'Vistas'],
                        ['likes', 'Likes'],
                        ['comments', 'Comentarios'],
                        ['shares', 'Compartidos'],
                        ['saves', 'Guardados'],
                        ['reposts', 'Reposteos'],
                      ].map(([field, label]) => (
                        <div key={field}>
                          <label className="block text-[10px] text-neutral-500 mb-0.5">
                            {label}
                          </label>
                          <input
                            type="number"
                            value={post[field]}
                            onChange={(e) =>
                              updatePost(post.id, field, Number(e.target.value) || 0)
                            }
                            className="w-full px-2 py-1 bg-white border border-neutral-200 rounded-lg text-xs font-semibold"
                          />
                        </div>
                      ))}
                    </div>
                    <textarea
                      rows={2}
                      placeholder="¿Por qué destacamos este post?"
                      value={post.reason}
                      onChange={(e) => updatePost(post.id, 'reason', e.target.value)}
                      className="w-full px-3 py-2 bg-white border border-neutral-200 rounded-lg text-xs"
                    />
                  </div>
                ))}
              </div>
            </section>

            {/* Análisis personal + Plan del siguiente mes + Glosario */}
            <section className="bg-white border border-neutral-200 rounded-2xl p-5 shadow-sm space-y-4">
              <div>
                <h3 className="text-sm font-bold text-neutral-900 mb-2">
                  Análisis personal del estratega
                </h3>
                <textarea
                  rows={5}
                  value={platformData.strategistAnalysis}
                  onChange={(e) =>
                    updatePlatformData((p) => ({
                      ...p,
                      strategistAnalysis: e.target.value,
                    }))
                  }
                  className="w-full px-3.5 py-2.5 border border-neutral-200 rounded-xl text-xs leading-relaxed"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                <div>
                  <label className="block text-[11px] font-semibold text-emerald-700 mb-1">
                    Qué repetir
                  </label>
                  <textarea
                    rows={2}
                    value={platformData.nextSteps.repeat}
                    onChange={(e) =>
                      updatePlatformData((p) => ({
                        ...p,
                        nextSteps: { ...p.nextSteps, repeat: e.target.value },
                      }))
                    }
                    className="w-full px-3 py-2 rounded-xl border border-neutral-200 text-xs"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-amber-700 mb-1">
                    Qué pausar
                  </label>
                  <textarea
                    rows={2}
                    value={platformData.nextSteps.pause}
                    onChange={(e) =>
                      updatePlatformData((p) => ({
                        ...p,
                        nextSteps: { ...p.nextSteps, pause: e.target.value },
                      }))
                    }
                    className="w-full px-3 py-2 rounded-xl border border-neutral-200 text-xs"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-sky-700 mb-1">
                    Qué probar
                  </label>
                  <textarea
                    rows={2}
                    value={platformData.nextSteps.test}
                    onChange={(e) =>
                      updatePlatformData((p) => ({
                        ...p,
                        nextSteps: { ...p.nextSteps, test: e.target.value },
                      }))
                    }
                    className="w-full px-3 py-2 rounded-xl border border-neutral-200 text-xs"
                  />
                </div>
              </div>

              <div className="pt-3 border-t border-neutral-100 flex items-center justify-between">
                <span className="text-xs font-bold text-neutral-800 flex items-center gap-1.5">
                  <BookOpen className="w-4 h-4" /> Mostrar Glosario mini al cliente
                </span>
                <button
                  type="button"
                  role="switch"
                  aria-checked={Boolean(activeClient.showGlossary)}
                  onClick={() =>
                    updateActiveClient((c) => ({ ...c, showGlossary: !c.showGlossary }))
                  }
                  className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full p-0.5 transition-colors duration-200 ease-in-out focus:outline-none ${
                    activeClient.showGlossary ? '' : 'bg-gray-300'
                  }`}
                  style={
                    activeClient.showGlossary
                      ? { backgroundColor: activeClient.theme.primary }
                      : undefined
                  }
                >
                  <span
                    className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow-sm ring-0 transition-transform duration-200 ease-in-out ${
                      activeClient.showGlossary ? 'translate-x-5' : 'translate-x-0'
                    }`}
                  />
                </button>
              </div>
            </section>
          </div>
        ) : (
          /* ================= MODO VISTA CLIENTE (MÓVIL VERTICAL) ================= */
          <div className="flex flex-col items-center">
            <div
              ref={reportRef}
              className="print-report w-full max-w-[440px] rounded-[28px] shadow-xl border border-neutral-200/80 overflow-hidden"
              style={{ backgroundColor: activeClient.theme.background }}
            >
              {/* Banner superior de ancho completo de Estudio Soko */}
              <div
                className="w-full py-3.5 px-5 flex items-center justify-center border-b border-white/10"
                style={{ backgroundColor: activeClient.theme.primary }}
              >
                {sokoLogoWhite ? (
                  <img
                    src={sokoLogoWhite}
                    alt="Soko"
                    className={`h-6 w-auto object-contain ${
                      invertWhiteLogo ? 'brightness-0 invert' : ''
                    }`}
                  />
                ) : (
                  <SokoLogoWhite className="h-6 w-auto" />
                )}
              </div>

              {/* Cabecera del Cliente */}
              <div
                className="text-white px-5 pt-5 pb-6"
                style={{ backgroundColor: activeClient.theme.primary }}
              >
                <div className="flex items-center justify-between mb-4">
                  <span className="inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-white/85 bg-white/10 px-2.5 py-1 rounded-full">
                    <PlatformIcon platform={activePlatform} className="w-3 h-3" />
                    {platformCfg.label}
                  </span>
                  <span className="inline-flex items-center gap-1 text-[10px] font-semibold bg-white/10 px-2.5 py-1 rounded-full text-white/90">
                    <Calendar className="w-3 h-3" /> {platformData.periodCurrent}
                  </span>
                </div>

                <div className="flex items-center gap-3.5">
                  <div className="w-12 h-12 rounded-full bg-white/15 border border-white/25 flex items-center justify-center font-bold text-base shrink-0 overflow-hidden">
                    {activeClient.profileImageUrl ? (
                      <img
                        src={activeClient.profileImageUrl}
                        alt={activeClient.name}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      activeClient.name.slice(0, 2).toUpperCase()
                    )}
                  </div>
                  <div>
                    <h2 className="text-xl font-bold tracking-tight leading-tight">
                      {activeClient.name}
                    </h2>
                    <p className="text-xs text-white/75 mt-0.5">{platformData.username}</p>
                  </div>
                </div>
              </div>

              {/* Cuerpo del reporte */}
              <div className="p-4 space-y-5">
                {/* KPIs de la plataforma */}
                <section>
                  <div className="flex items-center justify-between mb-3 px-1">
                    <h3 className="text-xs font-bold uppercase tracking-wider text-neutral-500">
                      Métricas · {platformCfg.label}
                    </h3>
                    <span className="text-[10px] text-neutral-400">
                      vs. {platformData.periodPrevious}
                    </span>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    {platformCfg.metrics.map((m) => {
                      const raw = platformData.metrics[m.key] || { current: 0, previous: 0 };
                      const currVal =
                        m.isAuto && computedEngagement
                          ? computedEngagement.current
                          : raw.current;
                      const prevVal =
                        m.isAuto && computedEngagement
                          ? computedEngagement.previous
                          : raw.previous;
                      const delta = calcDelta(currVal, prevVal);
                      return (
                        <div
                          key={m.key}
                          className="bg-white border border-neutral-200/80 rounded-2xl p-3.5 shadow-sm break-inside-avoid"
                        >
                          <div className="flex items-center justify-between mb-2">
                            <div className="w-7 h-7 rounded-lg bg-neutral-100 flex items-center justify-center">
                              <MetricIcon name={m.icon} className="w-3.5 h-3.5 text-neutral-700" />
                            </div>
                            <span
                              className={`inline-flex items-center justify-center gap-1 text-[11px] font-bold px-2.5 py-1 rounded-full leading-none whitespace-nowrap ${
                                delta.isPositive
                                  ? 'bg-emerald-50 text-emerald-700'
                                  : 'bg-rose-50 text-rose-700'
                              }`}
                            >
                              {delta.isPositive ? (
                                <TrendingUp className="w-3 h-3 shrink-0" />
                              ) : (
                                <TrendingDown className="w-3 h-3 shrink-0" />
                              )}
                              <span>
                                {delta.isPositive ? '+' : ''}
                                {delta.pct}%
                              </span>
                            </span>
                          </div>
                          <p className="text-lg font-extrabold text-neutral-900 tracking-tight leading-none">
                            {m.isPercent ? `${currVal}%` : formatNumber(currVal)}
                          </p>
                          <p className="text-[11px] font-medium text-neutral-500 mt-1">
                            {m.label}
                          </p>
                          <p className="text-[10px] text-neutral-400 mt-0.5">
                            Antes: {m.isPercent ? `${prevVal}%` : formatNumber(prevVal)}
                          </p>
                        </div>
                      );
                    })}
                  </div>
                </section>

                {/* Bloques exclusivos de Instagram: Visión general del contenido + Origen de las vistas */}
                {activePlatform === 'instagram' && (
                  <>
                    <section className="bg-white border border-neutral-200/80 rounded-2xl p-4 shadow-sm space-y-3 break-inside-avoid">
                      <div className="flex items-center justify-between">
                        <div>
                          <h3 className="text-xs font-bold text-neutral-900">
                            Visión general del contenido
                          </h3>
                          <p className="text-[10px] text-neutral-500">
                            Distribución de piezas publicadas en el mes
                          </p>
                        </div>
                        <span
                          className="text-xs font-extrabold px-2.5 py-1 rounded-full text-white"
                          style={{ backgroundColor: activeClient.theme.primary }}
                        >
                          {totalPublications} total
                        </span>
                      </div>

                      <div className="space-y-2.5">
                        {[
                          { label: 'Singles', count: contentOverview.singles },
                          { label: 'Reels', count: contentOverview.reels },
                          { label: 'Carruseles', count: contentOverview.carousels },
                          { label: 'Historias', count: contentOverview.stories },
                        ].map((item) => {
                          const pct =
                            totalPublications > 0
                              ? Math.round((item.count / totalPublications) * 100)
                              : 0;
                          return (
                            <div key={item.label} className="space-y-1">
                              <div className="flex items-center justify-between text-[11px]">
                                <span className="font-semibold text-neutral-800">
                                  {item.label}
                                </span>
                                <span className="text-neutral-500">
                                  <strong className="text-neutral-900">{item.count}</strong> ({pct}%)
                                </span>
                              </div>
                              <div className="w-full h-2 bg-neutral-100 rounded-full overflow-hidden">
                                <div
                                  className="h-full rounded-full transition-all"
                                  style={{
                                    width: `${pct}%`,
                                    backgroundColor: activeClient.theme.primary,
                                  }}
                                />
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </section>

                    <section className="bg-white border border-neutral-200/80 rounded-2xl p-4 shadow-sm space-y-3 break-inside-avoid">
                      <div>
                        <h3 className="text-xs font-bold text-neutral-900">
                          Origen de las vistas
                        </h3>
                        <p className="text-[10px] text-neutral-500">
                          Audiencia alcanzada según relación con la cuenta
                        </p>
                      </div>

                      <div className="w-full h-4 rounded-full overflow-hidden flex bg-neutral-100">
                        <div
                          className="h-full transition-all"
                          style={{
                            width: `${audienceBreakdown.followersPct}%`,
                            backgroundColor: activeClient.theme.primary,
                          }}
                        />
                        <div
                          className="h-full transition-all"
                          style={{
                            width: `${audienceBreakdown.nonFollowersPct}%`,
                            backgroundColor: activeClient.theme.secondary,
                          }}
                        />
                      </div>

                      <div className="flex items-center justify-between text-xs pt-0.5">
                        <div className="flex items-center gap-2">
                          <span
                            className="w-2.5 h-2.5 rounded-full shrink-0"
                            style={{ backgroundColor: activeClient.theme.primary }}
                          />
                          <span className="text-neutral-600">
                            Seguidores:{' '}
                            <strong className="text-neutral-900">
                              {audienceBreakdown.followersPct}%
                            </strong>
                          </span>
                        </div>
                        <div className="flex items-center gap-2">
                          <span
                            className="w-2.5 h-2.5 rounded-full shrink-0"
                            style={{ backgroundColor: activeClient.theme.secondary }}
                          />
                          <span className="text-neutral-600">
                            No seguidores:{' '}
                            <strong className="text-neutral-900">
                              {audienceBreakdown.nonFollowersPct}%
                            </strong>
                          </span>
                        </div>
                      </div>
                    </section>
                  </>
                )}

                {/* Objetivos planteados */}
                {goals.length > 0 && (
                  <section className="space-y-3 break-inside-avoid">
                    <h3 className="text-xs font-bold uppercase tracking-wider text-neutral-500 px-1">
                      Objetivos planteados
                    </h3>
                    <div className="space-y-3">
                      {goals.map((g) => {
                        const target = Number(g.target) || 0;
                        const achieved = Number(g.achieved) || 0;
                        const pct = target > 0 ? Number(((achieved / target) * 100).toFixed(1)) : 0;
                        const barWidth = Math.min(Math.max(pct, 0), 100);
                        const isCompleted = pct >= 100;

                        return (
                          <div
                            key={g.id}
                            className="bg-white border border-neutral-200/80 rounded-2xl p-4 shadow-sm space-y-2.5"
                          >
                            <div className="flex items-start justify-between gap-2">
                              <div className="flex items-start gap-2 min-w-0">
                                <div
                                  className="w-7 h-7 rounded-lg flex items-center justify-center shrink-0 text-white mt-0.5"
                                  style={{
                                    backgroundColor: isCompleted
                                      ? '#10b981'
                                      : activeClient.theme.primary,
                                  }}
                                >
                                  <Target className="w-3.5 h-3.5" />
                                </div>
                                <div>
                                  <p className="text-xs font-bold text-neutral-900 leading-snug">
                                    {g.title}
                                  </p>
                                  <p className="text-[10px] text-neutral-500 mt-0.5">
                                    {formatNumber(achieved)} / {formatNumber(target)}
                                  </p>
                                </div>
                              </div>
                              <span
                                className={`text-[11px] font-extrabold px-2 py-0.5 rounded-full shrink-0 ${
                                  isCompleted
                                    ? 'bg-emerald-50 text-emerald-700'
                                    : 'bg-neutral-100 text-neutral-800'
                                }`}
                              >
                                {pct}%
                              </span>
                            </div>

                            <div className="w-full h-2.5 bg-neutral-100 rounded-full overflow-hidden">
                              <div
                                className="h-full rounded-full transition-all"
                                style={{
                                  width: `${barWidth}%`,
                                  backgroundColor: isCompleted
                                    ? '#10b981'
                                    : activeClient.theme.primary,
                                }}
                              />
                            </div>

                            {g.analysis && (
                              <p className="text-[11px] text-neutral-600 leading-relaxed">
                                {g.analysis}
                              </p>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </section>
                )}

                {/* Formato ganador y Top horarios */}
                {(platformData.winningFormat || platformData.bestTimesNote) && (
                  <section className="grid grid-cols-1 gap-3 break-inside-avoid">
                    {platformData.winningFormat && (
                      <div className="bg-white border border-neutral-200/80 rounded-2xl p-4 shadow-sm flex items-start gap-3">
                        <div
                          className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0 text-white"
                          style={{ backgroundColor: activeClient.theme.secondary }}
                        >
                          <Award className="w-4 h-4" />
                        </div>
                        <div>
                          <p className="text-[10px] font-bold uppercase tracking-wider text-neutral-400">
                            Formato ganador
                          </p>
                          <p className="text-sm font-bold text-neutral-900">
                            {platformData.winningFormat}
                          </p>
                          {platformData.winningFormatNote && (
                            <p className="text-[11px] text-neutral-600 mt-0.5">
                              {platformData.winningFormatNote}
                            </p>
                          )}
                        </div>
                      </div>
                    )}
                    {platformData.bestTimesNote && (
                      <div className="bg-white border border-neutral-200/80 rounded-2xl p-4 shadow-sm flex items-center gap-3">
                        <div
                          className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0 text-white"
                          style={{ backgroundColor: activeClient.theme.primary }}
                        >
                          <Clock className="w-4 h-4" />
                        </div>
                        <div>
                          <p className="text-[10px] font-bold uppercase tracking-wider text-neutral-400">
                            Top horarios
                          </p>
                          <p className="text-xs font-bold text-neutral-900">
                            {platformData.bestTimesNote}
                          </p>
                        </div>
                      </div>
                    )}
                  </section>
                )}

                {/* Gráficos SVG comparativos */}
                <section className="space-y-3">
                  <ComparativeBarChart
                    items={barChartItems}
                    currentLabel={platformData.periodCurrent}
                    previousLabel={platformData.periodPrevious}
                    theme={activeClient.theme}
                  />
                  <WeeklyEvolutionChart
                    data={platformData.weeklyEvolution}
                    currentLabel={platformData.periodCurrent}
                    previousLabel={platformData.periodPrevious}
                    theme={activeClient.theme}
                  />
                </section>

                {/* Posts Destacados */}
                {platformData.postsCurrent.length > 0 && (
                  <section className="space-y-3">
                    <h3 className="text-xs font-bold uppercase tracking-wider text-neutral-500 px-1">
                      Publicaciones Destacadas
                    </h3>
                    {platformData.postsCurrent.map((post, idx) => (
                      <FeaturedPostCard
                        key={post.id}
                        post={post}
                        index={idx}
                        theme={activeClient.theme}
                        platform={activePlatform}
                      />
                    ))}
                  </section>
                )}

                {/* Análisis Personal */}
                <section className="bg-white border border-neutral-200/80 rounded-2xl p-5 shadow-sm break-inside-avoid">
                  <div className="flex items-center gap-2 mb-2.5">
                    <div
                      className="w-7 h-7 rounded-lg text-white flex items-center justify-center"
                      style={{ backgroundColor: activeClient.theme.primary }}
                    >
                      <Sparkles className="w-3.5 h-3.5" />
                    </div>
                    <h3 className="text-xs font-bold text-neutral-900">
                      Análisis Estratégico
                    </h3>
                  </div>
                  <p className="text-xs leading-relaxed text-neutral-700 whitespace-pre-line">
                    {platformData.strategistAnalysis}
                  </p>
                </section>

                {/* Plan del siguiente mes */}
                {(platformData.nextSteps.repeat ||
                  platformData.nextSteps.pause ||
                  platformData.nextSteps.test) && (
                  <section className="bg-white border border-neutral-200/80 rounded-2xl p-5 shadow-sm space-y-2.5 break-inside-avoid">
                    <h3 className="text-xs font-bold text-neutral-900 mb-1">
                      Plan del siguiente mes
                    </h3>
                    {platformData.nextSteps.repeat && (
                      <div className="flex items-start gap-2 bg-emerald-50/70 border border-emerald-200/60 rounded-xl p-3">
                        <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                        <div>
                          <p className="text-[10px] font-bold uppercase text-emerald-800">
                            Qué repetir
                          </p>
                          <p className="text-xs text-neutral-700">
                            {platformData.nextSteps.repeat}
                          </p>
                        </div>
                      </div>
                    )}
                    {platformData.nextSteps.pause && (
                      <div className="flex items-start gap-2 bg-amber-50/70 border border-amber-200/60 rounded-xl p-3">
                        <PauseCircle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                        <div>
                          <p className="text-[10px] font-bold uppercase text-amber-800">
                            Qué pausar
                          </p>
                          <p className="text-xs text-neutral-700">
                            {platformData.nextSteps.pause}
                          </p>
                        </div>
                      </div>
                    )}
                    {platformData.nextSteps.test && (
                      <div className="flex items-start gap-2 bg-sky-50/70 border border-sky-200/60 rounded-xl p-3">
                        <FlaskConical className="w-4 h-4 text-sky-600 shrink-0 mt-0.5" />
                        <div>
                          <p className="text-[10px] font-bold uppercase text-sky-800">
                            Qué probar
                          </p>
                          <p className="text-xs text-neutral-700">
                            {platformData.nextSteps.test}
                          </p>
                        </div>
                      </div>
                    )}
                  </section>
                )}

                {/* Glosario mini */}
                {activeClient.showGlossary && (
                  <section className="bg-white/80 border border-neutral-200/70 rounded-2xl p-4 space-y-1.5 text-[11px] text-neutral-600 break-inside-avoid">
                    <div className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-neutral-500 mb-1">
                      <BookOpen className="w-3.5 h-3.5" /> Glosario mini
                    </div>
                    <p>
                      <strong className="text-neutral-800">Views / Alcance:</strong> Cantidad
                      de visualizaciones o cuentas únicas alcanzadas.
                    </p>
                    <p>
                      <strong className="text-neutral-800">Engagement:</strong> Porcentaje de
                      interacción respecto al alcance o vistas.
                    </p>
                  </section>
                )}

                {/* Pie de página: GENERADO POR + Logo Soko oscuro */}
                  <a
                    href={`https://wa.me/584120865413?text=${encodeURIComponent(
                      `Hola Estudio Soko, ya revisé mi reporte de ${platformCfg.label} (${platformData.periodCurrent}) para ${activeClient.name} y me gustaría conversar.`
                    )}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="no-print mt-2 inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-full text-xs font-bold text-white shadow-sm hover:opacity-90 transition-opacity"
                    style={{ backgroundColor: activeClient.theme.primary }}
                  >
                    <svg viewBox="0 0 24 24" fill="currentColor" className="w-4 h-4 shrink-0">
                      <path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-1.38c1.45.79 3.08 1.21 4.74 1.21 5.46 0 9.91-4.45 9.91-9.91 0-2.65-1.03-5.14-2.9-7.01A9.816 9.816 0 0 0 12.04 2zm0 18.15c-1.48 0-2.93-.4-4.2-1.15l-.3-.18-3.12.82.83-3.04-.2-.31a8.26 8.26 0 0 1-1.26-4.38c0-4.54 3.7-8.24 8.25-8.24 2.2 0 4.27.86 5.82 2.42a8.18 8.18 0 0 1 2.41 5.83c0 4.54-3.7 8.23-8.23 8.23zm4.52-6.16c-.25-.12-1.47-.72-1.7-.81-.23-.08-.39-.12-.56.12-.17.25-.64.81-.79.97-.14.17-.29.19-.54.06-.25-.12-1.05-.39-1.99-1.23-.74-.66-1.23-1.47-1.38-1.72-.14-.25-.02-.38.11-.51.11-.11.25-.29.37-.43.12-.14.17-.25.25-.41.08-.17.04-.31-.02-.43-.06-.12-.56-1.34-.76-1.84-.2-.48-.41-.42-.56-.43h-.48c-.17 0-.43.06-.66.31-.23.25-.87.85-.87 2.07 0 1.22.89 2.4 1.01 2.56.12.17 1.75 2.67 4.23 3.74.59.26 1.05.41 1.41.52.59.19 1.13.16 1.56.1.48-.07 1.47-.6 1.67-1.18.21-.58.21-1.07.14-1.18-.06-.11-.22-.17-.47-.29z" />
                    </svg>
                    <span>Contactar a Soko</span>
                  </a>

                <footer className="bg-white border border-neutral-200/70 rounded-2xl py-6 px-4 flex flex-col items-center justify-center text-center gap-2.5 break-inside-avoid">
                  <span className="text-[10px] font-semibold uppercase tracking-widest text-neutral-400">
                    GENERADO POR
                  </span>
                  {sokoLogoDark ? (
                    <img
                      src={sokoLogoDark}
                      alt="Soko"
                      className="h-7 w-auto object-contain"
                    />
                  ) : (
                    <SokoLogoDark className="h-7 w-auto" />
                  )}
                </footer>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
