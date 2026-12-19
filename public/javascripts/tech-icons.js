/**
 * Shared tech icon resolver for both Express/EJS (CommonJS) and browser scripts (global TechIcons).
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.TechIcons = factory();
  }
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  const DEVICON_CLASSES = {
    'node.js': 'devicon-nodejs-plain colored',
    'node': 'devicon-nodejs-plain colored',
    'express': 'devicon-express-original',
    '.net 10': 'devicon-dotnetcore-plain colored',
    '.net': 'devicon-dotnetcore-plain colored',
    '.net maui': 'devicon-dotnetcore-plain colored',
    'asp.net core web api': 'devicon-dotnetcore-plain colored',
    'c#': 'devicon-csharp-plain colored',
    'python': 'devicon-python-plain colored',
    'flask': 'devicon-flask-original colored',
    'django': 'devicon-django-plain colored',
    'blazor': 'devicon-blazor-original colored',
    'tailwind css': 'devicon-tailwindcss-plain colored',
    'tailwind': 'devicon-tailwindcss-plain colored',
    'javascript': 'devicon-javascript-plain colored',
    'js': 'devicon-javascript-plain colored',
    'mongodb': 'devicon-mongodb-plain colored',
    'mysql': 'devicon-mysql-plain colored',
    'postgresql': 'devicon-postgresql-plain colored',
    'sqlite': 'devicon-sqlite-plain colored',
    'supabase': 'devicon-supabase-plain colored',
    'html5': 'devicon-html5-plain colored',
    'html': 'devicon-html5-plain colored',
    'css3': 'devicon-css3-plain colored',
    'css': 'devicon-css3-plain colored',
    'bootstrap': 'devicon-bootstrap-plain colored',
    'vercel': 'devicon-vercel-original',
    'chart.js': 'devicon-chartjs-plain colored',
    'docker': 'devicon-docker-plain colored'
  };

  const IMG_ICONS = {
    'ejs': '/images/ejs.svg',
    'tidb': '/images/tidb.svg',
    'tidb cloud': '/images/tidb.svg'
  };

  const DATABASE_SVG = (stroke) =>
    '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="' + stroke + '" stroke-width="2" style="vertical-align:middle;flex-shrink:0"><ellipse cx="12" cy="5" rx="9" ry="3"/><path d="M21 12c0 1.66-4 3-9 3s-9-1.34-9-3"/><path d="M3 5v14c0 1.66 4 3 9 3s9-1.34 9-3V5"/></svg>';

  const SERVER_SVG = (stroke) =>
    '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="' + stroke + '" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="vertical-align:middle;flex-shrink:0"><rect x="2" y="2" width="20" height="8" rx="2" ry="2"/><rect x="2" y="14" width="20" height="8" rx="2" ry="2"/><line x1="6" y1="6" x2="6.01" y2="6"/><line x1="6" y1="18" x2="6.01" y2="18"/></svg>';

  const SVG_ICONS = {
    'turso': DATABASE_SVG('#2dd4bf'),
    'turso cloud': DATABASE_SVG('#2dd4bf'),
    'sql/nosql': DATABASE_SVG('#60a5fa'),
    'cloudinary': '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="#f97316" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="vertical-align:middle;flex-shrink:0"><path d="M18 10h-1.26A8 8 0 1 0 9 20h9a5 5 0 0 0 0-10z"/></svg>',
    'render': SERVER_SVG('#c084fc'),
    'restful apis': SERVER_SVG('#a78bfa'),
    'qr code scanner': '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="#34d399" stroke-width="2" style="vertical-align:middle;flex-shrink:0"><rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/></svg>'
  };

  function getTechIcon(techName) {
    if (!techName) return { type: 'none' };
    const cleanTag = String(techName).toLowerCase().split('(')[0].trim();

    if (DEVICON_CLASSES[cleanTag]) {
      return { type: 'devicon', class: DEVICON_CLASSES[cleanTag] };
    }
    if (IMG_ICONS[cleanTag]) {
      return { type: 'img', src: IMG_ICONS[cleanTag] };
    }
    if (SVG_ICONS[cleanTag]) {
      return { type: 'svg', html: SVG_ICONS[cleanTag] };
    }
    return { type: 'none' };
  }

  function escapeAttr(value) {
    return String(value || '')
      .replace(/&/g, '&amp;')
      .replace(/"/g, '&quot;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');
  }

  function getTechIconHTML(techName, size) {
    const icon = getTechIcon(techName);
    const imgSize = size || 16;

    if (icon.type === 'devicon') {
      return '<i class="tag-icon ' + icon.class + '"></i>';
    }
    if (icon.type === 'img') {
      return '<img class="tag-icon tag-icon-img" src="' + icon.src + '" alt="' + escapeAttr(techName) + ' logo" width="' + imgSize + '" height="' + imgSize + '" loading="lazy" />';
    }
    if (icon.type === 'svg') {
      return '<span class="tag-icon-svg-wrapper">' + icon.html + '</span>';
    }
    return '';
  }

  return {
    getTechIcon: getTechIcon,
    getTechIconHTML: getTechIconHTML
  };
});
