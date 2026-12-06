import sharp from 'sharp';

import { ImageResponse } from 'next/og';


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


const estilosSandi = new Set(['ficha','para','cara','sangre','pie','miradas','secuencia','pregunta','guia']);
const capa = (x,y,width,height,style={}) => ({position:'absolute',left:x,top:y,width,height,...style});
const texto = (size, style={}) => ({fontFamily:garamond,fontWeight:600,fontSize:size,lineHeight:1.02,...style});
const caja = (style,children) => <div style={{display:'flex',...style}}>{children}</div>;

function bocetoSandi({diseno, story, fotos, nombres, nombre, titular, detalle, icono, logo, logoBlanco, original}) {
  const W=1080, H=story?1920:1350, y=story?154:64;
  if ((diseno==='cara'||diseno==='miradas'||diseno==='guia') && fotos.length<2) diseno=diseno==='cara'?'ficha':'pie';
  if (diseno==='secuencia'&&fotos.length<3) diseno=fotos.length===2?'miradas':'pie';
  if (diseno==='sangre'&&original) diseno='pie';
  const oscuro=['sangre','secuencia'].includes(diseno);
  const titulo=(frase, size=92, ancho=920)=>caja({maxWidth:ancho,...texto(frase.length>55?size*.71:frase.length>32?size*.85:size)},frase);
  const nota=(frase)=>frase?caja({fontFamily:nunito,fontSize:31,lineHeight:1.22},frase):null;
  const etiqueta=(frase)=>caja({fontFamily:nunito,fontSize:25,letterSpacing:4},frase);
  const sello=(ancho=108)=>icono?<img src={icono} width={ancho} height={ancho} style={{objectFit:'contain'}}/>:null;
  const firma=()=>logo?<img src={logo} width={232} height={104} style={{objectFit:'contain'}}/>:sello();
  const imagen=(i,x,y,w,h,fit='cover')=>caja(capa(x,y,w,h,{overflow:'hidden'}),<img src={fotos[i]} width={w} height={h} style={{objectFit:fit}}/>);
  const agrupado=(x,y,w,h,contenido,estilos={})=>caja(capa(x,y,w,h,{flexDirection:'column',gap:24,...estilos}),contenido);
  const encabezado=(frase)=>agrupado(76,y,928,252,[titulo(frase,106),nota(detalle)]);
  const fondo=diseno==='secuencia'?tinta:['miradas','pregunta','ficha'].includes(diseno)?lila:marfil;
  const general={display:'flex',position:'relative',width:W,height:H,backgroundColor:fondo,color:oscuro?marfil:violeta};
  const letrero=nombre||titular;
  let piezas=[];
  if(diseno==='ficha') {
    piezas=[agrupado(76,y,900,70,etiqueta('SANDI')), imagen(0,story?264:360,y+120,story?740:720,story?1120:1166,original?'contain':'cover'),agrupado(76,y+173,110,110,sello()),agrupado(76,story?1250:850,story?748:720,story?340:372,[titulo(letrero,103,600),nota(detalle)],{padding:'46px 49px',backgroundColor:marfil,justifyContent:'center'})];
  } else if(diseno==='para') {
    piezas=[imagen(0,0,story?104:0,1080,story?1100:954,original?'contain':'cover'),caja(capa(0,story?1080:930,1080,story?840:420,{backgroundColor:violeta})),agrupado(100,story?1060:715,876,story?440:420,[etiqueta('PARA.'),caja({width:764,height:2,backgroundColor:lila}),titulo(titular,96,765),nota(detalle)],{padding:'44px 55px',backgroundColor:marfil,transform:'rotate(-3deg)',justifyContent:'center'}),agrupado(795,story?1550:1213,240,106,logoBlanco?<img src={logoBlanco} width={232} height={104} style={{objectFit:'contain'}}/>:null)];
  } else if(diseno==='cara') {
    piezas=[caja(capa(0,0,1080,story?845:620,{backgroundColor:violeta})),agrupado(72,y,870,320,[titulo(titular,110,795)],{color:marfil}),...fotos.slice(0,2).flatMap((_,i)=>{const x=72+i*480, top=story?660:515, alto=story?545:505;return [imagen(i,x,top,456,alto),agrupado(x,top+alto,456,93,nota(nombres[i]),{alignItems:'center',justifyContent:'center',backgroundColor:lila})]}),agrupado(78,story?1510:1200,910,100,story?null:nota(detalle||'¿Cuál elegirías?'))];
  } else if(diseno==='sangre') {
    piezas=[imagen(0,0,0,1080,H),caja(capa(0,H-510,1080,510,{backgroundImage:'linear-gradient(180deg, rgba(40,32,54,0), #282036)'})),agrupado(74,H-(story?546:390),898,296,[titular?titulo(titular,114):null,nota(detalle)])];
  } else if(diseno==='pie') {
    const top=story?180:82, alto=story?1070:813;
    piezas=[imagen(0,80,top,920,alto,original?'contain':'cover'),agrupado(80,top+alto+42,805,story?354:346,[titulo(titular||nombre,102,780),nota(detalle||((nombre!==titular)?nombre:''))]),agrupado(914,H-(story?246:139),120,100,sello(94))];
  } else if(diseno==='miradas') {
    piezas=[encabezado(titular),...fotos.slice(0,2).flatMap((_,i)=>{const x=story?80:80+i*471,top=story?464+i*524:417,w=story?680:449,alto=story?454:650;return [imagen(i,x,top,w,alto,original?'contain':'cover'),agrupado(story?780:x,story?top+182:top+alto+23,story?216:w,100,nota(nombres[i]))];})];
  } else if(diseno==='secuencia') {
    piezas=[encabezado(titular),...fotos.slice(0,3).flatMap((_,i)=>{const x=story?80:80+i*311,top=story?431+i*391:418,w=story?640:296,alto=story?345:585;return [imagen(i,x,top,w,alto,original?'contain':'cover'),agrupado(story?751:x,story?top+112:top+alto+27,story?244:w,129,[etiqueta('0'+(i+1)),nota(nombres[i])])];})];
  } else if(diseno==='pregunta') {
    piezas=[agrupado(76,y,920,370,[sello(82),titulo(titular,110,884),nota(detalle)]),imagen(0,story?76:0,story?1097:674,story?928:1080,story?570:676,original?'contain':'cover')];
  } else if(diseno==='guia') {
    const alto=story?291:210;
    piezas=[encabezado(titular),...fotos.slice(0,3).flatMap((_,i)=>{const top=(story?498:408)+i*(alto+28);return [caja(capa(76,top,928,alto,{backgroundColor:lila})),imagen(i,76,top,320,alto,original?'contain':'cover'),agrupado(428,top+28,529,alto-51,titulo(nombres[i],63,523),{justifyContent:'center'})];})];
  }
  return <div style={general}>{piezas}</div>;
}

