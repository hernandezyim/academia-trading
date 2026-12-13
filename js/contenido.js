/* Currículo de la academia. Cada lección: texto corto + preguntas. */
(function () {
  'use strict';
  var SIM = '<p><button class="btn" data-ir="simulador">Abrir el simulador</button></p>';
  function tour(id, txt) { return '<p><button class="btn btn-acento" data-tour="' + id + '">Práctica guiada: ' + txt + '</button></p>'; }
  var VELA = '<svg class="fig" viewBox="0 0 320 170" role="img" aria-label="Partes de una vela verde y una roja"><g font-size="11" fill="currentColor"><line x1="80" y1="15" x2="80" y2="155" stroke="var(--sube)" stroke-width="2"/><rect x="62" y="50" width="36" height="70" fill="var(--sube)"/><text x="108" y="20">Máximo</text><text x="108" y="54">Cierre</text><text x="108" y="124">Apertura</text><text x="108" y="158">Mínimo</text><text x="20" y="88">Cuerpo</text><line x1="230" y1="15" x2="230" y2="155" stroke="var(--baja)" stroke-width="2"/><rect x="212" y="50" width="36" height="70" fill="var(--baja)"/><text x="258" y="20">Máximo</text><text x="258" y="54">Apertura</text><text x="258" y="124">Cierre</text><text x="258" y="158">Mínimo</text></g></svg>';

  var MODULOS = [
    { id: 'm1', nivel: 'Base', titulo: 'El dinero', resumen: 'Qué es, por qué pierde valor y cómo crece.', lecciones: [
      { id: 'm1l1', titulo: 'Qué es el dinero y por qué vale', html:
        '<p>Antes existía el <b>trueque</b>: yo te doy plátanos, tú me das pollo. El problema: tienes que querer justo lo que yo tengo. El dinero resuelve eso porque <b>todos lo aceptan</b>.</p>' +
        '<p>El dinero cumple tres funciones:</p><ul><li><b>Medio de intercambio:</b> sirve para comprar.</li><li><b>Unidad de cuenta:</b> sirve para poner precios.</li><li><b>Reserva de valor:</b> sirve para guardar valor en el tiempo.</li></ul>' +
        '<p>Un billete de RD$1,000 vale por tres razones: <b>confianza</b> de la gente, <b>respaldo del Estado</b> (el Banco Central lo emite y es de curso legal) y <b>escasez</b> (no se puede imprimir sin límite sin que pierda valor).</p>' +
        '<div class="clave">El dinero vale porque todos confiamos en que mañana otro lo aceptará.</div>',
        quiz: [{ p: 'Si el Banco Central imprimiera pesos sin control, ¿qué pasaría con el valor de cada peso?', o: ['Subiría', 'Bajaría, porque dejaría de ser escaso', 'Quedaría igual'], c: 1, e: 'Si hay demasiado de algo, cada unidad vale menos. La escasez es uno de los tres pilares.' }] },
      { id: 'm1l2', titulo: 'Inflación y tipo de cambio', html:
        '<p><b>Inflación</b> es cuando los precios suben en general. Con los mismos RD$1,000 compras menos que el año pasado. El Banco Central (BCRD) tiene una meta de inflación de <b>4% al año, más o menos 1%</b>.</p>' +
        '<p>El <b>tipo de cambio</b> es el precio de una moneda en otra. Si el dólar está a RD$60, necesitas 60 pesos para comprar un dólar. Si sube a RD$62, el peso se debilitó.</p>' +
        '<p>Ejemplo: compras US$100 a RD$60 (pagas RD$6,000) y los vendes a RD$58 (recibes RD$5,800). <b>Perdiste RD$200.</b></p>' +
        '<div class="clave">Dinero guardado debajo del colchón pierde poder de compra cada año.</div>',
        quiz: [{ p: 'Tienes RD$100,000 guardados en casa y la inflación del año fue 5%. ¿Qué pasó?', o: ['Tengo el mismo poder de compra', 'Puedo comprar aproximadamente 5% menos', 'Gané 5%'], c: 1, e: 'El número de pesos es igual, pero compran menos.' },
               { p: 'Compras US$100 a RD$60 y los vendes a RD$58. ¿Resultado?', o: ['Gané RD$200', 'Perdí RD$200', 'Quedé igual'], c: 1, e: 'Pagaste 6,000 y recibiste 5,800.' }] },
      { id: 'm1l3', titulo: 'Interés compuesto y rendimiento real', html:
        '<p>El <b>interés simple</b> paga solo sobre lo que pusiste. El <b>interés compuesto</b> paga también sobre los intereses que ya ganaste.</p>' +
        '<p>RD$100,000 al 10% anual compuesto: año 1 → 110,000; año 2 → 121,000; año 3 → 133,100; año 4 → <b>146,410</b>.</p>' +
        '<p>El <b>rendimiento real</b> es lo que ganas después de la inflación: <b>interés − inflación</b>. Si el banco te paga 8% y la inflación es 5%, tu ganancia real es cerca de 3%.</p>' +
        '<p>Cuando los bancos centrales (como la Fed de EE. UU.) suben sus tasas, lo seguro paga más y los activos de riesgo, como las acciones y las criptomonedas, suelen sufrir.</p>' +
        '<div class="clave">Si tu dinero rinde menos que la inflación, estás perdiendo aunque el número suba.</div>',
        quiz: [{ p: 'Tu cuenta paga 3% y la inflación es 5%. En términos reales estás…', o: ['Ganando 3%', 'Perdiendo cerca de 2%', 'Ganando 8%'], c: 1, e: '3% − 5% = −2% real.' }] }
    ] },
    { id: 'm2', nivel: 'Base', titulo: 'Finanzas personales', resumen: 'El orden correcto antes de invertir un peso.', lecciones: [
      { id: 'm2l1', titulo: 'El orden: presupuesto, fondo, deudas, invertir', html:
        '<ol><li><b>Presupuesto:</b> saber cuánto entra y cuánto sale.</li><li><b>Fondo de emergencia:</b> de 3 a 6 meses de gastos.</li><li><b>Pagar deudas caras:</b> una tarjeta al 60% anual te cobra más de lo que cualquier inversión paga.</li><li><b>Invertir:</b> solo con dinero que no necesitas pronto.</li></ol>' +
        '<p>Para el trading aplica igual: el dinero con el que operas debe ser dinero que <b>puedes perder completo</b> sin que tu vida cambie.</p>' +
        '<div class="clave">Nadie invierte bien con miedo a no poder pagar la renta.</div>',
        quiz: [{ p: '¿Cuál es el orden correcto?', o: ['Invertir, fondo, presupuesto, deudas', 'Presupuesto, fondo de emergencia, pagar deudas, invertir', 'Pagar deudas, invertir, presupuesto, fondo'], c: 1, e: 'Primero la base, después el riesgo.' }] },
      { id: 'm2l2', titulo: 'Dónde guardar el fondo de emergencia', html:
        '<p>El fondo de emergencia tiene que ser <b>seguro</b> y <b>estar disponible rápido</b>. Va en una cuenta de ahorros o en un certificado financiero corto, en un banco regulado por la Superintendencia de Bancos.</p>' +
        '<p><b>No va</b> en un ETF (puede caer 20% justo cuando lo necesitas) <b>ni en USDT</b> (riesgo del emisor, de la plataforma, y pasarlo a pesos toma tiempo).</p>' +
        '<p>Un <b>certificado financiero</b> tiene plazo y tasa fijos. Si lo retiras antes, hay penalidad. De los intereses se retiene alrededor de 10% de impuesto. Ejemplo: RD$200,000 al 9% dan RD$18,000 al año; menos el 10% de retención quedan <b>RD$16,200</b>.</p>',
        quiz: [{ p: '¿Dónde va el fondo de emergencia?', o: ['En Bitcoin', 'En un ETF del S&P 500', 'En una cuenta de ahorros o un certificado corto', 'En USDT'], c: 2, e: 'Seguro y disponible. Lo demás puede caer o tardar.' }] }
    ] },
    { id: 'm3', nivel: 'Base', titulo: 'Invertir', resumen: 'Riesgo, acciones, bonos, ETFs y cómo se combinan.', lecciones: [
      { id: 'm3l1', titulo: 'Riesgo y rendimiento', html:
        '<p>Regla sin excepciones: <b>no hay ganancia sin riesgo</b>. Mientras más puede ganar algo, más puede perder. Si alguien te ofrece "20% mensual garantizado", es una estafa.</p>' +
        '<p><b>Volatilidad</b> es cuánto sube y baja un precio. Un certificado casi no se mueve. Una acción puede moverse 2% en un día. Bitcoin puede moverse 10%.</p>' +
        '<div class="clave">Ganancia alta y segura no existe. Cuando te la prometen, tú eres la ganancia.</div>',
        quiz: [{ p: 'Te ofrecen 15% mensual "sin riesgo". ¿Qué es lo más probable?', o: ['Una gran oportunidad', 'Una estafa', 'Un certificado financiero'], c: 1, e: 'No existe rendimiento alto sin riesgo.' }] },
      { id: 'm3l2', titulo: 'Acciones y bonos', html:
        '<p>Una <b>acción</b> es un pedacito de una empresa. Ganas de dos formas: si el precio sube (<b>ganancia de capital</b>) y si la empresa reparte parte de sus ganancias (<b>dividendos</b>).</p>' +
        '<p>Un <b>bono</b> es un préstamo que le haces a un gobierno o a una empresa. Te paga un interés fijo (<b>cupón</b>) y te devuelve el dinero en una fecha (<b>vencimiento</b>). Es menos riesgoso que una acción y por eso paga menos.</p>' +
        '<p>Ejemplo: compras una acción a US$100 y sube 15%. Ahora vale <b>US$115</b>.</p>',
        quiz: [{ p: '¿Qué suele ser más riesgoso?', o: ['Un bono del gobierno', 'Una acción de una empresa nueva'], c: 1, e: 'La empresa nueva puede crecer mucho o quebrar.' }] },
      { id: 'm3l3', titulo: 'Diversificación, índices y ETFs', html:
        '<p><b>Diversificar</b> es no poner todos los huevos en la misma canasta. Si una empresa quiebra, las demás te sostienen.</p>' +
        '<p>Un <b>índice</b> es una lista. El <b>S&P 500</b> es la lista de las 500 empresas más grandes de EE. UU. Un <b>ETF</b> es un producto que puedes comprar y que copia esa lista: con una sola compra tienes un pedacito de las 500.</p>' +
        '<p>Como referencia aproximada, el S&P 500 ha rendido cerca de 10% anual en promedio histórico, con años de −30% y años de +30%.</p>' +
        '<div class="clave">Índice = la lista. ETF = el producto que compras para tener la lista.</div>',
        quiz: [{ p: '¿Qué es un ETF del S&P 500?', o: ['Una criptomoneda', 'Un producto que copia la lista de 500 empresas', 'Un bono del gobierno'], c: 1, e: 'Compras uno y tienes un poco de las 500.' }] },
      { id: 'm3l4', titulo: 'Liquidez y compras periódicas (DCA)', html:
        '<p><b>Liquidez</b> es qué tan rápido conviertes algo en efectivo sin perder valor. Una cuenta de ahorros es muy líquida. Un apartamento no: puede tardar meses en venderse.</p>' +
        '<p><b>DCA</b> es invertir una cantidad fija cada cierto tiempo (por ejemplo, RD$5,000 cada mes) sin importar el precio. Así no tienes que adivinar el mejor momento.</p>' +
        '<p>Esto es <b>invertir</b> (años). <b>Trading</b> es otra cosa: comprar y vender en plazos cortos buscando la diferencia de precio. Esta academia te enseña las dos, pero no las mezcles.</p>',
        quiz: [{ p: 'Necesitas el dinero en 2 semanas. ¿Cuál es la peor opción?', o: ['Cuenta de ahorros', 'Un apartamento', 'Efectivo'], c: 1, e: 'El apartamento tiene baja liquidez.' }] }
    ] },
    { id: 'm4', nivel: 'Cripto', titulo: 'Criptomonedas', resumen: 'Blockchain, Bitcoin, wallets y stablecoins.', lecciones: [
      { id: 'm4l1', titulo: 'Blockchain y el doble gasto', html:
        '<p>El dinero digital tiene un problema: un archivo se puede copiar. ¿Qué impide gastar el mismo peso dos veces? En un banco, el banco lleva la cuenta.</p>' +
        '<p><b>Blockchain</b> es un <b>cuaderno compartido</b>: miles de computadoras (<b>nodos</b>) tienen la misma copia de todas las transacciones. Si intentas gastar dos veces la misma moneda, se acepta la primera y se rechaza la segunda, porque todos ven que ya no la tienes.</p>' +
        '<p>Bitcoin <b>no es una empresa</b> y no tiene dueño. Cualquier persona puede bajar el programa (Bitcoin Core) y ser un nodo.</p>' +
        '<div class="clave">Blockchain evita el doble gasto sin necesitar un banco.</div>',
        quiz: [{ p: '¿Qué problema resuelve la blockchain?', o: ['Que el dinero suba de precio', 'Evitar el doble gasto sin un banco', 'Que no haya comisiones'], c: 1, e: 'Todos tienen el mismo cuaderno, así que nadie puede gastar dos veces.' }] },
      { id: 'm4l2', titulo: 'Minería, halving y los 21 millones', html:
        '<p>Los <b>mineros</b> compiten para añadir la siguiente página (bloque) al cuaderno. Para ganar, sus computadoras tienen que resolver un acertijo que cuesta electricidad: eso se llama <b>Prueba de Trabajo</b>. Hacer trampa sale más caro que jugar limpio.</p>' +
        '<p>El ganador recibe bitcoins nuevos. Esa recompensa <b>se reduce a la mitad</b> cada 4 años más o menos (<b>halving</b>). Desde abril de 2024 es de 3.125 BTC por bloque.</p>' +
        '<p>Nunca habrá más de <b>21 millones</b> de bitcoins. Esa escasez es parte de por qué la gente le da valor. Ojo: escaso no significa que el precio solo sube.</p>',
        quiz: [{ p: '¿Qué hace el halving?', o: ['Duplica la recompensa', 'Reduce la recompensa de los mineros a la mitad', 'Elimina bitcoins'], c: 1, e: 'Cada ~4 años se crean bitcoins nuevos más despacio.' }] },
      { id: 'm4l3', titulo: 'Wallets, claves y custodia', html:
        '<p>Tus bitcoins no están "dentro" de una app. Están anotados en la blockchain, y la <b>clave privada</b> es lo que permite moverlos. La <b>frase semilla</b> (12 o 24 palabras) es esa clave en forma fácil de anotar.</p>' +
        '<ul><li><b>Custodia de terceros:</b> un exchange como Binance guarda las claves. Tu saldo es una promesa de pago. Es cómodo, pero dependes de ellos (FTX quebró en 2022).</li><li><b>Autocustodia:</b> tú guardas la frase semilla. Nadie te puede congelar, pero si la pierdes o te la roban, no hay a quién reclamar.</li></ul>' +
        '<div class="clave">Nunca escribas tu frase semilla en una web, un chat o una foto. Quien la tiene, tiene tu dinero.</div>',
        quiz: [{ p: 'Alguien de "soporte" te pide tu frase semilla para "verificar tu wallet". ¿Qué haces?', o: ['Se la doy, es soporte', 'No se la doy nunca: es una estafa', 'Le doy solo la mitad'], c: 1, e: 'Ningún soporte real pide la frase semilla.' }] },
      { id: 'm4l4', titulo: 'Stablecoins y redes', html:
        '<p>Una <b>stablecoin</b> busca valer siempre US$1. Las más usadas son <b>USDT</b> (de Tether) y <b>USDC</b> (de Circle). No son volátiles, pero tienen riesgos: el emisor, la plataforma donde las guardas y la falta de regulación. En 2022 la stablecoin UST colapsó a casi cero.</p>' +
        '<p>Una <b>red</b> es una blockchain. USDT existe en varias: Tron (TRC20), Ethereum (ERC20), BNB Chain (BEP20). Al enviar, <b>la red tiene que ser la misma en los dos lados</b>. Si te equivocas, puedes perder el dinero.</p>' +
        '<p>Buenas prácticas: confirma la red con quien recibe y manda primero un monto pequeño de prueba.</p>',
        quiz: [{ p: 'Tu amigo espera USDT por TRC20. ¿Qué haces?', o: ['Envío por ERC20, es lo mismo', 'Envío por TRC20 y antes mando un monto pequeño de prueba', 'Envío por la red más barata'], c: 1, e: 'Misma red en los dos lados, y prueba primero.' }] }
    ] },
    { id: 'm5', nivel: 'Cripto', titulo: 'Binance y Spot', resumen: 'Cómo funciona un exchange y cada tipo de orden.', lecciones: [
      { id: 'm5l1', titulo: 'El exchange y el libro de órdenes', html:
        '<p>Un <b>exchange</b> es un mercado: junta a los que quieren comprar con los que quieren vender. Binance no te vende sus bitcoins; te conecta con otra persona y cobra una <b>comisión</b> (cerca de 0.1% en Spot).</p>' +
        '<p>El <b>libro de órdenes</b> es la lista de todas las ofertas: compradores abajo (lo que están dispuestos a pagar) y vendedores arriba (lo que piden). El precio que ves es el de la última operación.</p>' +
        '<p><b>Spot</b> significa comprar el activo de verdad, al contado. Si compras US$100 de BTC, tienes US$100 de BTC. Sin préstamos y sin liquidación.</p>' +
        '<p>Un <b>par</b> como BTC/USDT dice: el precio de 1 BTC medido en USDT.</p>',
        quiz: [{ p: 'Cuando compras BTC en Spot, ¿a quién se lo compras?', o: ['A Binance directamente', 'A otra persona que vende; Binance cobra comisión', 'A los mineros'], c: 1, e: 'El exchange solo junta a las dos partes.' }] },
      { id: 'm5l2', titulo: 'Seguridad de tu cuenta', html:
        '<ul><li><b>2FA con app</b> (Google Authenticator), no por SMS: te pueden clonar el chip.</li><li><b>Código anti-phishing:</b> una palabra que eliges y que aparece en cada correo real de Binance. Si un correo no la trae, es falso.</li><li><b>Lista blanca de retiros:</b> solo se puede retirar a direcciones que aprobaste.</li><li><b>Revisa la dirección web</b> antes de iniciar sesión y entra siempre desde la app oficial.</li></ul>' +
        '<p><b>Phishing</b> es una página o correo falso que imita al real para robarte la clave. El remitente de un correo se puede falsificar, así que no basta con mirarlo.</p>' +
        '<div class="clave">Nadie de Binance te va a escribir por WhatsApp o Telegram para "ayudarte".</div>',
        quiz: [{ p: 'Llega un correo de "Binance" con un enlace para "verificar tu cuenta" y no trae tu código anti-phishing. ¿Qué es?', o: ['Un correo real', 'Phishing: no hago clic', 'Una promoción'], c: 1, e: 'Sin tu código, es falso.' }] },
      { id: 'm5l3', titulo: 'Órdenes Market y Limit', html:
        '<ul><li><b>Market:</b> compra o vende <b>ya</b>, al mejor precio disponible. Rápida, pero no controlas el precio exacto.</li><li><b>Limit:</b> tú pones el precio. La orden espera hasta que el mercado llegue ahí. Si nunca llega, no se ejecuta.</li></ul>' +
        '<p>Ejemplo: BTC está en 60,000 y crees que es buena compra en 59,000. Pones una <b>Limit de compra en 59,000</b> y te vas a dormir. Si el precio baja hasta ahí, se compra sola.</p>' +
        '<p>En Binance, "Convertir" es más simple pero suele salir más caro por el margen escondido en el precio. La pantalla de Trading Spot es más transparente.</p>' +
        tour('primera', 'tu primera compra'),
        quiz: [{ p: 'Quieres comprar solo si el precio baja a un nivel específico. ¿Qué orden usas?', o: ['Market', 'Limit'], c: 1, e: 'Limit espera a tu precio.' }] },
      { id: 'm5l4', titulo: 'Stop Loss, Take Profit y OCO', html:
        '<ul><li><b>Stop Loss (SL):</b> vende automáticamente si el precio baja hasta tu nivel. Limita la pérdida.</li><li><b>Take Profit (TP):</b> vende automáticamente si el precio sube hasta tu objetivo. Asegura la ganancia.</li><li><b>OCO:</b> pone los dos juntos. Cuando uno se ejecuta, el otro se cancela.</li></ul>' +
        '<p>En Spot no te liquidan, pero <b>sin Stop Loss nadie te protege</b>: si BTC cae 30%, tú caes 30%.</p>' +
        '<p>En caídas muy bruscas, el Stop Loss puede ejecutarse a un precio un poco peor. Eso se llama <b>deslizamiento</b>.</p>' +
        '<p>En este simulador, cada orden tiene campos de Stop Loss y Take Profit que funcionan como una OCO.</p>' +
        tour('primera', 'compra con Stop Loss y Take Profit'),
        quiz: [{ p: 'Compraste BTC a 60,000 con SL en 58,800 y TP en 63,600. El precio toca 63,600. ¿Qué pasa?', o: ['Se vende con ganancia y el SL se cancela', 'Se venden las dos', 'No pasa nada'], c: 0, e: 'Una se ejecuta, la otra se cancela.' }] }
    ] },
    { id: 'm6', nivel: 'Gráficos', titulo: 'Leer el gráfico', resumen: 'Velas, temporalidades y tendencia.', lecciones: [
      { id: 'm6l1', titulo: 'Velas japonesas', html:
        '<p>Cada <b>vela</b> resume lo que hizo el precio en un periodo. Tiene cuatro datos: <b>apertura</b>, <b>cierre</b>, <b>máximo</b> y <b>mínimo</b>.</p>' + VELA +
        '<ul><li><b>Verde:</b> cerró más arriba de donde abrió.</li><li><b>Roja:</b> cerró más abajo de donde abrió.</li><li>Las <b>mechas</b> (líneas finas) muestran hasta dónde llegó el precio antes de devolverse.</li></ul>' +
        '<p>El color compara el cierre con la apertura <b>de la misma vela</b>, no con la vela anterior.</p>' +
        '<p>Una mecha larga abajo dice: "el precio bajó hasta ahí, pero los compradores lo devolvieron".</p>' + tour('grafico', 'conoce el gráfico'),
        quiz: [{ p: 'Una vela abre en 100 y cierra en 96. ¿De qué color es?', o: ['Verde', 'Roja'], c: 1, e: 'Cerró por debajo de su apertura.' },
               { p: 'Una vela tiene una mecha larga hacia abajo y cierra cerca del máximo. ¿Qué cuenta?', o: ['Los vendedores ganaron', 'El precio bajó pero los compradores lo devolvieron', 'No hubo movimiento'], c: 1, e: 'La mecha es el camino que el precio rechazó.' }] },
      { id: 'm6l2', titulo: 'Temporalidades', html:
        '<p>La <b>temporalidad</b> es cuánto tiempo representa cada vela: 5 minutos, 1 hora, 1 día… El mismo mercado se ve distinto en cada una.</p>' +
        '<ul><li><b>1D y 4h:</b> muestran el panorama grande. Menos ruido.</li><li><b>1h y 15m:</b> sirven para afinar la entrada.</li><li><b>5m:</b> mucho ruido. Difícil para principiantes.</li></ul>' +
        '<p>Método sencillo: mira primero la temporalidad grande para saber la <b>dirección</b>, y luego baja a una menor para buscar la <b>entrada</b>.</p>' + SIM,
        quiz: [{ p: '¿Qué temporalidad tiene menos ruido?', o: ['5 minutos', '1 día'], c: 1, e: 'Mientras más grande, más limpio el panorama.' }] },
      { id: 'm6l3', titulo: 'Tendencia', html:
        '<p>El precio se mueve en zigzag. Lo que importa es hacia dónde va el zigzag:</p>' +
        '<ul><li><b>Alcista:</b> picos y bajones cada vez <b>más altos</b>.</li><li><b>Bajista:</b> picos y bajones cada vez <b>más bajos</b>.</li><li><b>Lateral (rango):</b> el precio rebota entre un piso y un techo.</li></ul>' +
        '<p>Ejemplo: picos en 50, 55, 61 y bajones en 45, 49, 54. Todo sube: tendencia <b>alcista</b>.</p>' +
        '<p>En Spot solo ganas cuando el precio sube, así que operar a favor de una tendencia alcista pone las probabilidades de tu lado. En tendencia bajista, lo normal es esperar en USDT.</p>' +
        '<div class="clave">La tendencia es tu amiga. Comprar contra ella es nadar contra la corriente.</div>',
        quiz: [{ p: 'Picos: 80, 76, 71. Bajones: 74, 70, 65. ¿Qué tendencia es?', o: ['Alcista', 'Bajista', 'Lateral'], c: 1, e: 'Todo es cada vez más bajo.' }] }
    ] },
    { id: 'm7', nivel: 'Gráficos', titulo: 'Zonas y volumen', resumen: 'Soportes, resistencias y rupturas falsas.', lecciones: [
      { id: 'm7l1', titulo: 'Soportes y resistencias', html:
        '<p>Piensa en una pelota dentro de una casa:</p><ul><li><b>Soporte (piso):</b> zona donde el precio baja y rebota hacia arriba, porque muchos lo ven barato y compran.</li><li><b>Resistencia (techo):</b> zona donde el precio sube y rebota hacia abajo, porque muchos lo ven caro y venden.</li></ul>' +
        '<p>Se encuentran buscando zonas donde el precio <b>rebotó varias veces</b>. Mientras más rebotes, más fuerte la zona. Son zonas, no líneas exactas.</p>' +
        '<p>Uso práctico: comprar cerca del piso, con el Stop Loss <b>un poco debajo</b> del piso y el Take Profit <b>un poco antes</b> del techo.</p>' +
        '<p>Cuando un techo se rompe, muchas veces pasa a ser piso.</p>' + tour('lineas', 'marca un soporte y una resistencia'),
        quiz: [{ p: 'Compras cerca de un soporte en 58,000. ¿Dónde va el Stop Loss?', o: ['Un poco arriba, en 58,500', 'Un poco abajo, en 57,700'], c: 1, e: 'Si rompe el piso, tu idea falló y sales.' }] },
      { id: 'm7l2', titulo: 'Volumen y rupturas falsas', html:
        '<p>El <b>volumen</b> es cuánto se compró y vendió en cada vela. Aparece como barras debajo del gráfico.</p>' +
        '<ul><li>Movimiento con <b>volumen alto</b>: hay fuerza, es más creíble.</li><li>Movimiento con <b>volumen bajo</b>: es débil, puede devolverse.</li></ul>' +
        '<p>Una <b>ruptura falsa</b> es cuando el precio rompe una resistencia, atrae compradores y enseguida vuelve a caer. Suele pasar con volumen bajo.</p>' +
        '<p>El volumen no predice. Solo te dice cuánta gente respalda el movimiento.</p>',
        quiz: [{ p: 'BTC rompe una resistencia con volumen muy bajo. ¿Qué piensas?', o: ['Seguro sigue subiendo', 'Desconfío: puede ser una ruptura falsa', 'El volumen no importa'], c: 1, e: 'Sin volumen no hay fuerza detrás.' }] }
    ] },
    { id: 'm8', nivel: 'Riesgo', titulo: 'Gestión del riesgo', resumen: 'La clase más importante de toda la academia.', lecciones: [
      { id: 'm8l1', titulo: 'La regla del 1%', html:
        '<p>Tú no controlas cuánto ganas. Eso lo decide el mercado. Lo único que controlas es <b>cuánto pierdes cuando te equivocas</b>.</p>' +
        '<p>La regla: en cada operación arriesgas como máximo <b>1% de tu cuenta</b> (2% como tope absoluto). Con US$1,000, eso es <b>US$10</b>.</p>' +
        '<table><tr><th>Riesgo por operación</th><th>Tras 10 pérdidas seguidas te queda</th></tr><tr><td>1%</td><td>US$904</td></tr><tr><td>10%</td><td>US$349</td></tr><tr><td>20%</td><td>US$107</td></tr></table>' +
        '<p>Diez pérdidas seguidas pasan. Con 1% sigues en el juego. Con 20% <b>quemaste la cuenta</b>.</p>' +
        '<div class="clave">El riesgo lo decides tú. La ganancia la decide el mercado.</div>',
        quiz: [{ p: 'Tu cuenta es de US$2,000. Con la regla del 1%, ¿cuánto puedes perder como máximo en una operación?', o: ['US$2', 'US$20', 'US$200'], c: 1, e: '1% de 2,000 = 20.' }] },
      { id: 'm8l2', titulo: 'Cuánto comprar: el tamaño de la posición', html:
        '<p>Arriesgar 1% <b>no</b> significa comprar solo 1% de tu cuenta. Significa que, si salta tu Stop Loss, pierdes 1%.</p>' +
        '<p><b>Cuánto comprar = lo que aceptas perder ÷ distancia al Stop Loss (en %)</b></p>' +
        '<table><tr><th>Riesgo</th><th>Stop Loss</th><th>Compras</th></tr><tr><td>US$10</td><td>2% abajo</td><td>US$500</td></tr><tr><td>US$10</td><td>5% abajo</td><td>US$200</td></tr><tr><td>US$10</td><td>10% abajo</td><td>US$100</td></tr></table>' +
        '<p>Mientras más lejos el Stop Loss, menos compras. Así siempre pierdes lo mismo si fallas.</p>' +
        '<p>No tienes que calcularlo a mano: en el simulador, el botón <b>"Tamaño para riesgo 1%"</b> lo hace por ti. Lo importante es el orden: <b>primero decides cuánto puedes perder, después cuánto comprar</b>.</p>' + tour('riesgo', 'calcula el tamaño con 1% de riesgo'),
        quiz: [{ p: 'Aceptas perder US$10 y tu Stop Loss está 4% abajo. ¿Cuánto compras?', o: ['US$180', 'US$250', 'US$400'], c: 1, e: '10 ÷ 0.04 = 250. Comprobación: 4% de 250 = 10.' }] },
      { id: 'm8l3', titulo: 'Relación riesgo/beneficio', html:
        '<p>Si arriesgas US$10 para buscar US$20, tu relación es <b>1:2</b>. Si buscas US$30, es <b>1:3</b>.</p>' +
        '<p>Con 1:2 puedes fallar más veces de las que aciertas y ganar igual. En 10 operaciones: 4 ganadas × 20 = +80; 6 perdidas × 10 = −60. <b>Resultado: +20</b> (antes de comisiones).</p>' +
        '<p>¿Y un Take Profit gigante, de 1:100? No funciona: mientras más lejos el objetivo, menos veces llega. Y un Stop Loss demasiado pegado salta con cualquier movimiento normal.</p>' +
        '<div class="clave">El Take Profit no es lo que quieres ganar. Es hasta donde el precio puede llegar razonablemente, por ejemplo antes de la próxima resistencia.</div>',
        quiz: [{ p: 'Arriesgas US$10 con relación 1:3. Si aciertas, ¿cuánto ganas?', o: ['US$10', 'US$30', 'US$300'], c: 1, e: '3 veces lo arriesgado.' },
               { p: 'Con relación 1:3, ganas 3 de 10 operaciones (riesgo US$10). ¿Resultado?', o: ['+US$20', '−US$40', '+US$90'], c: 0, e: '3 × 30 = 90; 7 × 10 = 70; 90 − 70 = +20.' }] },
      { id: 'm8l4', titulo: 'Quemar la cuenta', html:
        '<p><b>Quemar la cuenta</b> es perder todo o casi todo el dinero con el que operas. Casi siempre pasa por lo mismo:</p>' +
        '<ul><li>Arriesgar demasiado en cada operación.</li><li>No poner Stop Loss ("ya va a subir").</li><li>Querer recuperar con rabia, apostando el doble.</li><li>Usar apalancamiento.</li></ul>' +
        '<p>"Le meto más dinero y ya" no arregla nada. Es un cubo con un hoyo: echarle más agua no sirve si no tapas el hoyo. Si tu forma de operar pierde, más dinero solo hace que pierdas más rápido.</p>' +
        '<p>Regla mensual sugerida: si pierdes 5% de la cuenta en un mes, paras de operar hasta el mes siguiente y revisas tu diario.</p>',
        quiz: [{ p: 'Pierdes US$300 de US$1,000 en una semana. ¿Qué haces?', o: ['Deposito US$500 para recuperarlo', 'Paro, reviso qué hice mal y vuelvo a practicar en demo'], c: 1, e: 'Primero se tapa el hoyo.' }] }
    ] },
    { id: 'm9', nivel: 'Gráficos', titulo: 'Indicadores', resumen: 'Medias móviles y RSI, sin magia.', lecciones: [
      { id: 'm9l1', titulo: 'Medias móviles', html:
        '<p>Una <b>media móvil</b> es el precio promedio de las últimas N velas, dibujado como una línea. La <b>SMA 20</b> promedia las últimas 20; la <b>SMA 50</b>, las últimas 50.</p>' +
        '<ul><li>Precio <b>por encima</b> de la media y la media subiendo: tendencia alcista.</li><li>Precio <b>por debajo</b> y la media bajando: tendencia bajista.</li><li>La media plana y el precio cruzándola a cada rato: rango.</li></ul>' +
        '<p>En tendencias, el precio muchas veces regresa a la media y rebota. Algunos traders la usan como un soporte que se mueve.</p>' +
        '<p>Limitación: la media va <b>atrasada</b>. Te confirma lo que ya pasó; no predice.</p>' + tour('indicadores', 'activa las medias y el RSI'),
        quiz: [{ p: 'El precio está por encima de la SMA 50 y la SMA 50 sube. ¿Qué sugiere?', o: ['Tendencia alcista', 'Tendencia bajista', 'Nada'], c: 0, e: 'Precio sobre una media que sube = fuerza alcista.' }] },
      { id: 'm9l2', titulo: 'RSI y los límites de los indicadores', html:
        '<p>El <b>RSI</b> mide de 0 a 100 qué tan fuerte ha sido el movimiento reciente.</p>' +
        '<ul><li><b>Sobre 70:</b> "sobrecomprado". Subió mucho y rápido.</li><li><b>Bajo 30:</b> "sobrevendido". Bajó mucho y rápido.</li></ul>' +
        '<p>Trampa común: vender solo porque el RSI pasó de 70. En una tendencia fuerte, el RSI puede quedarse arriba de 70 mucho tiempo mientras el precio sigue subiendo.</p>' +
        '<p>Ningún indicador adivina. Todos se calculan con precios que <b>ya pasaron</b>. Sirven para confirmar lo que ves en la tendencia y en los soportes, no para reemplazarlo. Dos indicadores bien entendidos valen más que diez en pantalla.</p>',
        quiz: [{ p: 'El RSI marca 75 en plena tendencia alcista fuerte. ¿Qué significa?', o: ['Hay que vender ya, seguro baja', 'Subió rápido, pero puede seguir subiendo: no es señal por sí sola', 'El indicador está dañado'], c: 1, e: 'Sobrecomprado no es lo mismo que "va a bajar".' }] }
    ] },
    { id: 'm10', nivel: 'Método', titulo: 'Plan y psicología', resumen: 'Reglas, emociones, diario y evidencia.', lecciones: [
      { id: 'm10l1', titulo: 'Tu plan de trading', html:
        '<p>Un plan es una lista de reglas escritas <b>antes</b> de operar. Responde:</p>' +
        '<ol><li><b>Qué opero y en qué temporalidad</b> (por ejemplo: BTC/USDT, dirección en 4h, entrada en 1h).</li><li><b>Cuándo entro</b> (por ejemplo: tendencia alcista + el precio llega a un soporte + vela verde con volumen).</li><li><b>Dónde va el Stop Loss</b> (debajo del soporte).</li><li><b>Dónde va el Take Profit</b> (antes de la resistencia, mínimo 1:2).</li><li><b>Cuánto arriesgo</b> (1%).</li><li><b>Cuándo no opero</b> (sin situación clara, días de anuncios de la Fed, cansado o molesto).</li></ol>' +
        '<p>Una vez dentro, no tocas nada. El plan trabaja solo.</p>' +
        '<div class="clave">Los traders rentables pasan la mayor parte del tiempo esperando.</div>',
        quiz: [{ p: 'No ves ninguna situación clara según tu plan. ¿Qué haces?', o: ['Entro igual para no perder el día', 'No opero'], c: 1, e: 'No operar también es una decisión del plan.' }] },
      { id: 'm10l2', titulo: 'Psicología', html:
        '<p>La parte más difícil no es el gráfico. Eres tú.</p>' +
        '<ul><li><b>FOMO:</b> miedo a quedarte fuera. Compras tarde porque "está subiendo".</li><li><b>Venganza:</b> pierdes y entras de nuevo con más para recuperar.</li><li><b>Mover el Stop Loss:</b> lo alejas "un chin" para no aceptar la pérdida.</li><li><b>Euforia:</b> ganas tres seguidas y subes el riesgo.</li></ul>' +
        '<p>La defensa es mecánica: reglas escritas, riesgo fijo de 1%, y parar después de dos pérdidas seguidas en el mismo día.</p>' +
        '<p>Una pérdida dentro del plan es una <b>buena operación</b>. Una ganancia rompiendo el plan es una <b>mala operación</b> que salió bien por suerte.</p>',
        quiz: [{ p: 'Ganaste dinero entrando sin Stop Loss y sin seguir tu plan. ¿Fue una buena operación?', o: ['Sí, gané', 'No: fue suerte y refuerza un mal hábito'], c: 1, e: 'Se juzga el proceso, no el resultado de una sola operación.' }] },
      { id: 'm10l3', titulo: 'El diario de trading', html:
        '<p>El diario es donde aprendes de verdad. Por cada operación anotas: por qué entraste, el resultado y <b>si seguiste el plan</b>.</p>' +
        '<p>Una operación sola no dice nada. Lo que importa es el resultado de <b>muchas</b> operaciones con el mismo plan. Por eso el criterio aquí es de <b>50 operaciones</b> antes de sacar conclusiones.</p>' +
        '<p>Mide tus resultados en <b>R</b>: 1R es lo que arriesgaste. Si arriesgaste US$10 y ganaste US$25, fue +2.5R. Si saltó el Stop Loss, fue −1R.</p>' +
        '<p>En esta academia, el diario se llena solo con cada operación del simulador. A ti te toca marcar si seguiste el plan y escribir una nota.</p>' + tour('diario', 'revisa tu diario'),
        quiz: [{ p: 'Arriesgaste US$10 y ganaste US$30. ¿Cuántas R fue?', o: ['+1R', '+3R', '+30R'], c: 1, e: '30 ÷ 10 = 3.' }] },
      { id: 'm10l4', titulo: 'Lo que dice la evidencia', html:
        '<p>Datos, no opiniones:</p>' +
        '<ul><li>Un estudio en Brasil encontró que cerca del <b>97%</b> de quienes hicieron day trading por más de 300 días <b>perdieron dinero</b>.</li><li>Un estudio en Taiwán encontró que <b>menos del 1%</b> ganaba de forma constante.</li><li>En Europa, los brókers están obligados a publicar cuántos clientes pierden con CFDs: normalmente entre <b>70% y 80%</b>.</li></ul>' +
        '<p><b>Sesgo de supervivencia:</b> en redes solo ves a los que ganaron (o dicen que ganaron). Los miles que perdieron no hacen videos.</p>' +
        '<p>Esto no significa que sea imposible. Significa que hace falta método, tiempo y práctica, y que <b>nadie puede prometerte rentabilidad</b>. Esta academia tampoco. Por eso primero se practica con dinero ficticio hasta tener números que lo respalden.</p>' +
        '<p><b>Backtesting</b> es probar tu plan sobre el pasado: avanzas el gráfico vela por vela, aplicas tus reglas y anotas qué habría pasado. El simulador sirve justo para eso.</p>',
        quiz: [{ p: 'En redes ves muchos traders exitosos. ¿Qué concluyes?', o: ['Que casi todos ganan', 'Que solo veo a los que sobrevivieron; la mayoría pierde y no lo publica'], c: 1, e: 'Eso es el sesgo de supervivencia.' }] }
    ] },
    { id: 'm11', nivel: 'Entender, no usar', titulo: 'Futuros, forex y fondeo', resumen: 'Cómo funcionan y por qué no son para empezar.', lecciones: [
      { id: 'm11l1', titulo: 'Long, short y apalancamiento', html:
        '<p>En <b>futuros</b> no compras el activo. Haces un contrato con otro trader sobre hacia dónde irá el precio.</p>' +
        '<ul><li><b>Long:</b> ganas si el precio <b>sube</b>.</li><li><b>Short:</b> ganas si el precio <b>baja</b>.</li></ul>' +
        '<p>El <b>apalancamiento</b> multiplica el tamaño de tu operación. Con US$100 y x5, operas como si tuvieras US$500. Si el precio sube 10%, ganas US$50. Si baja 10%, pierdes US$50.</p>' +
        '<p>Para que uno gane, otro pierde, y los dos pagan comisión. Es un juego de suma cero menos comisiones.</p>',
        quiz: [{ p: 'Abres un short y el precio sube. ¿Qué pasa?', o: ['Gano', 'Pierdo'], c: 1, e: 'Short gana solo si baja.' }] },
      { id: 'm11l2', titulo: 'Liquidación y funding', html:
        '<p>Con apalancamiento, el exchange cierra tu operación a la fuerza cuando tu pérdida se come tu garantía. Eso es la <b>liquidación</b>, y pierdes todo lo que pusiste.</p>' +
        '<p>Regla rápida: te liquidan con un movimiento en contra de cerca de <b>100 ÷ apalancamiento</b> por ciento.</p>' +
        '<table><tr><th>Apalancamiento</th><th>Te liquida un movimiento de</th></tr><tr><td>x5</td><td>~20%</td></tr><tr><td>x10</td><td>~10%</td></tr><tr><td>x50</td><td>~2%</td></tr></table>' +
        '<p>BTC se mueve 2% en un día cualquiera. Con x50 te liquidan por ruido normal.</p>' +
        '<p>Los futuros perpetuos cobran además una tasa de <b>funding</b> cada 8 horas más o menos entre longs y shorts.</p>' +
        '<div class="clave">En Spot una caída de 10% te deja con 90%. En futuros x10 te deja en cero.</div>',
        quiz: [{ p: 'Long con x10. ¿Qué caída aproximada te liquida?', o: ['1%', '10%', '50%'], c: 1, e: '100 ÷ 10 = 10%.' }] },
      { id: 'm11l3', titulo: 'Forex y CFDs', html:
        '<p><b>Forex</b> es el mercado de monedas de países: EUR/USD, USD/JPY. Funciona con pares, igual que BTC/USDT.</p>' +
        '<p>Las monedas se mueven poco (menos de 1% al día), así que los brókers ofrecen <b>mucho apalancamiento</b> para que "valga la pena". Casi todo el forex para personas se opera con <b>CFDs</b>: contratos con el bróker, no monedas reales.</p>' +
        '<p>Binance es para cripto. El forex se opera en brókers aparte, normalmente con MetaTrader. Si algún día lo consideras, el bróker debe estar regulado en una jurisdicción seria. En la región hay muchas estafas con brókers sin regulación.</p>' +
        '<p>Lo que aprendes aquí (velas, tendencia, zonas, riesgo) sirve igual en cualquier mercado.</p>',
        quiz: [{ p: '¿Por qué el forex para personas casi siempre usa apalancamiento?', o: ['Porque es más seguro', 'Porque las monedas se mueven poco y sin apalancamiento las ganancias serían muy pequeñas'], c: 1, e: 'Y por eso mismo las pérdidas también se multiplican.' }] },
      { id: 'm11l4', titulo: 'Cuentas de fondeo y gurús', html:
        '<p>Una <b>cuenta de fondeo</b> funciona así: pagas un examen (entre US$50 y US$600), te dan una cuenta de, por ejemplo, US$10,000 con reglas: ganar 8% sin perder 5% en un día ni 10% en total. Si pasas, te quedas con parte de las ganancias. Si rompes una regla, pierdes la cuenta y lo que pagaste.</p>' +
        '<p>Problemas: las reglas empujan a arriesgar de más, casi siempre es con apalancamiento, la mayoría no pasa, no están reguladas como un bróker y varias han cerrado sin pagar.</p>' +
        '<p>Aquí tienes un <b>reto de fondeo simulado</b>, gratis, para que sientas la presión de esas reglas sin pagar un examen.</p>' +
        '<p>Filtro para cualquier "gurú": ¿promete porcentajes? ¿vende señales o grupos VIP? ¿te manda a un bróker específico? ¿nunca muestra pérdidas? Cada "sí" es una alerta. Quien gana de verdad operando no necesita venderte nada.</p>',
        quiz: [{ p: 'En un reto de fondeo rompes la regla de pérdida diaria. ¿Qué pasa?', o: ['Me devuelven el dinero del examen', 'Pierdo la cuenta y lo que pagué'], c: 1, e: 'Por eso el negocio de muchas empresas son los exámenes.' }] }
    ] }
  ];

  var REPASOS = {
    m1: 'Explica con tus palabras por qué el dinero pierde valor con el tiempo y qué es el rendimiento real.',
    m2: 'Explica el orden antes de invertir y por qué el fondo de emergencia no va en un ETF ni en USDT.',
    m3: 'Explica la diferencia entre una acción, un bono y un ETF, y qué es diversificar.',
    m4: 'Explica qué problema resuelve la blockchain y qué es la frase semilla.',
    m5: 'Explica la diferencia entre Market, Limit, Stop Loss y Take Profit.',
    m6: 'Explica cómo se lee una vela y cómo reconoces una tendencia alcista.',
    m7: 'Explica qué es un soporte, dónde pones el Stop Loss y para qué sirve el volumen.',
    m8: 'Explica la regla del 1%, cómo decides cuánto comprar y qué es una relación 1:3.',
    m9: 'Explica qué te dice una media móvil y por qué un RSI de 75 no es señal de venta por sí solo.',
    m10: 'Escribe tu plan de trading: qué operas, cuándo entras, dónde van SL y TP, cuánto arriesgas.',
    m11: 'Explica por qué el apalancamiento quema cuentas y cómo gana dinero una empresa de fondeo.'
  };

  var GLOSARIO = [
    ['Acción', 'Un pedacito de una empresa.'], ['Apalancamiento', 'Operar con más dinero del que tienes. Multiplica ganancias y pérdidas.'],
    ['Backtesting', 'Probar un plan sobre precios pasados.'], ['Blockchain', 'Cuaderno compartido donde se anotan las transacciones.'],
    ['Bono', 'Préstamo a un gobierno o empresa que paga interés fijo.'], ['CFD', 'Contrato con un bróker sobre el precio de algo, sin tener el activo.'],
    ['Comisión', 'Lo que cobra el exchange por cada compra y venta. En Spot, cerca de 0.1%.'], ['DCA', 'Invertir una cantidad fija cada cierto tiempo.'],
    ['Deslizamiento', 'Diferencia entre el precio que querías y el precio al que se ejecutó.'], ['Diversificar', 'Repartir el dinero entre varias cosas.'],
    ['Drawdown', 'La caída desde el punto más alto de tu cuenta hasta el más bajo.'], ['ETF', 'Producto que copia un índice y se compra como una acción.'],
    ['Exchange', 'Plataforma que junta compradores y vendedores.'], ['FOMO', 'Miedo a quedarse fuera. Lleva a comprar tarde.'],
    ['Frase semilla', '12 o 24 palabras que dan acceso a tu wallet. Nunca se comparte.'], ['Funding', 'Pago periódico entre longs y shorts en futuros perpetuos.'],
    ['Futuros', 'Contratos para apostar al precio sin tener el activo. Suelen usar apalancamiento.'], ['Halving', 'Reducción a la mitad de la recompensa de los mineros, cada ~4 años.'],
    ['Holder', 'Quien compra y guarda a largo plazo.'], ['Inflación', 'Subida general de precios.'],
    ['Limit', 'Orden que se ejecuta solo a tu precio o mejor.'], ['Liquidación', 'Cierre forzado de una operación apalancada. Pierdes la garantía.'],
    ['Liquidez', 'Facilidad de convertir algo en efectivo.'], ['Long', 'Posición que gana si el precio sube.'],
    ['Market', 'Orden que se ejecuta ya, al mejor precio disponible.'], ['Mecha', 'Línea fina de la vela: muestra el máximo y el mínimo.'],
    ['Media móvil', 'Promedio del precio de las últimas N velas.'], ['OCO', 'Stop Loss y Take Profit juntos: al ejecutarse uno, se cancela el otro.'],
    ['Par', 'Dos activos que se cambian entre sí, como BTC/USDT.'], ['Phishing', 'Página o correo falso para robar tus datos.'],
    ['Posición', 'Una operación abierta.'], ['Prop firm', 'Empresa de cuentas de fondeo.'],
    ['R', 'Lo que arriesgaste en una operación. Ganar 2R es ganar el doble de lo arriesgado.'], ['Rango', 'Precio que rebota entre un piso y un techo.'],
    ['Resistencia', 'Zona donde el precio suele frenarse al subir.'], ['RSI', 'Indicador de 0 a 100 que mide la fuerza del movimiento reciente.'],
    ['Short', 'Posición que gana si el precio baja.'], ['Soporte', 'Zona donde el precio suele frenarse al bajar.'],
    ['Spot', 'Comprar el activo de verdad, al contado.'], ['Stablecoin', 'Cripto que busca valer siempre US$1, como USDT.'],
    ['Stop Loss', 'Orden que cierra la operación si el precio va en tu contra hasta un nivel.'], ['Take Profit', 'Orden que cierra la operación al llegar a tu objetivo.'],
    ['Temporalidad', 'Tiempo que representa cada vela.'], ['Tendencia', 'Dirección general del precio.'],
    ['Volatilidad', 'Cuánto sube y baja un precio.'], ['Volumen', 'Cantidad comprada y vendida en un periodo.'],
    ['Wallet', 'Programa o aparato que guarda tus claves.']
  ];

  window.CONTENIDO = { MODULOS: MODULOS, REPASOS: REPASOS, GLOSARIO: GLOSARIO };
})();
