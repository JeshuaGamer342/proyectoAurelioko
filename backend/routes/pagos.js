// routes/pagos.js
const express = require('express');
const router  = express.Router();
const stripe  = require('stripe')(process.env.STRIPE_SECRET_KEY);

/* ─────────────────────────────────────────
   POST /api/pagos/crear-intent
   Crea un PaymentIntent en Stripe para el checkout
   Body: {
     monto: number (en MXN, ej: 85.00),
     items: array de objetos [{ id, nombre, qty, talla, color, precio }]
   }
───────────────────────────────────────── */
router.post('/crear-intent', async (req, res) => {
  try {
    const { monto, items } = req.body;

    // Validaciones estrictas
    if (typeof monto !== 'number' || monto <= 0) {
      return res.status(400).json({ error: 'Monto inválido o no proporcionado' });
    }

    if (!Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ error: 'Debes enviar al menos un item' });
    }

    // Validar que cada item tenga los campos mínimos
    for (const item of items) {
      if (!item.id || !item.nombre || !item.qty || !item.precio) {
        return res.status(400).json({ error: 'Item inválido: faltan campos requeridos (id, nombre, qty, precio)' });
      }
      if (typeof item.qty !== 'number' || item.qty < 1) {
        return res.status(400).json({ error: 'Cantidad inválida en uno de los items' });
      }
    }

    // Convertir monto a centavos (Stripe lo requiere)
    const amountInCents = Math.round(monto * 100);

    const paymentIntent = await stripe.paymentIntents.create({
      amount: amountInCents,
      currency: 'mxn',
      automatic_payment_methods: {
        enabled: true,
      },
      metadata: {
        // Guardamos info útil para referencia o webhook posterior
        items: JSON.stringify(items.map(i => ({
          id: i.id,
          nombre: i.nombre,
          qty: i.qty,
          talla: i.talla || null,
          color: i.color || null,
          precio: i.precio
        }))),
        monto_original: monto,
      },
      // Opcional: puedes agregar description o receipt_email si tienes email del usuario
      // description: `Pedido de ${items.length} producto(s)`,
    });

    res.json({
      clientSecret: paymentIntent.client_secret,
      intentId: paymentIntent.id,
      amount: monto,
      currency: 'MXN'
    });
  } catch (error) {
    console.error('Error al crear PaymentIntent:', error.message);
    res.status(500).json({ error: 'Error interno al procesar el pago' });
  }
});

/* ─────────────────────────────────────────
   GET /api/pagos/verificar/:intentId
   Verifica el estado actual de un PaymentIntent
───────────────────────────────────────── */
router.get('/verificar/:intentId', async (req, res) => {
  try {
    const { intentId } = req.params;

    if (!intentId || typeof intentId !== 'string') {
      return res.status(400).json({ error: 'ID de intent inválido' });
    }

    const intent = await stripe.paymentIntents.retrieve(intentId);

    res.json({
      estado: intent.status,           // succeeded, requires_payment_method, canceled, etc.
      monto: intent.amount / 100,      // en MXN
      moneda: intent.currency.toUpperCase(),
      ultimo_cargo: intent.latest_charge || null,
      metadata: intent.metadata,
      creado: new Date(intent.created * 1000).toISOString()
    });
  } catch (error) {
    console.error('Error al verificar PaymentIntent:', error.message);
    if (error.code === 'resource_missing') {
      return res.status(404).json({ error: 'PaymentIntent no encontrado' });
    }
    res.status(500).json({ error: 'Error al verificar el pago' });
  }
});

module.exports = router;