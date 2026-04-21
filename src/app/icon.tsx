import { ImageResponse } from 'next/og'

export const size = { width: 512, height: 512 }
export const contentType = 'image/png'

export default function Icon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          background: '#003893',
          fontFamily: 'serif',
          fontWeight: 900,
          color: 'white',
          fontSize: 340,
          letterSpacing: '-20px',
          lineHeight: 1,
          paddingBottom: 30,
        }}
      >
        G
      </div>
    ),
    { ...size },
  )
}