async function renderPngSandi(request) {
  const q = new URL(request.url).searchParams;
  const foto = q.get('foto');
  const logo = q.get('logo');
  const otros = q.getAll('fotoExtra').slice(0,2);
  if (otros.some(url => !urlDrive.test(url))) return new Response('Foto extra de Drive inválida', { status: 400 });
  const iconoUrl = q.get('icono');
  const logoVector = q.get('logoVector');
  if (!urlDrive.test(foto || '') || [logo, iconoUrl, logoVector].some(url => url && !urlDrive.test(url))) {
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
  let logoBlanco = null;
  if (logoVector && q.get('diseno') === 'para') {
    try {
      const v = await fetch(logoVector);
      const vector = v.ok ? await v.text() : '';
      if (vector.length < 250000 && /<svg\b/i.test(vector)) {
        const sinFondo = vector.replace(/(fill\s*=\s*["']|fill\s*:\s*)(?:#(?:ffffff|fff)\b|white\b)/gi, '$1none');
        const blanco = sinFondo.replace(/(fill\s*=\s*["']|fill\s*:\s*)#[a-f\d]{3,8}\b/gi, '$1#FCFAF7');
        logoBlanco = 'data:image/svg+xml;base64,' + btoa(Array.from(new TextEncoder().encode(blanco), byte => String.fromCharCode(byte)).join(''));
      }
    } catch {}
  }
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
    if (estilosSandi.has(q.get('diseno'))) {
      const limpio = (t, max) => (t || '').normalize('NFC').replace(/\s+/g,' ').trim().slice(0,max);
      const diseno = q.get('diseno');
      const fotos = [foto,...otros];
      const nombres = fotos.map((_,i)=>limpio(q.getAll('nombreFoto')[i],55)|| (i===0?producto:'Vista '+(i+1)));
      const titular = limpio(q.get('titular'),82) || (diseno==='sangre'?'':producto);
      const arte = bocetoSandi({diseno, story, fotos, nombres, nombre:producto, titular, detalle:limpio(q.get('detalle'),86), icono, logo, logoBlanco, original});
      return new ImageResponse(arte, { width, height, fonts, headers: { 'Cache-Control': 'no-store', 'X-Sandi-Bocetos': 'v1' } });
    }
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
export const runtime = 'nodejs';

const MAX_SANDI_BYTES = 10 * 1024 * 1024;
const MAX_SANDI_PIXELS = 16_000_000;
const origenDriveSandi =
  /^https:\/\/lh3\.googleusercontent\.com\/d\/[\w-]+(?:\?resourcekey=[\w-]+)?$/;

class ImagenSandiError extends Error {
  constructor(message, status) {
    super(message);
    this.status = status;
  }
}

async function leerImagenSandi(res) {
  if (!res.body) {
    throw new ImagenSandiError('La imagen está vacía', 502);
  }
  if (Number(res.headers.get('content-length') || 0) > MAX_SANDI_BYTES) {
    throw new ImagenSandiError('La imagen supera el límite', 413);
  }

  const lector = res.body.getReader();
  const partes = [];
  let total = 0;

  for (;;) {
    const { done, value } = await lector.read();
    if (done) break;
    total += value.byteLength;

    if (total > MAX_SANDI_BYTES) {
      await lector.cancel();
      throw new ImagenSandiError('La imagen supera el límite', 413);
    }

    partes.push(Buffer.from(value));
  }

  return Buffer.concat(partes, total);
}

async function cargarImagenDriveSandi(url) {
  if (!url || !origenDriveSandi.test(url)) {
    throw new ImagenSandiError(
      'Indica el enlace directo de la pieza aprobada en Drive',
      400
    );
  }

  let destino = new URL(url);

  for (let i = 0; i < 3; i++) {
    const res = await fetch(destino, {
      redirect: 'manual',
      cache: 'no-store',
      signal: AbortSignal.timeout(10000)
    });

    if ([301, 302, 303, 307, 308].includes(res.status)) {
      const location = res.headers.get('location');
      if (!location) break;

      const siguiente = new URL(location, destino);
      const hostPermitido =
        /^(?:lh[1-9]\d*\.)?googleusercontent\.com$/i.test(siguiente.hostname) ||
        siguiente.hostname === 'drive.usercontent.google.com';

      if (
        siguiente.protocol !== 'https:' ||
        siguiente.port ||
        siguiente.username ||
        siguiente.password ||
        !hostPermitido
      ) {
        throw new ImagenSandiError('Redirección de imagen no admitida', 502);
      }

      await res.body?.cancel();
      destino = siguiente;
      continue;
    }

    const tipo = res.headers.get('content-type') || '';
    if (!res.ok || !/^image\/(?:png|jpeg|webp)\b/i.test(tipo)) {
      throw new ImagenSandiError(
        'Drive no devolvió una imagen pública válida',
        502
      );
    }

    return res;
  }

  throw new ImagenSandiError('No se pudo recuperar la pieza aprobada', 502);
}

export async function GET(request) {
  const q = new URL(request.url).searchParams;
  const format = (q.get('format') || 'png').toLowerCase();
  const convertir = q.get('convertir') === '1';

  if (!['png', 'jpg', 'jpeg'].includes(format)) {
    return Response.json(
      { error: 'Formato esperado: png o jpg' },
      { status: 400 }
    );
  }

  if (convertir && format === 'png') {
    return Response.json(
      { error: 'Usa format=jpg para convertir una pieza aprobada' },
      { status: 400 }
    );
  }

  if (format === 'png') {
    return renderPngSandi(request);
  }

  try {
    const fuente = convertir
      ? await cargarImagenDriveSandi(q.get('foto'))
      : await renderPngSandi(request);

    if (!fuente.ok) return fuente;

    if (!/^image\/(?:png|jpeg|webp)\b/i.test(fuente.headers.get('content-type') || '')) {
      throw new ImagenSandiError('El render no devolvió una imagen', 502);
    }

    const jpeg = await sharp(await leerImagenSandi(fuente), {
      limitInputPixels: MAX_SANDI_PIXELS,
      failOn: 'error'
    })
      .rotate()
      .flatten({ background: '#FCFAF7' })
      .toColourspace('srgb')
      .jpeg({ quality: 90, mozjpeg: true })
      .toBuffer();

    const headers = new Headers({
      'Content-Type': 'image/jpeg',
      'Content-Length': String(jpeg.length),
      'Cache-Control': 'no-store',
      'X-Content-Type-Options': 'nosniff'
    });

    const version = fuente.headers.get('x-sandi-bocetos');
    if (version) headers.set('X-Sandi-Bocetos', version);

    return new Response(jpeg, { status: 200, headers });
  } catch (error) {
    const conocido = error instanceof ImagenSandiError;
    return Response.json(
      { error: conocido ? error.message : 'No se pudo exportar el JPEG' },
      { status: conocido ? error.status : 502 }
    );
  }
}
