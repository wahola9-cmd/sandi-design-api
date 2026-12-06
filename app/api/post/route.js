import { ImageResponse } from 'next/og';

export const runtime = 'edge';

const violeta = '#452284';
const lila = '#E8DCF5';
const marfil = '#FCFAF7';
const tinta = '#282036';
const garamond = 'Cormorant Garamond';
const nunito = 'Nunito';
const columna = { display: 'flex', flexDirection: 'column' };
const urlDrive = /^https:\/\/lh3\.googleusercontent\.com\/d\/[\w-]+(?:\?resourcekey=[\w-]+)?$/;

async function fuente(nombre, familia, peso) {
  const url = 'https://cdn.jsdelivr.net/fontsource/fonts/' + familia + '@latest/latin-' + peso + '-normal.ttf';
  const r = await fetch(url);
  if (!r.ok) throw new Error('No se pudo cargar ' + nombre);
  return { name: nombre, data: await r.arrayBuffer(), weight: peso, style: 'normal' };
}

const ubicaciones = {
  1: { fondo: lila, alineacion: 'center', fotoAncho: 900, marco: 20 },
  2: { fondo: marfil, alineacion: 'flex-start', fotoAncho: 800, marco: 0 },
  3: { fondo: lila, alineacion: 'center', fotoAncho: 1080, marco: 0 },
};

export async function GET(request) {
  const q = new URL(request.url).searchParams;
  const foto = q.get('foto');
  const logo = q.get('logo');
  const iconoUrl = q.get('icono');
  if (!urlDrive.test(foto || '') || [logo, iconoUrl].some(url => url && !urlDrive.test(url))) {
    return new Response('Usa una URL directa de Drive para los recursos', { status: 400 });
  }
  const editorial = q.get('opcion') === '2';
  const story = /^(story|stories)$/.test(q.get('formato') || '');
  const plantilla = Number(q.get('plantilla'));
  const estilo = ubicaciones[plantilla] || ubicaciones[1];
  const original = q.get('original') === '1';
  const producto = (q.get('producto') || (story && q.get('frase')) || 'Selección Sandi').normalize('NFC').trim().slice(0, 85);
  const lema = (q.get('lema') || q.get('frase') || 'Para que me lleves cerquita').trim().slice(0, 90);
  const width = 1080;
  const height = story ? 1920 : 1350;
  const titulo = { fontFamily: garamond, fontWeight: 600, fontSize: producto.length > 34 ? 57 : producto.length > 20 ? 70 : 88, lineHeight: 1.08, letterSpacing: 0 };
  const etiqueta = { fontFamily: nunito, fontSize: 27, letterSpacing: 3 };
  const fotoAlto = story ? 960 : 670;
  let icono = null;
  if (iconoUrl) {
    try {
      const r = await fetch(iconoUrl);
      const svg = r.ok ? await r.text() : '';
      if (svg.length < 250000 && /<svg\b/i.test(svg)) {
        const transparente = svg.replace(/(fill\s*=\s*["']|fill\s*:\s*)(?:#(?:ffffff|fff)\b|white\b)/gi, '$1none');
        icono = 'data:image/svg+xml;base64,' + btoa(Array.from(new TextEncoder().encode(transparente), byte => String.fromCharCode(byte)).join(''));
      }
    } catch {}
  }
  const iconoGrande = icono && <img src={icono} width={166} height={166} style={{ position: 'absolute', right: 62, top: story ? 156 : 70, opacity: 0.18, objectFit: 'contain' }} />;
  const logoCompleto = logo && <img src={logo} width={224} height={98} style={{ objectFit: 'contain' }} />;
  try {
    const fonts = await Promise.all([fuente(garamond, 'cormorant-garamond', 600), fuente(nunito, 'nunito', 400)]);
    if (editorial) {
      return new ImageResponse((
        <div style={{ ...columna, position: 'relative', width, height, color: tinta, backgroundColor: marfil, alignItems: 'center' }}>
          <img src={foto} width={original ? 970 : width} height={original ? (story ? 1250 : 950) : height} style={{ position: 'absolute', top: original ? (story ? 130 : 70) : 0, left: original ? 55 : 0, objectFit: original ? 'contain' : 'cover' }} />
          <div style={{ display: 'flex', position: 'absolute', bottom: 0, left: 0, width, height: story ? 620 : 455, backgroundImage: 'linear-gradient(180deg, rgba(252,250,247,0), rgba(252,250,247,0.94) 64%, #FCFAF7)' }} />
          <div style={{ ...columna, alignItems: 'center', textAlign: 'center', position: 'absolute', bottom: story ? 185 : 52, width: 940, gap: 13 }}>
            <div style={{ ...titulo, color: violeta }}>{producto}</div>
            {lema !== producto ? <div style={{ fontFamily: nunito, fontSize: 27 }}>{lema}</div> : null}
            {logoCompleto}
          </div>
        </div>
      ), { width, height, fonts, headers: { 'Cache-Control': 'no-store' } });
    }
    const bloques = plantilla === 2;
    const primerPlano = plantilla === 3;
    return new ImageResponse((
      <div style={{ ...columna, position: 'relative', width, height, backgroundColor: estilo.fondo, color: violeta, alignItems: estilo.alineacion, paddingTop: story ? 155 : 70, gap: bloques ? 40 : 27 }}>
        {bloques ? <div style={{ display: 'flex', width: 380, height, backgroundColor: lila, position: 'absolute', right: 0, top: 0 }} /> : null}
        {bloques ? iconoGrande : null}
        <div style={{ ...etiqueta, marginLeft: bloques ? 88 : 0 }}>COLECCIÓN SANDI</div>
        <div style={{ display: 'flex', marginLeft: bloques ? 88 : 0, width: estilo.fotoAncho, height: fotoAlto, backgroundColor: marfil, padding: estilo.marco }}>
          <img src={foto} width={estilo.fotoAncho - 2 * estilo.marco} height={fotoAlto - 2 * estilo.marco} style={{ objectFit: original ? 'contain' : 'cover' }} />
        </div>
        <div style={{ ...columna, alignItems: estilo.alineacion, textAlign: bloques ? 'left' : 'center', width: primerPlano ? 1080 : 900, marginLeft: bloques ? 88 : 0, gap: 11, padding: primerPlano ? '23px 70px 22px' : 0, backgroundColor: primerPlano ? violeta : 'transparent', color: primerPlano ? marfil : violeta }}>
          <div style={titulo}>{producto}</div>
          {lema !== producto ? <div style={{ fontFamily: nunito, fontSize: 30 }}>{lema}</div> : null}
          {!primerPlano && !bloques ? logoCompleto : null}
        </div>
        {primerPlano || bloques ? (icono ? <img src={icono} width={91} height={91} style={{ objectFit: 'contain', marginLeft: bloques ? 88 : 0 }} /> : logoCompleto) : null}
      </div>
    ), { width, height, fonts, headers: { 'Cache-Control': 'no-store' } });
  } catch (error) {
    return new Response('Error generando imagen: ' + error.message, { status: 500 });
  }
}
