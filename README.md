# SuPro · Academia de trading

Academia abierta y gratuita para aprender finanzas y trading en español: lecciones cortas con preguntas de comprobación, glosario, diario de operaciones y una terminal de práctica con precios reales.

**Es solo práctica.** El dinero es ficticio y el sitio no se conecta a ninguna cuenta real. No da señales de compra o venta ni promete ganancias. La mayoría de las personas que hacen trading pierden dinero.

## Qué incluye

- Portada y perfil local (sin correo ni contraseña; el progreso vive en el navegador y se puede exportar).
- Academia por módulos con experiencia, niveles, racha diaria, logros, reto del día y tarjetas de repaso.
- Cartera con valor total, vista por activo o por cuenta y transferencias entre Spot y Futures.
- Terminal de práctica: libro de órdenes, gráfico de velas con indicadores y herramientas de dibujo, profundidad, lista de mercados y operaciones en vivo.
- Órdenes Limit, Market, Stop Limit, Stop Market, Trailing Stop y OCO, con Take Profit y Stop Loss.
- Cuentas de práctica Spot, Futuros y reto de fondeo. Las dos últimas se desbloquean al aprobar un cuestionario de 5 preguntas. Apalancamiento de práctica hasta 50x.
- Tutoriales guiados paso a paso.

## Datos

Los precios vienen de la API pública de mercado de Binance. Este proyecto es independiente: no pertenece a Binance ni está afiliado a Binance.

## Cómo abrirlo en tu computadora

Es un sitio estático, sin instalación:

```bash
python3 -m http.server 8765
```

Luego abre `http://localhost:8765`.

## Créditos

Gráficos con [Lightweight Charts](https://github.com/tradingview/lightweight-charts) y gráfico avanzado de TradingView. Tutoriales con [driver.js](https://driverjs.com).

## Cuentas reales (opcional)

Sin configuración, SuPro usa solo un perfil local. Para activar cuentas con correo y Google y sincronizar el progreso entre dispositivos:

1. Crea un proyecto en la consola de Firebase y registra una app web.
2. En Authentication activa los proveedores Correo/contraseña y Google, y añade el dominio del sitio en Dominios autorizados.
3. Crea la base de datos Firestore y pega en Reglas el contenido de `firestore.rules`.
4. Pega la configuración web en `js/firebase-config.js`.

Cada persona solo puede leer y escribir su propio documento `usuarios/{uid}`.
