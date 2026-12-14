# Iconos y splash nativos (BreakFree Safeliz)
Fuentes 1024px/2732px generadas desde el símbolo oficial sobre azul #075182 (icon.png sin transparencia, como exige Apple).
En tu Mac, tras `npm run build:mobile`:
    npx @capacitor/assets generate --iconBackgroundColor '#075182' --splashBackgroundColor '#075182'
    npx cap sync
Esto rellena ios/App/App/Assets.xcassets/AppIcon y android/app/src/main/res/mipmap-*/ic_launcher*.
