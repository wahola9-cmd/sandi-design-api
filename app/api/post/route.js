import { ImageResponse } from 'next/og';

export const runtime = 'edge';


const fuente = 'https://cdn.jsdelivr.net/fontsource/fonts/cormorant-garamond@latest/latin-400-';
const tipografia = 'Cormorant Garamond';
const drive = /^https:\/\/lh3\.googleusercontent\.com\/d\/[\w-]+(?:\?resourcekey=[\w-]+)?$/;

async function cargarFuente(estilo) {
  const r = await fetch(fuente + estilo + '.ttf');
  if (!r.ok) throw new Error('No se pudo cargar Cormorant Garamond');
  return { name: tipografia, data: await r.arrayBuffer(), weight: 400, style: estilo };
}

export async function GET(request) {
  const q = new URL(request.url).searchParams;
  const foto = q.get('foto');
  const logo = q.get('logo');
  if (!drive.test(foto || '') || (logo && !drive.test(logo))) {
    return new Response('Usa una URL directa de Drive para la foto y el logo', { status: 400 });
  }
  const editorial = q.get('opcion') === '2';
  const story = /^(story|stories)$/.test(q.get('formato') || '');
  const width = 1080;
  const height = story ? 1920 : 1350;
  const producto = (q.get('producto') || (story && q.get('frase')) || 'Selección Sandi').trim().slice(0, 85);
  const lema = (q.get('lema') || q.get('frase') || 'Para que me lleves cerquita').trim().slice(0, 100);
  const titulo = { fontSize: producto.length > 36 ? 56 : producto.length > 23 ? 72 : 90, textAlign: 'center', lineHeight: 1.02 };
  const cabecera = { fontSize: 29, letterSpacing: 5 };
  const columna = { display: 'flex', flexDirection: 'column', alignItems: 'center' };
  const fotoAlto = story ? 1000 : 760;
  try {
    const fonts = await Promise.all((editorial ? ['normal'] : ['normal', 'italic']).map(cargarFuente));
    return new ImageResponse(editorial ? (
      <div style={{ ...columna, width, height, position: 'relative', color: '#fff', backgroundColor: '#342b33', fontFamily: tipografia }}>
        <img src={foto} width={width} height={height} style={{ position: 'absolute', top: 0, left: 0, objectFit: 'cover' }} />
        <div style={{ display: 'flex', position: 'absolute', top: 0, left: 0, width, height, backgroundImage: 'linear-gradient(180deg, rgba(24,18,25,0.64), rgba(24,18,25,0) 26%, rgba(24,18,25,0) 52%, rgba(24,18,25,0.83))' }} />
        <div style={{ ...cabecera, position: 'absolute', top: story ? 165 : 73 }}>COLECCIÓN SANDI</div>
        <div style={{ ...columna, position: 'absolute', bottom: story ? 232 : 68, width: 860, gap: 25 }}>
          <div style={titulo}>{producto}</div>
          {logo ? <div style={{ display: 'flex', backgroundColor: 'rgba(250,247,252,0.96)', padding: '7px 15px', borderRadius: 4 }}><img src={logo} width={155} height={72} style={{ objectFit: 'contain' }} /></div> : null}
        </div>
      </div>
    ) : (
      <div style={{ ...columna, width, height, backgroundColor: '#FAF7FC', color: '#352841', fontFamily: tipografia, paddingTop: story ? 174 : 74, gap: story ? 34 : 24 }}>
        <div style={cabecera}>COLECCIÓN SANDI</div>
        <div style={{ display: 'flex', width: 928, height: fotoAlto, backgroundColor: '#fff', padding: 20 }}>
          <img src={foto} width={888} height={fotoAlto - 40} style={{ objectFit: 'cover' }} />
        </div>
        <div style={{ ...columna, width: 876, gap: 8 }}>
          <div style={titulo}>{producto}</div>
          {lema !== producto ? <div style={{ fontStyle: 'italic', fontSize: 37, textAlign: 'center', color: '#594862' }}>{lema}</div> : null}
          {logo ? <img src={logo} width={155} height={72} style={{ objectFit: 'contain' }} /> : null}
        </div>
      </div>
    ), { width, height, fonts, headers: { 'Cache-Control': 'no-store' } });
  } catch (error) {
    return new Response('Error generando imagen: ' + error.message, { status: 500 });
  }
}
