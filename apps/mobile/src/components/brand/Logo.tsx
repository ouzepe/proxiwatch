import { View } from 'react-native';
import { SvgXml } from 'react-native-svg';

/** Logo ProxiWatch — copie exacte de `assets/images/logo.svg` (maquette). */
const LOGO_XML = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="512" height="512">
<defs>
<linearGradient id="bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#4C8DFF"/><stop offset="0.55" stop-color="#2F68F5"/><stop offset="1" stop-color="#1A3FD1"/></linearGradient>
<radialGradient id="glow" cx="50" cy="50" r="34" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#F0364A" stop-opacity="0.75"/><stop offset="0.45" stop-color="#C2307A" stop-opacity="0.35"/><stop offset="1" stop-color="#2F68F5" stop-opacity="0"/></radialGradient>
<radialGradient id="core" cx="46" cy="44" r="14" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#FF7A7A"/><stop offset="1" stop-color="#E11D2E"/></radialGradient>
<linearGradient id="dotO" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#D3DCFA"/><stop offset="1" stop-color="#A9B8F0"/></linearGradient>
<linearGradient id="skin" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFFFFF"/><stop offset="1" stop-color="#FFE3DE"/></linearGradient>
<clipPath id="tile"><rect width="100" height="100" rx="22"/></clipPath>
<clipPath id="disc"><circle cx="50" cy="50" r="11"/></clipPath>
</defs>
<g clip-path="url(#tile)">
<rect width="100" height="100" fill="url(#bg)"/>
<path d="M0 0H100V22C80 31 20 31 0 22Z" fill="#FFFFFF" fill-opacity="0.07"/>
<circle cx="50" cy="50" r="34" fill="url(#glow)"/>
<circle cx="50.00" cy="20.00" r="3.1" fill="url(#dotO)"/><circle cx="61.48" cy="22.28" r="3.1" fill="url(#dotO)"/><circle cx="71.21" cy="28.79" r="3.1" fill="url(#dotO)"/><circle cx="77.72" cy="38.52" r="3.1" fill="url(#dotO)"/><circle cx="80.00" cy="50.00" r="3.1" fill="url(#dotO)"/><circle cx="77.72" cy="61.48" r="3.1" fill="url(#dotO)"/><circle cx="71.21" cy="71.21" r="3.1" fill="url(#dotO)"/><circle cx="61.48" cy="77.72" r="3.1" fill="url(#dotO)"/><circle cx="50.00" cy="80.00" r="3.1" fill="url(#dotO)"/><circle cx="38.52" cy="77.72" r="3.1" fill="url(#dotO)"/><circle cx="28.79" cy="71.21" r="3.1" fill="url(#dotO)"/><circle cx="22.28" cy="61.48" r="3.1" fill="url(#dotO)"/><circle cx="20.00" cy="50.00" r="3.1" fill="url(#dotO)"/><circle cx="22.28" cy="38.52" r="3.1" fill="url(#dotO)"/><circle cx="28.79" cy="28.79" r="3.1" fill="url(#dotO)"/><circle cx="38.52" cy="22.28" r="3.1" fill="url(#dotO)"/>
<circle cx="50.00" cy="31.00" r="2.35" fill="#FFFFFF"/><circle cx="59.50" cy="33.55" r="2.35" fill="#FFFFFF"/><circle cx="66.45" cy="40.50" r="2.35" fill="#FFFFFF"/><circle cx="69.00" cy="50.00" r="2.35" fill="#FFFFFF"/><circle cx="66.45" cy="59.50" r="2.35" fill="#FFFFFF"/><circle cx="59.50" cy="66.45" r="2.35" fill="#FFFFFF"/><circle cx="50.00" cy="69.00" r="2.35" fill="#FFFFFF"/><circle cx="40.50" cy="66.45" r="2.35" fill="#FFFFFF"/><circle cx="33.55" cy="59.50" r="2.35" fill="#FFFFFF"/><circle cx="31.00" cy="50.00" r="2.35" fill="#FFFFFF"/><circle cx="33.55" cy="40.50" r="2.35" fill="#FFFFFF"/><circle cx="40.50" cy="33.55" r="2.35" fill="#FFFFFF"/>
<circle cx="50" cy="50" r="12.8" fill="#E8EEFF"/>
<circle cx="50" cy="50" r="11" fill="url(#core)"/>
<g clip-path="url(#disc)">
<circle cx="50" cy="45.3" r="3.7" fill="url(#skin)"/>
<ellipse cx="50" cy="59.5" rx="8.2" ry="9" fill="url(#skin)"/>
</g>
</g>
</svg>`;

type Props = { size?: number; shadow?: string };

export function Logo({ size = 96, shadow }: Props) {
  return (
    <View style={{ width: size, height: size, borderRadius: size * 0.22, boxShadow: shadow }}>
      <SvgXml xml={LOGO_XML} width={size} height={size} />
    </View>
  );
}
