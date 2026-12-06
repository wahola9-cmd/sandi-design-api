import { ImageResponse } from 'next/og';

export const runtime = 'edge';

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const opcion = searchParams.get('opcion') || '1';
    const fotoUrl = searchParams.get('foto');
    const logoUrl = searchParams.get('logo');
    const frase = searchParams.get('frase') || 'Para que me lleves cerquita';

    if (!fotoUrl) {
      return new Response('Falta el parámetro foto', { status: 400 });
    }

    // Descargar Cormorant Garamond .ttf desde CDN estático (Fontsource)
    const fontData = await fetch(
      'https://cdn.jsdelivr.net/fontsource/fonts/cormorant-garamond@latest/latin-400-normal.ttf'
    ).then((res) => {
      if (!res.ok) throw new Error('Error cargando fuente: HTTP ' + res.status);
      return res.arrayBuffer();
    });

    const esEditorial = opcion === '2';

    return new ImageResponse(
      (
        <div
          style={{
            width: '1080px',
            height: '1350px',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'space-between',
            background: esEditorial
              ? 'linear-gradient(160deg, #EFE5F5 0%, #DFCCE9 100%)'
              : 'linear-gradient(180deg, #FAF7FC 0%, #F1E8F6 100%)',
            padding: esEditorial ? '70px' : '80px',
            fontFamily: '"Cormorant Garamond"',
            position: 'relative',
          }}
        >
          {/* Marco decorativo */}
          <div
            style={{
              position: 'absolute',
              top: '36px',
              left: '36px',
              right: '36px',
              bottom: '36px',
              border: esEditorial
                ? '1.5px solid rgba(61, 41, 68, 0.18)'
                : '1.5px solid rgba(61, 41, 68, 0.12)',
              borderRadius: esEditorial ? '0px' : '28px',
              display: 'flex',
            }}
          />

          {/* Cabecera */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              height: '90px',
              zIndex: 2,
            }}
          >
            {!esEditorial && logoUrl ? (
              <img
                src={logoUrl}
                height={76}
                style={{ objectFit: 'contain' }}
              />
            ) : (
              <span
                style={{
                  fontSize: '26px',
                  letterSpacing: '0.28em',
                  textTransform: 'uppercase',
                  color: '#5C4166',
                }}
              >
                COLECCIÓN SANDI
              </span>
            )}
          </div>

          {/* Contenedor central del producto */}
          <div
            style={{
              width: esEditorial ? '860px' : '840px',
              height: esEditorial ? '980px' : '880px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              backgroundColor: '#FFFFFF',
              borderRadius: esEditorial ? '4px' : '24px',
              padding: esEditorial ? '24px' : '32px',
              boxShadow: '0 24px 60px rgba(61, 41, 68, 0.14)',
              zIndex: 2,
            }}
          >
            <img
              src={fotoUrl}
              style={{
                width: '100%',
                height: '100%',
                objectFit: 'contain',
                borderRadius: esEditorial ? '2px' : '16px',
              }}
            />
          </div>

          {/* Pie */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              height: '90px',
              width: '100%',
              zIndex: 2,
            }}
          >
            {!esEditorial ? (
              <span
                style={{
                  fontSize: '44px',
                  color: '#3D2944',
                  letterSpacing: '0.02em',
                }}
              >
                {frase}
              </span>
            ) : logoUrl ? (
              <img
                src={logoUrl}
                height={58}
                style={{ objectFit: 'contain', opacity: 0.9 }}
              />
            ) : (
              <span style={{ fontSize: '42px', color: '#3D2944' }}>Sandi</span>
            )}
          </div>
        </div>
      ),
      {
        width: 1080,
        height: 1350,
        fonts: [
          {
            name: 'Cormorant Garamond',
            data: fontData,
            style: 'normal',
            weight: 400,
          },
        ],
      }
    );
  } catch (err) {
    return new Response('Error generando imagen: ' + err.message, { status: 500 });
  }
}
